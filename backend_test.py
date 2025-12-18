import requests
import sys
import json
import uuid
from datetime import datetime

class VintageJournalAPITester:
    def __init__(self, base_url="https://nostalgicpages.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_base = f"{base_url}/api"
        self.token = None
        self.user_id = None
        self.test_journal_id = None
        self.share_link = None
        self.tests_run = 0
        self.tests_passed = 0
        self.failed_tests = []

    def log_test(self, name, success, details=""):
        """Log test results"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            print(f"✅ {name} - PASSED")
        else:
            self.failed_tests.append({"test": name, "details": details})
            print(f"❌ {name} - FAILED: {details}")

    def make_request(self, method, endpoint, data=None, files=None, auth_required=True):
        """Make HTTP request with proper headers"""
        url = f"{self.api_base}/{endpoint}"
        headers = {'Content-Type': 'application/json'}
        
        if auth_required and self.token:
            headers['Authorization'] = f'Bearer {self.token}'
        
        if files:
            headers.pop('Content-Type', None)  # Let requests set it for multipart
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers)
            elif method == 'POST':
                if files:
                    response = requests.post(url, files=files, headers=headers)
                else:
                    response = requests.post(url, json=data, headers=headers)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=headers)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers)
            
            return response
        except Exception as e:
            return None

    def test_user_registration(self):
        """Test user registration"""
        test_email = f"test_{uuid.uuid4().hex[:8]}@example.com"
        test_data = {
            "name": "Test User",
            "email": test_email,
            "password": "TestPassword123!"
        }
        
        response = self.make_request('POST', 'auth/register', test_data, auth_required=False)
        
        if response and response.status_code == 200:
            data = response.json()
            if 'token' in data and 'user' in data:
                self.token = data['token']
                self.user_id = data['user']['id']
                self.log_test("User Registration", True)
                return True
            else:
                self.log_test("User Registration", False, "Missing token or user in response")
        else:
            error_msg = response.text if response else "No response"
            self.log_test("User Registration", False, f"Status: {response.status_code if response else 'None'}, Error: {error_msg}")
        
        return False

    def test_user_login(self):
        """Test user login with existing credentials"""
        # Create a new user for login test
        test_email = f"login_test_{uuid.uuid4().hex[:8]}@example.com"
        register_data = {
            "name": "Login Test User",
            "email": test_email,
            "password": "LoginTest123!"
        }
        
        # Register first
        reg_response = self.make_request('POST', 'auth/register', register_data, auth_required=False)
        if not reg_response or reg_response.status_code != 200:
            self.log_test("User Login (Setup)", False, "Failed to create test user")
            return False
        
        # Now test login
        login_data = {
            "email": test_email,
            "password": "LoginTest123!"
        }
        
        response = self.make_request('POST', 'auth/login', login_data, auth_required=False)
        
        if response and response.status_code == 200:
            data = response.json()
            if 'token' in data and 'user' in data:
                self.log_test("User Login", True)
                return True
            else:
                self.log_test("User Login", False, "Missing token or user in response")
        else:
            error_msg = response.text if response else "No response"
            self.log_test("User Login", False, f"Status: {response.status_code if response else 'None'}, Error: {error_msg}")
        
        return False

    def test_get_user_profile(self):
        """Test getting current user profile"""
        if not self.token:
            self.log_test("Get User Profile", False, "No authentication token")
            return False
        
        response = self.make_request('GET', 'auth/me')
        
        if response and response.status_code == 200:
            data = response.json()
            if 'id' in data and 'email' in data and 'name' in data:
                self.log_test("Get User Profile", True)
                return True
            else:
                self.log_test("Get User Profile", False, "Missing required fields in response")
        else:
            error_msg = response.text if response else "No response"
            self.log_test("Get User Profile", False, f"Status: {response.status_code if response else 'None'}, Error: {error_msg}")
        
        return False

    def test_create_journal(self):
        """Test creating a new journal"""
        if not self.token:
            self.log_test("Create Journal", False, "No authentication token")
            return False
        
        journal_data = {
            "title": "Test Journal Entry",
            "content": "<p>This is a test journal entry with <strong>rich text</strong> content.</p>",
            "is_public": True,
            "decorations": [{"type": "sticker", "url": "test.jpg", "x": 10, "y": 20, "size": 50}],
            "images": []
        }
        
        response = self.make_request('POST', 'journals', journal_data)
        
        if response and response.status_code == 200:
            data = response.json()
            if 'id' in data and 'title' in data and 'share_link' in data:
                self.test_journal_id = data['id']
                self.share_link = data['share_link']
                self.log_test("Create Journal", True)
                return True
            else:
                self.log_test("Create Journal", False, "Missing required fields in response")
        else:
            error_msg = response.text if response else "No response"
            self.log_test("Create Journal", False, f"Status: {response.status_code if response else 'None'}, Error: {error_msg}")
        
        return False

    def test_get_my_journals(self):
        """Test getting user's journals"""
        if not self.token:
            self.log_test("Get My Journals", False, "No authentication token")
            return False
        
        response = self.make_request('GET', 'journals')
        
        if response and response.status_code == 200:
            data = response.json()
            if isinstance(data, list):
                self.log_test("Get My Journals", True)
                return True
            else:
                self.log_test("Get My Journals", False, "Response is not a list")
        else:
            error_msg = response.text if response else "No response"
            self.log_test("Get My Journals", False, f"Status: {response.status_code if response else 'None'}, Error: {error_msg}")
        
        return False

    def test_get_specific_journal(self):
        """Test getting a specific journal"""
        if not self.token or not self.test_journal_id:
            self.log_test("Get Specific Journal", False, "No authentication token or journal ID")
            return False
        
        response = self.make_request('GET', f'journals/{self.test_journal_id}')
        
        if response and response.status_code == 200:
            data = response.json()
            if 'id' in data and data['id'] == self.test_journal_id:
                self.log_test("Get Specific Journal", True)
                return True
            else:
                self.log_test("Get Specific Journal", False, "Journal ID mismatch")
        else:
            error_msg = response.text if response else "No response"
            self.log_test("Get Specific Journal", False, f"Status: {response.status_code if response else 'None'}, Error: {error_msg}")
        
        return False

    def test_update_journal(self):
        """Test updating a journal"""
        if not self.token or not self.test_journal_id:
            self.log_test("Update Journal", False, "No authentication token or journal ID")
            return False
        
        update_data = {
            "title": "Updated Test Journal",
            "content": "<p>This is updated content with <em>italic text</em>.</p>",
            "is_public": False
        }
        
        response = self.make_request('PUT', f'journals/{self.test_journal_id}', update_data)
        
        if response and response.status_code == 200:
            data = response.json()
            if 'title' in data and data['title'] == "Updated Test Journal":
                self.log_test("Update Journal", True)
                return True
            else:
                self.log_test("Update Journal", False, "Title not updated correctly")
        else:
            error_msg = response.text if response else "No response"
            self.log_test("Update Journal", False, f"Status: {response.status_code if response else 'None'}, Error: {error_msg}")
        
        return False

    def test_public_gallery(self):
        """Test getting public gallery"""
        response = self.make_request('GET', 'gallery', auth_required=False)
        
        if response and response.status_code == 200:
            data = response.json()
            if isinstance(data, list):
                self.log_test("Public Gallery", True)
                return True
            else:
                self.log_test("Public Gallery", False, "Response is not a list")
        else:
            error_msg = response.text if response else "No response"
            self.log_test("Public Gallery", False, f"Status: {response.status_code if response else 'None'}, Error: {error_msg}")
        
        return False

    def test_shared_journal(self):
        """Test accessing shared journal"""
        if not self.share_link:
            self.log_test("Shared Journal", False, "No share link available")
            return False
        
        response = self.make_request('GET', f'shared/{self.share_link}', auth_required=False)
        
        if response and response.status_code == 200:
            data = response.json()
            if 'id' in data and 'title' in data:
                self.log_test("Shared Journal", True)
                return True
            else:
                self.log_test("Shared Journal", False, "Missing required fields")
        else:
            error_msg = response.text if response else "No response"
            self.log_test("Shared Journal", False, f"Status: {response.status_code if response else 'None'}, Error: {error_msg}")
        
        return False

    def test_ai_assistance(self):
        """Test AI writing assistance"""
        if not self.token:
            self.log_test("AI Assistance", False, "No authentication token")
            return False
        
        # Test AI prompt generation
        prompt_data = {"type": "prompt"}
        response = self.make_request('POST', 'ai/assist', prompt_data)
        
        if response and response.status_code == 200:
            data = response.json()
            if 'content' in data and data['content']:
                self.log_test("AI Prompt Generation", True)
                
                # Test AI writing assistance
                assist_data = {
                    "type": "assist",
                    "context": "I went to the park today and saw beautiful flowers."
                }
                assist_response = self.make_request('POST', 'ai/assist', assist_data)
                
                if assist_response and assist_response.status_code == 200:
                    assist_result = assist_response.json()
                    if 'content' in assist_result and assist_result['content']:
                        self.log_test("AI Writing Assistance", True)
                        return True
                    else:
                        self.log_test("AI Writing Assistance", False, "No content in AI assistance response")
                else:
                    error_msg = assist_response.text if assist_response else "No response"
                    self.log_test("AI Writing Assistance", False, f"Status: {assist_response.status_code if assist_response else 'None'}, Error: {error_msg}")
            else:
                self.log_test("AI Prompt Generation", False, "No content in AI prompt response")
        else:
            error_msg = response.text if response else "No response"
            self.log_test("AI Prompt Generation", False, f"Status: {response.status_code if response else 'None'}, Error: {error_msg}")
        
        return False

    def test_image_upload(self):
        """Test image upload functionality"""
        if not self.token:
            self.log_test("Image Upload", False, "No authentication token")
            return False
        
        # Create a small test image (1x1 pixel PNG)
        import base64
        test_image_data = base64.b64decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==')
        
        files = {'file': ('test.png', test_image_data, 'image/png')}
        
        response = self.make_request('POST', 'upload/image', files=files)
        
        if response and response.status_code == 200:
            data = response.json()
            if 'url' in data and data['url'].startswith('data:image'):
                self.log_test("Image Upload", True)
                return True
            else:
                self.log_test("Image Upload", False, "Invalid image URL in response")
        else:
            error_msg = response.text if response else "No response"
            self.log_test("Image Upload", False, f"Status: {response.status_code if response else 'None'}, Error: {error_msg}")
        
        return False

    def test_delete_journal(self):
        """Test deleting a journal (run last)"""
        if not self.token or not self.test_journal_id:
            self.log_test("Delete Journal", False, "No authentication token or journal ID")
            return False
        
        response = self.make_request('DELETE', f'journals/{self.test_journal_id}')
        
        if response and response.status_code == 200:
            data = response.json()
            if 'message' in data:
                self.log_test("Delete Journal", True)
                return True
            else:
                self.log_test("Delete Journal", False, "No success message")
        else:
            error_msg = response.text if response else "No response"
            self.log_test("Delete Journal", False, f"Status: {response.status_code if response else 'None'}, Error: {error_msg}")
        
        return False

    def run_all_tests(self):
        """Run all API tests"""
        print(f"\n🧪 Starting Vintage Journal API Tests")
        print(f"📍 Testing against: {self.base_url}")
        print("=" * 60)
        
        # Authentication tests
        print("\n🔐 Authentication Tests:")
        self.test_user_registration()
        self.test_user_login()
        self.test_get_user_profile()
        
        # Journal CRUD tests
        print("\n📝 Journal CRUD Tests:")
        self.test_create_journal()
        self.test_get_my_journals()
        self.test_get_specific_journal()
        self.test_update_journal()
        
        # Public features tests
        print("\n🌍 Public Features Tests:")
        self.test_public_gallery()
        self.test_shared_journal()
        
        # AI and upload tests
        print("\n🤖 AI & Upload Tests:")
        self.test_ai_assistance()
        self.test_image_upload()
        
        # Cleanup test (run last)
        print("\n🗑️ Cleanup Tests:")
        self.test_delete_journal()
        
        # Print summary
        print("\n" + "=" * 60)
        print(f"📊 Test Summary:")
        print(f"✅ Passed: {self.tests_passed}/{self.tests_run}")
        print(f"❌ Failed: {len(self.failed_tests)}/{self.tests_run}")
        
        if self.failed_tests:
            print(f"\n❌ Failed Tests Details:")
            for failure in self.failed_tests:
                print(f"  • {failure['test']}: {failure['details']}")
        
        success_rate = (self.tests_passed / self.tests_run) * 100 if self.tests_run > 0 else 0
        print(f"\n📈 Success Rate: {success_rate:.1f}%")
        
        return success_rate >= 80  # Consider 80%+ as passing

def main():
    tester = VintageJournalAPITester()
    success = tester.run_all_tests()
    return 0 if success else 1

if __name__ == "__main__":
    sys.exit(main())