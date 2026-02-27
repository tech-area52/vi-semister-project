
"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Truck, ShieldCheck, Loader2, Building2 } from 'lucide-react';
import { registerAdminAction } from '@/app/actions/auth';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';

export default function RegisterPage() {
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsLoading(true);

    const formData = new FormData(event.currentTarget);
    const result = await registerAdminAction(formData);

    if (result?.error) {
      toast({
        variant: "destructive",
        title: "Registration Failed",
        description: result.error,
      });
      setIsLoading(false);
    } else {
      toast({
        title: "Account Created",
        description: "Welcome to FleetFlow Manager!",
      });
      router.refresh();
      router.push('/admin/dashboard');
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4 lg:p-8">
      <div className="w-full max-w-lg space-y-6">
        <div className="text-center">
          <h1 className="text-4xl font-bold font-headline tracking-tight text-primary flex items-center justify-center gap-2">
            <Truck className="size-8" /> FleetFlow
          </h1>
          <p className="text-muted-foreground mt-2">Create your administrative account and company profile.</p>
        </div>

        <Card className="border-border shadow-2xl bg-card/50 backdrop-blur-xl">
          <CardHeader>
            <CardTitle className="text-2xl font-bold font-headline">Register Company</CardTitle>
            <CardDescription>Setup your fleet management environment</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name</Label>
                  <Input id="name" name="name" placeholder="John Admin" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="companyName">Company Name</Label>
                  <Input id="companyName" name="companyName" placeholder="Global Logistics Inc." required />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="email">Work Email</Label>
                <Input id="email" name="email" type="email" placeholder="admin@company.com" required />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Secure Password</Label>
                <Input id="password" name="password" type="password" required />
              </div>

              <Button type="submit" className="w-full font-semibold" disabled={isLoading}>
                {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Building2 className="mr-2 h-4 w-4" />}
                Create Company Account
              </Button>
            </form>

            <div className="mt-6 text-center text-sm">
              <span className="text-muted-foreground">Already have an account? </span>
              <Link href="/login" className="text-primary font-bold hover:underline">Sign In</Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
