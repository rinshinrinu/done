from fastapi import FastAPI, APIRouter, HTTPException, Depends, status, UploadFile, File
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
from passlib.context import CryptContext
from jose import jwt, JWTError
import base64
from emergentintegrations.llm.chat import LlmChat, UserMessage

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# JWT and Password hashing
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
JWT_SECRET = os.environ.get('JWT_SECRET', 'your-secret-key')
JWT_ALGORITHM = "HS256"
JWT_EXPIRATION_HOURS = 168

# Security
security = HTTPBearer()

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Password utilities
def hash_password(password: str) -> str:
    return pwd_context.hash(password)

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)

def create_access_token(data: dict) -> str:
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + timedelta(hours=JWT_EXPIRATION_HOURS)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, JWT_SECRET, algorithm=JWT_ALGORITHM)
    return encoded_jwt

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    token = credentials.credentials
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        user_id: str = payload.get("sub")
        if user_id is None:
            raise HTTPException(status_code=401, detail="Invalid authentication credentials")
        return user_id
    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid authentication credentials")

# Models
class UserRegister(BaseModel):
    email: EmailStr
    password: str
    name: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    email: str
    name: str

class AuthResponse(BaseModel):
    token: str
    user: UserResponse

class JournalCreate(BaseModel):
    title: str
    content: str
    is_public: bool = False
    decorations: Optional[List[dict]] = []
    images: Optional[List[str]] = []

class JournalUpdate(BaseModel):
    title: Optional[str] = None
    content: Optional[str] = None
    is_public: Optional[bool] = None
    decorations: Optional[List[dict]] = None
    images: Optional[List[str]] = None

class Journal(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    title: str
    content: str
    is_public: bool = False
    decorations: List[dict] = []
    images: List[str] = []
    share_link: str = Field(default_factory=lambda: str(uuid.uuid4()))
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class AIPromptRequest(BaseModel):
    type: str  # "prompt" or "assist"
    context: Optional[str] = None

class AIPromptResponse(BaseModel):
    content: str

# Auth endpoints
@api_router.post("/auth/register", response_model=AuthResponse)
async def register(user_data: UserRegister):
    # Check if user exists
    existing_user = await db.users.find_one({"email": user_data.email}, {"_id": 0})
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # Create user
    user_id = str(uuid.uuid4())
    hashed_pw = hash_password(user_data.password)
    
    user_doc = {
        "id": user_id,
        "email": user_data.email,
        "name": user_data.name,
        "password": hashed_pw,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.users.insert_one(user_doc)
    
    # Create token
    token = create_access_token({"sub": user_id})
    
    user_response = UserResponse(id=user_id, email=user_data.email, name=user_data.name)
    return AuthResponse(token=token, user=user_response)

@api_router.post("/auth/login", response_model=AuthResponse)
async def login(credentials: UserLogin):
    user = await db.users.find_one({"email": credentials.email}, {"_id": 0})
    if not user or not verify_password(credentials.password, user["password"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    token = create_access_token({"sub": user["id"]})
    
    user_response = UserResponse(id=user["id"], email=user["email"], name=user["name"])
    return AuthResponse(token=token, user=user_response)

@api_router.get("/auth/me", response_model=UserResponse)
async def get_me(user_id: str = Depends(get_current_user)):
    user = await db.users.find_one({"id": user_id}, {"_id": 0})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    return UserResponse(id=user["id"], email=user["email"], name=user["name"])

# Journal endpoints
@api_router.post("/journals", response_model=Journal)
async def create_journal(journal_data: JournalCreate, user_id: str = Depends(get_current_user)):
    journal_obj = Journal(
        user_id=user_id,
        title=journal_data.title,
        content=journal_data.content,
        is_public=journal_data.is_public,
        decorations=journal_data.decorations or [],
        images=journal_data.images or []
    )
    
    doc = journal_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    doc['updated_at'] = doc['updated_at'].isoformat()
    
    await db.journals.insert_one(doc)
    return journal_obj

@api_router.get("/journals", response_model=List[Journal])
async def get_my_journals(user_id: str = Depends(get_current_user)):
    journals = await db.journals.find({"user_id": user_id}, {"_id": 0}).sort("created_at", -1).to_list(1000)
    
    for journal in journals:
        if isinstance(journal['created_at'], str):
            journal['created_at'] = datetime.fromisoformat(journal['created_at'])
        if isinstance(journal['updated_at'], str):
            journal['updated_at'] = datetime.fromisoformat(journal['updated_at'])
    
    return journals

@api_router.get("/journals/{journal_id}", response_model=Journal)
async def get_journal(journal_id: str, user_id: str = Depends(get_current_user)):
    journal = await db.journals.find_one({"id": journal_id, "user_id": user_id}, {"_id": 0})
    if not journal:
        raise HTTPException(status_code=404, detail="Journal not found")
    
    if isinstance(journal['created_at'], str):
        journal['created_at'] = datetime.fromisoformat(journal['created_at'])
    if isinstance(journal['updated_at'], str):
        journal['updated_at'] = datetime.fromisoformat(journal['updated_at'])
    
    return journal

@api_router.put("/journals/{journal_id}", response_model=Journal)
async def update_journal(journal_id: str, journal_data: JournalUpdate, user_id: str = Depends(get_current_user)):
    journal = await db.journals.find_one({"id": journal_id, "user_id": user_id}, {"_id": 0})
    if not journal:
        raise HTTPException(status_code=404, detail="Journal not found")
    
    update_data = journal_data.model_dump(exclude_unset=True)
    update_data['updated_at'] = datetime.now(timezone.utc).isoformat()
    
    await db.journals.update_one({"id": journal_id}, {"$set": update_data})
    
    updated_journal = await db.journals.find_one({"id": journal_id}, {"_id": 0})
    if isinstance(updated_journal['created_at'], str):
        updated_journal['created_at'] = datetime.fromisoformat(updated_journal['created_at'])
    if isinstance(updated_journal['updated_at'], str):
        updated_journal['updated_at'] = datetime.fromisoformat(updated_journal['updated_at'])
    
    return updated_journal

@api_router.delete("/journals/{journal_id}")
async def delete_journal(journal_id: str, user_id: str = Depends(get_current_user)):
    result = await db.journals.delete_one({"id": journal_id, "user_id": user_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Journal not found")
    return {"message": "Journal deleted successfully"}

# Public gallery
@api_router.get("/gallery", response_model=List[Journal])
async def get_public_gallery():
    journals = await db.journals.find({"is_public": True}, {"_id": 0}).sort("created_at", -1).to_list(100)
    
    for journal in journals:
        if isinstance(journal['created_at'], str):
            journal['created_at'] = datetime.fromisoformat(journal['created_at'])
        if isinstance(journal['updated_at'], str):
            journal['updated_at'] = datetime.fromisoformat(journal['updated_at'])
    
    return journals

# Shared journal by link
@api_router.get("/shared/{share_link}", response_model=Journal)
async def get_shared_journal(share_link: str):
    journal = await db.journals.find_one({"share_link": share_link}, {"_id": 0})
    if not journal:
        raise HTTPException(status_code=404, detail="Journal not found")
    
    if isinstance(journal['created_at'], str):
        journal['created_at'] = datetime.fromisoformat(journal['created_at'])
    if isinstance(journal['updated_at'], str):
        journal['updated_at'] = datetime.fromisoformat(journal['updated_at'])
    
    return journal

# AI Writing assistance
@api_router.post("/ai/assist", response_model=AIPromptResponse)
async def ai_assist(request: AIPromptRequest, user_id: str = Depends(get_current_user)):
    api_key = os.environ.get('EMERGENT_LLM_KEY')
    
    if request.type == "prompt":
        system_message = "You are a creative writing prompt generator. Generate unique, inspiring writing prompts for journal entries. Keep them thought-provoking and vintage in style."
        user_text = "Generate a unique journal writing prompt."
    else:  # assist
        system_message = "You are a creative writing assistant. Help improve and expand on journal entries while maintaining an intimate, personal tone. Be concise and helpful."
        user_text = f"Help me improve this journal entry: {request.context}"
    
    try:
        chat = LlmChat(
            api_key=api_key,
            session_id=f"user_{user_id}_{uuid.uuid4()}",
            system_message=system_message
        ).with_model("openai", "gpt-5.1")
        
        user_message = UserMessage(text=user_text)
        response = await chat.send_message(user_message)
        
        return AIPromptResponse(content=response)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"AI service error: {str(e)}")

# Image upload
@api_router.post("/upload/image")
async def upload_image(file: UploadFile = File(...), user_id: str = Depends(get_current_user)):
    # Read file content
    contents = await file.read()
    
    # Convert to base64
    base64_image = base64.b64encode(contents).decode('utf-8')
    image_data_url = f"data:{file.content_type};base64,{base64_image}"
    
    return {"url": image_data_url}

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
