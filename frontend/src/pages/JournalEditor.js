import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Switch } from '../components/ui/switch';
import { Card, CardContent } from '../components/ui/card';
import { toast } from 'sonner';
import { api } from '../utils/api';
import { ArrowLeft, Save, Sparkles, Image as ImageIcon, Sticker } from 'lucide-react';

const JournalEditor = () => {
  const navigate = useNavigate();
  const { journalId } = useParams();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [isPublic, setIsPublic] = useState(false);
  const [images, setImages] = useState([]);
  const [decorations, setDecorations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const fileInputRef = useRef(null);

  const decorativeStickers = [
    'https://images.unsplash.com/photo-1706931333738-87738429e35b?w=100&h=100&fit=crop',
    'https://images.unsplash.com/photo-1740083652921-6ef7736d31eb?w=100&h=100&fit=crop',
  ];

  useEffect(() => {
    if (journalId) {
      loadJournal();
    }
  }, [journalId]);

  const loadJournal = async () => {
    try {
      const data = await api.getJournal(journalId);
      setTitle(data.title);
      setContent(data.content);
      setIsPublic(data.is_public);
      setImages(data.images || []);
      setDecorations(data.decorations || []);
    } catch (error) {
      toast.error('Failed to load journal');
      navigate('/dashboard');
    }
  };

  const handleSave = async () => {
    if (!title.trim()) {
      toast.error('Please enter a title');
      return;
    }

    setLoading(true);
    try {
      const journalData = {
        title,
        content,
        is_public: isPublic,
        images,
        decorations
      };

      if (journalId) {
        await api.updateJournal(journalId, journalData);
        toast.success('Journal updated!');
      } else {
        await api.createJournal(journalData);
        toast.success('Journal created!');
      }
      navigate('/dashboard');
    } catch (error) {
      toast.error('Failed to save journal');
    } finally {
      setLoading(false);
    }
  };

  const handleAIPrompt = async () => {
    setAiLoading(true);
    try {
      const response = await api.getAIAssist({ type: 'prompt' });
      toast.success('AI Prompt Generated!');
      setContent(prev => prev + '<p><em>' + response.content + '</em></p>');
    } catch (error) {
      toast.error('AI assistance failed');
    } finally {
      setAiLoading(false);
    }
  };

  const handleAIAssist = async () => {
    if (!content.trim()) {
      toast.error('Write something first!');
      return;
    }

    setAiLoading(true);
    try {
      const response = await api.getAIAssist({ 
        type: 'assist', 
        context: content 
      });
      toast.success('AI Suggestions Ready!');
      setContent(prev => prev + '<hr/><p><strong>AI Suggestions:</strong></p><p>' + response.content + '</p>');
    } catch (error) {
      toast.error('AI assistance failed');
    } finally {
      setAiLoading(false);
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image must be less than 5MB');
      return;
    }

    try {
      const response = await api.uploadImage(file);
      setImages([...images, response.url]);
      toast.success('Image uploaded!');
    } catch (error) {
      toast.error('Image upload failed');
    }
  };

  const addDecoration = (stickerUrl) => {
    const newDecoration = {
      type: 'sticker',
      url: stickerUrl,
      x: Math.random() * 70,
      y: Math.random() * 50,
      size: 80
    };
    setDecorations([...decorations, newDecoration]);
    toast.success('Decoration added!');
  };

  const modules = {
    toolbar: [
      [{ 'header': [1, 2, 3, false] }],
      ['bold', 'italic', 'underline', 'strike'],
      [{ 'list': 'ordered'}, { 'list': 'bullet' }],
      [{ 'color': [] }, { 'background': [] }],
      ['clean']
    ]
  };

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <Button
            onClick={() => navigate('/dashboard')}
            variant="ghost"
            className="text-vintage-ink"
            data-testid="back-button"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Dashboard
          </Button>
          <Button
            onClick={handleSave}
            className="btn-vintage"
            disabled={loading}
            data-testid="save-journal-button"
          >
            <Save className="mr-2 h-4 w-4" />
            {loading ? 'Saving...' : 'Save Journal'}
          </Button>
        </div>

        {/* Editor Card */}
        <Card className="paper-card border-vintage-ink-faded mb-8">
          <CardContent className="p-8">
            {/* Title Input */}
            <div className="mb-6">
              <Label htmlFor="title" className="font-heading text-2xl text-vintage-ink mb-3 block">
                Journal Title
              </Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Give your journal a title..."
                className="text-2xl font-handwriting border-b-2 border-vintage-ink-faded bg-transparent focus:border-vintage-ink"
                data-testid="journal-title-input"
              />
            </div>

            {/* AI Tools */}
            <div className="flex gap-3 mb-6">
              <Button
                onClick={handleAIPrompt}
                className="btn-vintage-outline"
                size="sm"
                disabled={aiLoading}
                data-testid="ai-prompt-button"
              >
                <Sparkles className="mr-2 h-4 w-4" />
                Get Writing Prompt
              </Button>
              <Button
                onClick={handleAIAssist}
                className="btn-vintage-outline"
                size="sm"
                disabled={aiLoading}
                data-testid="ai-assist-button"
              >
                <Sparkles className="mr-2 h-4 w-4" />
                AI Writing Help
              </Button>
            </div>

            {/* Rich Text Editor */}
            <div className="mb-6" data-testid="journal-editor">
              <ReactQuill
                theme="snow"
                value={content}
                onChange={setContent}
                modules={modules}
                placeholder="Begin writing your journal entry..."
                className="bg-vintage-paper-light"
              />
            </div>

            {/* Image Upload */}
            <div className="mb-6">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />
              <Button
                onClick={() => fileInputRef.current?.click()}
                className="btn-vintage-outline"
                size="sm"
                data-testid="upload-image-button"
              >
                <ImageIcon className="mr-2 h-4 w-4" />
                Add Image
              </Button>
              
              {images.length > 0 && (
                <div className="mt-4 flex gap-3 flex-wrap">
                  {images.map((img, idx) => (
                    <div key={idx} className="relative">
                      <img
                        src={img}
                        alt=""
                        className="w-32 h-32 object-cover rounded border-2 border-vintage-ink-faded"
                      />
                      <Button
                        onClick={() => setImages(images.filter((_, i) => i !== idx))}
                        variant="destructive"
                        size="sm"
                        className="absolute -top-2 -right-2 h-6 w-6 p-0 rounded-full"
                      >
                        ×
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Decorations */}
            <div className="mb-6">
              <Label className="font-body text-vintage-ink mb-3 block flex items-center">
                <Sticker className="mr-2 h-4 w-4" />
                Add Decorative Elements
              </Label>
              <div className="flex gap-3">
                {decorativeStickers.map((sticker, idx) => (
                  <button
                    key={idx}
                    onClick={() => addDecoration(sticker)}
                    className="w-16 h-16 rounded border-2 border-vintage-ink-faded hover:border-vintage-ink transition-colors"
                    data-testid={`decoration-sticker-${idx}`}
                  >
                    <img src={sticker} alt="" className="w-full h-full object-cover rounded" />
                  </button>
                ))}
              </div>
              {decorations.length > 0 && (
                <p className="text-sm text-vintage-ink-faded mt-2 font-body">
                  {decorations.length} decoration(s) added
                </p>
              )}
            </div>

            {/* Public/Private Toggle */}
            <div className="flex items-center justify-between pt-6 border-t border-vintage-ink-faded">
              <div>
                <Label htmlFor="public-toggle" className="font-body text-vintage-ink text-lg">
                  Make this journal public
                </Label>
                <p className="text-sm text-vintage-ink-faded font-body mt-1">
                  Public journals appear in the gallery for others to read
                </p>
              </div>
              <Switch
                id="public-toggle"
                checked={isPublic}
                onCheckedChange={setIsPublic}
                data-testid="public-toggle"
              />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default JournalEditor;
