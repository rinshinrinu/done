import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { toast } from 'sonner';
import { api } from '../utils/api';
import { ArrowLeft, Share2 } from 'lucide-react';

const SharedJournal = () => {
  const { shareLink } = useParams();
  const navigate = useNavigate();
  const [journal, setJournal] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadJournal();
  }, [shareLink]);

  const loadJournal = async () => {
    try {
      const data = await api.getSharedJournal(shareLink);
      setJournal(data);
    } catch (error) {
      toast.error('Journal not found');
      navigate('/gallery');
    } finally {
      setLoading(false);
    }
  };

  const copyShareLink = () => {
    navigator.clipboard.writeText(window.location.href);
    toast.success('Link copied to clipboard!');
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="font-body text-vintage-ink-secondary">Loading journal...</p>
      </div>
    );
  }

  if (!journal) {
    return null;
  }

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <Button
            onClick={() => navigate('/gallery')}
            variant="ghost"
            className="text-vintage-ink"
            data-testid="back-gallery-button"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Gallery
          </Button>
          <Button
            onClick={copyShareLink}
            className="btn-vintage-outline"
            data-testid="copy-link-button"
          >
            <Share2 className="mr-2 h-4 w-4" />
            Copy Link
          </Button>
        </div>

        {/* Journal Content */}
        <Card className="paper-card border-vintage-ink-faded" data-testid="shared-journal-card">
          <CardHeader className="text-center border-b border-vintage-ink-faded/30 pb-8">
            <CardTitle className="text-4xl md:text-5xl font-heading text-vintage-ink ink-shadow mb-4">
              {journal.title}
            </CardTitle>
            <p className="font-accent text-xl text-vintage-ink-faded">
              {formatDate(journal.created_at)}
            </p>
          </CardHeader>
          <CardContent className="p-8 md:p-12">
            {/* Images */}
            {journal.images && journal.images.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                {journal.images.map((img, idx) => (
                  <img
                    key={idx}
                    src={img}
                    alt=""
                    className="w-full rounded-lg border-2 border-vintage-ink-faded shadow-md"
                    style={{ mixBlendMode: 'multiply' }}
                  />
                ))}
              </div>
            )}

            {/* Content */}
            <div
              className="prose prose-lg max-w-none font-handwriting text-vintage-ink text-lg leading-relaxed"
              dangerouslySetInnerHTML={{ __html: journal.content }}
              data-testid="journal-content"
            />

            {/* Decorations */}
            {journal.decorations && journal.decorations.length > 0 && (
              <div className="relative mt-8 pt-8 border-t border-vintage-ink-faded/30">
                {journal.decorations.map((dec, idx) => (
                  <div
                    key={idx}
                    className="inline-block mr-4 mb-4"
                    style={{
                      width: `${dec.size}px`,
                      height: `${dec.size}px`
                    }}
                  >
                    <img
                      src={dec.url}
                      alt="decoration"
                      className="w-full h-full object-contain opacity-80"
                    />
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Footer */}
        <div className="text-center mt-12">
          <p className="font-body text-vintage-ink-secondary mb-4">
            Want to create your own journal?
          </p>
          <Button
            onClick={() => navigate('/')}
            className="btn-vintage"
            data-testid="get-started-button"
          >
            Get Started
          </Button>
        </div>
      </div>
    </div>
  );
};

export default SharedJournal;
