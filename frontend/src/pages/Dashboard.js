import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { toast } from 'sonner';
import { api } from '../utils/api';
import { Plus, BookOpen, LogOut, Globe, Trash2, Edit, Share2 } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "../components/ui/alert-dialog";

const Dashboard = () => {
  const navigate = useNavigate();
  const [journals, setJournals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [deleteId, setDeleteId] = useState(null);

  useEffect(() => {
    const userData = localStorage.getItem('journal_user');
    if (userData) {
      setUser(JSON.parse(userData));
    }
    loadJournals();
  }, []);

  const loadJournals = async () => {
    try {
      const data = await api.getMyJournals();
      setJournals(data);
    } catch (error) {
      toast.error('Failed to load journals');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('journal_token');
    localStorage.removeItem('journal_user');
    toast.success('Logged out successfully');
    navigate('/');
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    
    try {
      await api.deleteJournal(deleteId);
      toast.success('Journal deleted');
      setJournals(journals.filter(j => j.id !== deleteId));
      setDeleteId(null);
    } catch (error) {
      toast.error('Failed to delete journal');
    }
  };

  const copyShareLink = (shareLink) => {
    const url = `${window.location.origin}/shared/${shareLink}`;
    navigator.clipboard.writeText(url);
    toast.success('Share link copied!');
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-12">
          <div>
            <h1 className="text-5xl font-heading text-vintage-ink ink-shadow mb-2" data-testid="dashboard-title">
              My Journal Collection
            </h1>
            <p className="text-vintage-ink-secondary font-body">
              Welcome back, {user?.name}
            </p>
          </div>
          <div className="flex gap-4">
            <Button
              onClick={() => navigate('/gallery')}
              className="btn-vintage-outline"
              data-testid="view-gallery-button"
            >
              <Globe className="mr-2 h-4 w-4" />
              Gallery
            </Button>
            <Button
              onClick={handleLogout}
              variant="ghost"
              className="text-vintage-wax"
              data-testid="logout-button"
            >
              <LogOut className="mr-2 h-4 w-4" />
              Logout
            </Button>
          </div>
        </div>

        {/* New Journal Button */}
        <Button
          onClick={() => navigate('/editor')}
          className="btn-vintage mb-8"
          size="lg"
          data-testid="create-journal-button"
        >
          <Plus className="mr-2 h-5 w-5" />
          Create New Journal Entry
        </Button>

        {/* Journals Grid */}
        {loading ? (
          <div className="text-center py-12">
            <p className="font-body text-vintage-ink-secondary">Loading your journals...</p>
          </div>
        ) : journals.length === 0 ? (
          <Card className="paper-card border-vintage-ink-faded text-center p-12">
            <BookOpen className="mx-auto h-16 w-16 text-vintage-ink-faded mb-4" />
            <h3 className="text-2xl font-heading text-vintage-ink mb-2">No Journals Yet</h3>
            <p className="font-body text-vintage-ink-secondary mb-6">
              Start your journaling journey by creating your first entry
            </p>
          </Card>
        ) : (
          <div className="masonry-grid" data-testid="journals-grid">
            {journals.map((journal) => (
              <Card
                key={journal.id}
                className="paper-card border-vintage-ink-faded journal-card cursor-pointer"
                data-testid={`journal-card-${journal.id}`}
              >
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <CardTitle className="font-heading text-2xl text-vintage-ink mb-2">
                        {journal.title}
                      </CardTitle>
                      <CardDescription className="font-accent text-lg text-vintage-ink-faded">
                        {formatDate(journal.created_at)}
                      </CardDescription>
                    </div>
                    {journal.is_public && (
                      <span className="bg-vintage-botanical/20 text-vintage-botanical px-3 py-1 rounded-full text-sm font-body">
                        Public
                      </span>
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  <div
                    className="font-handwriting text-vintage-ink mb-4 line-clamp-4"
                    dangerouslySetInnerHTML={{ __html: journal.content }}
                  />
                  
                  {journal.images && journal.images.length > 0 && (
                    <div className="flex gap-2 mb-4 overflow-x-auto">
                      {journal.images.slice(0, 3).map((img, idx) => (
                        <img
                          key={idx}
                          src={img}
                          alt=""
                          className="w-20 h-20 object-cover rounded"
                        />
                      ))}
                    </div>
                  )}

                  <div className="flex gap-2 flex-wrap">
                    <Button
                      onClick={() => navigate(`/editor/${journal.id}`)}
                      className="btn-vintage-outline flex-1"
                      size="sm"
                      data-testid={`edit-journal-${journal.id}`}
                    >
                      <Edit className="mr-1 h-4 w-4" />
                      Edit
                    </Button>
                    <Button
                      onClick={() => copyShareLink(journal.share_link)}
                      className="btn-vintage-outline flex-1"
                      size="sm"
                      data-testid={`share-journal-${journal.id}`}
                    >
                      <Share2 className="mr-1 h-4 w-4" />
                      Share
                    </Button>
                    <Button
                      onClick={() => setDeleteId(journal.id)}
                      variant="ghost"
                      size="sm"
                      className="text-vintage-wax"
                      data-testid={`delete-journal-${journal.id}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent className="paper-card border-vintage-ink">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-heading text-vintage-ink">Delete Journal?</AlertDialogTitle>
            <AlertDialogDescription className="font-body text-vintage-ink-secondary">
              This action cannot be undone. This will permanently delete your journal entry.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="btn-vintage-outline" data-testid="cancel-delete">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleDelete} 
              className="bg-vintage-wax text-vintage-paper hover:bg-vintage-wax/90"
              data-testid="confirm-delete"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default Dashboard;
