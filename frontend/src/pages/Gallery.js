import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { toast } from 'sonner';
import { api } from '../utils/api';
import { ArrowLeft, BookOpen, Share2 } from 'lucide-react';

const Gallery = () => {
  const navigate = useNavigate();
  const [journals, setJournals] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadGallery();
  }, []);

  const loadGallery = async () => {
    try {
      const data = await api.getGallery();
      setJournals(data);
    } catch (error) {
      toast.error('Failed to load gallery');
    } finally {
      setLoading(false);
    }
  };

  const viewJournal = (shareLink) => {
    navigate(`/shared/${shareLink}`);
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
        <div className="flex items-center justify-between mb-12">
          <div>
            <h1 className="text-5xl font-heading text-vintage-ink ink-shadow mb-2" data-testid="gallery-title">
              Public Gallery
            </h1>
            <p className="text-vintage-ink-secondary font-body">
              Discover stories from our community
            </p>
          </div>
          <Button
            onClick={() => navigate('/')}
            variant="ghost"
            className="text-vintage-ink"
            data-testid="back-home-button"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Home
          </Button>
        </div>

        {/* Gallery Grid */}
        {loading ? (
          <div className="text-center py-12">
            <p className="font-body text-vintage-ink-secondary">Loading gallery...</p>
          </div>
        ) : journals.length === 0 ? (
          <Card className="paper-card border-vintage-ink-faded text-center p-12">
            <BookOpen className="mx-auto h-16 w-16 text-vintage-ink-faded mb-4" />
            <h3 className="text-2xl font-heading text-vintage-ink mb-2">No Public Journals Yet</h3>
            <p className="font-body text-vintage-ink-secondary mb-6">
              Be the first to share your story with the community!
            </p>
          </Card>
        ) : (
          <div className="masonry-grid" data-testid="gallery-grid">
            {journals.map((journal) => (
              <Card
                key={journal.id}
                className="paper-card border-vintage-ink-faded journal-card cursor-pointer"
                onClick={() => viewJournal(journal.share_link)}
                data-testid={`gallery-journal-${journal.id}`}
              >
                <CardHeader>
                  <CardTitle className="font-heading text-2xl text-vintage-ink mb-2">
                    {journal.title}
                  </CardTitle>
                  <CardDescription className="font-accent text-lg text-vintage-ink-faded">
                    {formatDate(journal.created_at)}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div
                    className="font-handwriting text-vintage-ink mb-4 line-clamp-6"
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
                      {journal.images.length > 3 && (
                        <div className="w-20 h-20 bg-vintage-paper-dark rounded flex items-center justify-center text-vintage-ink-faded">
                          +{journal.images.length - 3}
                        </div>
                      )}
                    </div>
                  )}

                  <Button
                    className="w-full btn-vintage-outline"
                    onClick={(e) => {
                      e.stopPropagation();
                      viewJournal(journal.share_link);
                    }}
                    data-testid={`view-journal-${journal.id}`}
                  >
                    <Share2 className="mr-2 h-4 w-4" />
                    Read Full Entry
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Gallery;
