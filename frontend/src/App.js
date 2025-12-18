import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import "@/App.css";
import Landing from "./pages/Landing";
import Dashboard from "./pages/Dashboard";
import JournalEditor from "./pages/JournalEditor";
import Gallery from "./pages/Gallery";
import SharedJournal from "./pages/SharedJournal";
import { Toaster } from "./components/ui/sonner";

const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem("journal_token");
  if (!token) {
    return <Navigate to="/" replace />;
  }
  return children;
};

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route 
            path="/dashboard" 
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/editor" 
            element={
              <ProtectedRoute>
                <JournalEditor />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/editor/:journalId" 
            element={
              <ProtectedRoute>
                <JournalEditor />
              </ProtectedRoute>
            } 
          />
          <Route path="/gallery" element={<Gallery />} />
          <Route path="/shared/:shareLink" element={<SharedJournal />} />
        </Routes>
      </BrowserRouter>
      <Toaster />
    </div>
  );
}

export default App;
