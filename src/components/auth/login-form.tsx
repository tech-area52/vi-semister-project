"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Truck, ShieldCheck, User as UserIcon, Loader2 } from 'lucide-react';
import { loginAction } from '@/app/actions/auth';
import { useToast } from '@/hooks/use-toast';

export function LoginForm() {
  const [isLoading, setIsLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const router = useRouter();
  const { toast } = useToast();

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsLoading(true);

    const formData = new FormData();
    formData.append('email', email);
    formData.append('password', password);
    
    try {
      const result = await loginAction(formData);

      if (result?.error) {
        toast({
          variant: "destructive",
          title: "Authentication Failed",
          description: result.error,
        });
        setIsLoading(false);
      } else if (result?.success) {
        toast({
          title: "Login Successful",
          description: "Redirecting to your dashboard...",
        });
        
        // Redirect directly to the dashboard based on role to avoid root-path race conditions
        const targetPath = result.role === 'ADMIN' ? '/admin/dashboard' : '/driver';
        router.push(targetPath);
        router.refresh();
      }
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Connection Error",
        description: "Failed to connect to the login service.",
      });
      setIsLoading(false);
    }
  }

  const handleDemoLogin = (type: 'ADMIN' | 'DRIVER') => {
    if (type === 'ADMIN') {
      setEmail('admin@fleetflow.com');
      setPassword('password');
    } else {
      setEmail('driver@fleetflow.com');
      setPassword('password');
    }
  };

  return (
    <Card className="border-border shadow-2xl bg-card/50 backdrop-blur-xl">
      <CardHeader className="space-y-1">
        <CardTitle className="text-2xl font-bold font-headline">Sign In</CardTitle>
        <CardDescription>
          Enter your credentials to access your dashboard
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              placeholder="admin@fleetflow.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="bg-background/50 border-border focus:ring-primary"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="bg-background/50 border-border focus:ring-primary"
            />
          </div>
          <Button type="submit" className="w-full font-semibold bg-primary hover:bg-primary/90" disabled={isLoading}>
            {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <ShieldCheck className="mr-2 h-4 w-4" />}
            Sign In
          </Button>
        </form>

        <div className="mt-6 pt-6 border-t border-border">
          <p className="text-sm text-muted-foreground mb-4">Demo Credentials:</p>
          <div className="grid grid-cols-2 gap-4">
            <Button
              variant="outline"
              size="sm"
              type="button"
              className="text-xs h-auto py-2"
              onClick={() => handleDemoLogin('ADMIN')}
            >
              <ShieldCheck className="mr-2 h-3 w-3 text-primary" /> Admin Demo
            </Button>
            <Button
              variant="outline"
              size="sm"
              type="button"
              className="text-xs h-auto py-2"
              onClick={() => handleDemoLogin('DRIVER')}
            >
              <Truck className="mr-2 h-3 w-3 text-accent" /> Driver Demo
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
