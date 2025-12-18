import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { toast } from 'sonner';
import { api } from '../utils/api';
import { BookOpen, Feather, Globe } from 'lucide-react';

const Landing = () => {
  const navigate = useNavigate();
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleRegister = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    
    const formData = new FormData(e.target);
    const data = {
      name: formData.get('name'),
      email: formData.get('email'),
      password: formData.get('password')
    };

    try {
      const response = await api.register(data);
      localStorage.setItem('journal_token', response.token);
      localStorage.setItem('journal_user', JSON.stringify(response.user));
      toast.success('Welcome to The Antiquarian\'s Desk!');
      navigate('/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Registration failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    
    const formData = new FormData(e.target);
    const data = {
      email: formData.get('email'),
      password: formData.get('password')
    };

    try {
      const response = await api.login(data);
      localStorage.setItem('journal_token', response.token);
      localStorage.setItem('journal_user', JSON.stringify(response.user));
      toast.success('Welcome back!');
      navigate('/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Login failed');
    } finally {
      setIsLoading(false);
    }
  };

  if (isAuthOpen) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="w-full max-w-md paper-card border-vintage-ink-faded">
          <CardHeader className="text-center">
            <CardTitle className="text-4xl font-heading text-vintage-ink ink-shadow">The Antiquarian's Desk</CardTitle>
            <CardDescription className="font-body text-vintage-ink-faded">Begin your journaling journey</CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="login" className="w-full">
              <TabsList className="grid w-full grid-cols-2 mb-6 bg-vintage-paper-dark">
                <TabsTrigger value="login" data-testid="login-tab">Sign In</TabsTrigger>
                <TabsTrigger value="register" data-testid="register-tab">Sign Up</TabsTrigger>
              </TabsList>
              
              <TabsContent value="login">
                <form onSubmit={handleLogin} data-testid="login-form" className="space-y-4">
                  <div>
                    <Label htmlFor="login-email" className="font-body text-vintage-ink">Email</Label>
                    <Input
                      id="login-email"
                      name="email"
                      type="email"
                      required
                      data-testid="login-email-input"
                      className="font-handwriting bg-vintage-paper-light border-vintage-ink-faded"
                    />
                  </div>
                  <div>
                    <Label htmlFor="login-password" className="font-body text-vintage-ink">Password</Label>
                    <Input
                      id="login-password"
                      name="password"
                      type="password"
                      required
                      data-testid="login-password-input"
                      className="font-handwriting bg-vintage-paper-light border-vintage-ink-faded"
                    />
                  </div>
                  <Button
                    type="submit"
                    className="w-full btn-vintage"
                    disabled={isLoading}
                    data-testid="login-submit-button"
                  >
                    {isLoading ? 'Signing in...' : 'Sign In'}
                  </Button>
                </form>
              </TabsContent>
              
              <TabsContent value="register">
                <form onSubmit={handleRegister} data-testid="register-form" className="space-y-4">
                  <div>
                    <Label htmlFor="register-name" className="font-body text-vintage-ink">Name</Label>
                    <Input
                      id="register-name"
                      name="name"
                      required
                      data-testid="register-name-input"
                      className="font-handwriting bg-vintage-paper-light border-vintage-ink-faded"
                    />
                  </div>
                  <div>
                    <Label htmlFor="register-email" className="font-body text-vintage-ink">Email</Label>
                    <Input
                      id="register-email"
                      name="email"
                      type="email"
                      required
                      data-testid="register-email-input"
                      className="font-handwriting bg-vintage-paper-light border-vintage-ink-faded"
                    />
                  </div>
                  <div>
                    <Label htmlFor="register-password" className="font-body text-vintage-ink">Password</Label>
                    <Input
                      id="register-password"
                      name="password"
                      type="password"
                      required
                      data-testid="register-password-input"
                      className="font-handwriting bg-vintage-paper-light border-vintage-ink-faded"
                    />
                  </div>
                  <Button
                    type="submit"
                    className="w-full btn-vintage"
                    disabled={isLoading}
                    data-testid="register-submit-button"
                  >
                    {isLoading ? 'Creating account...' : 'Create Account'}
                  </Button>
                </form>
              </TabsContent>
            </Tabs>
            
            <Button
              variant="ghost"
              onClick={() => setIsAuthOpen(false)}
              className="w-full mt-4 text-vintage-ink-faded"
              data-testid="back-button"
            >
              Back to home
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <div className="container mx-auto px-4 py-20">
        <div className="text-center mb-16 fade-in">
          <h1 className="text-6xl md:text-7xl font-heading text-vintage-ink mb-6 ink-shadow">
            The Antiquarian's Desk
          </h1>
          <p className="text-xl md:text-2xl font-body text-vintage-ink-secondary mb-8 max-w-2xl mx-auto">
            Where memories are preserved in digital parchment. 
            Craft beautiful journal pages and share your stories.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              onClick={() => setIsAuthOpen(true)}
              className="btn-vintage text-lg px-8 py-6"
              data-testid="get-started-button"
            >
              <Feather className="mr-2 h-5 w-5" />
              Start Writing
            </Button>
            <Button
              onClick={() => navigate('/gallery')}
              className="btn-vintage-outline text-lg px-8 py-6"
              data-testid="view-gallery-button"
            >
              <Globe className="mr-2 h-5 w-5" />
              View Gallery
            </Button>
          </div>
        </div>

        {/* Features */}
        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto mt-20">
          <Card className="paper-card bg-vintage-paper-light border-vintage-ink-faded text-center p-8 hover:scale-105 transition-transform">
            <CardHeader>
              <div className="mx-auto mb-4 w-16 h-16 rounded-full bg-vintage-botanical/20 flex items-center justify-center">
                <BookOpen className="h-8 w-8 text-vintage-botanical" />
              </div>
              <CardTitle className="font-heading text-2xl text-vintage-ink">Beautiful Pages</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="font-body text-vintage-ink-secondary">
                Create stunning journal pages with vintage aesthetics, decorative elements, and your personal touch.
              </p>
            </CardContent>
          </Card>

          <Card className="paper-card bg-vintage-paper-light border-vintage-ink-faded text-center p-8 hover:scale-105 transition-transform">
            <CardHeader>
              <div className="mx-auto mb-4 w-16 h-16 rounded-full bg-vintage-wax/20 flex items-center justify-center">
                <Feather className="h-8 w-8 text-vintage-wax" />
              </div>
              <CardTitle className="font-heading text-2xl text-vintage-ink">AI Writing Assist</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="font-body text-vintage-ink-secondary">
                Get inspired with AI-generated prompts and writing suggestions to enhance your journaling experience.
              </p>
            </CardContent>
          </Card>

          <Card className="paper-card bg-vintage-paper-light border-vintage-ink-faded text-center p-8 hover:scale-105 transition-transform">
            <CardHeader>
              <div className="mx-auto mb-4 w-16 h-16 rounded-full bg-vintage-gold/20 flex items-center justify-center">
                <Globe className="h-8 w-8 text-vintage-gold" />
              </div>
              <CardTitle className="font-heading text-2xl text-vintage-ink">Share & Discover</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="font-body text-vintage-ink-secondary">
                Share your journal pages publicly or keep them private. Explore the gallery of shared stories.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Landing;
