
"use client";

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Truck, ShieldCheck, User as UserIcon, ArrowRight, Loader2, Search, Hash, AlertCircle } from "lucide-react";
import { db, User, Driver } from "@/lib/mock-db";
import { setSessionAction } from "@/app/actions/auth";
import { useToast } from '@/hooks/use-toast';

export default function LandingPage() {
  const [mounted, setMounted] = useState(false);
  const [users, setUsers] = useState<User[]>([]);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [isLoading, setIsLoading] = useState<string | null>(null);
  const [searchId, setSearchId] = useState('');
  const { toast } = useToast();

  useEffect(() => {
    setMounted(true);
    setUsers(db.users.getAll());
    setDrivers(db.drivers.getAll());
    
    const handleUpdate = () => {
      setUsers(db.users.getAll());
      setDrivers(db.drivers.getAll());
    };
    window.addEventListener('fleetflow_db_update', handleUpdate);
    return () => window.removeEventListener('fleetflow_db_update', handleUpdate);
  }, []);

  const admins = users.filter(u => u.role === 'ADMIN');

  const handleEnterPortal = async (userId: string, role: 'ADMIN' | 'DRIVER') => {
    setIsLoading(userId);
    // Save session to localStorage for robust client-side access
    if (typeof window !== 'undefined') {
      localStorage.setItem('fleetflow_current_user_id', userId);
      localStorage.setItem('fleetflow_current_user_role', role);
    }
    await setSessionAction(userId, role);
  };

  const handleIdSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchId.trim()) return;

    const foundDriver = drivers.find(d => d.id.toLowerCase() === searchId.toLowerCase().trim());

    if (foundDriver) {
      setIsLoading(foundDriver.id);
      if (typeof window !== 'undefined') {
        localStorage.setItem('fleetflow_current_user_id', foundDriver.userId);
        localStorage.setItem('fleetflow_current_user_role', 'DRIVER');
      }
      await setSessionAction(foundDriver.userId, 'DRIVER');
    } else {
      toast({
        variant: "destructive",
        title: "Personnel Not Found",
        description: "The ID entered does not match our records. Please verify with Dispatch.",
      });
    }
  };

  if (!mounted) return null;

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#181d21] p-4 lg:p-8 overflow-hidden relative">
      <div className="absolute top-0 left-0 w-full h-full opacity-5 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 size-96 rounded-full bg-primary blur-[120px]" />
        <div className="absolute bottom-1/4 right-1/4 size-96 rounded-full bg-accent blur-[120px]" />
      </div>

      <div className="w-full max-w-5xl space-y-12 relative z-10">
        <div className="text-center space-y-4">
          <div className="flex items-center justify-center gap-4 text-primary mb-2">
            <div className="size-16 rounded-2xl bg-primary/20 flex items-center justify-center shadow-2xl border border-primary/30">
               <Truck className="size-10" />
            </div>
          </div>
          <h1 className="text-5xl md:text-6xl font-black font-headline tracking-tighter text-white">
            Smart Fleet <span className="text-primary italic">Management System</span>
          </h1>
          <p className="text-lg text-muted-foreground max-w-xl mx-auto font-medium">
            The intelligent transport network manager. Unified dashboard for administrators and real-time support for drivers.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          <Card className="border-border/50 shadow-2xl bg-card/30 backdrop-blur-3xl hover:border-primary/50 transition-all duration-500 group relative">
            <div className="absolute inset-x-0 -top-px h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            <CardHeader className="pb-4">
              <div className="size-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-500 border border-primary/20">
                <ShieldCheck className="size-6" />
              </div>
              <CardTitle className="text-3xl font-black font-headline tracking-tight text-white">Administrator</CardTitle>
              <CardDescription className="text-base font-medium">
                Complete fleet command & control center for managers.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 mb-8">
                {admins.map(admin => (
                  <Button 
                    key={admin.id}
                    onClick={() => handleEnterPortal(admin.id, 'ADMIN')}
                    className="w-full justify-between bg-background/40 border border-border/50 hover:bg-primary/20 hover:border-primary/50 text-white font-bold h-14"
                    disabled={!!isLoading}
                  >
                    <div className="flex items-center gap-3">
                      <ShieldCheck className="size-5 text-primary" />
                      <span>{admin.name}</span>
                    </div>
                    {isLoading === admin.id ? <Loader2 className="size-4 animate-spin" /> : <ArrowRight className="size-4" />}
                  </Button>
                ))}
              </div>
              <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest text-center">System Administrators</p>
            </CardContent>
          </Card>

          <Card className="border-border/50 shadow-2xl bg-card/30 backdrop-blur-3xl hover:border-accent/50 transition-all duration-500 group relative">
             <div className="absolute inset-x-0 -top-px h-px bg-gradient-to-r from-transparent via-accent/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            <CardHeader className="pb-4">
              <div className="size-12 rounded-xl bg-accent/10 text-accent flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-500 border border-accent/20">
                <UserIcon className="size-6" />
              </div>
              <CardTitle className="text-3xl font-black font-headline tracking-tight text-white">Fleet Driver</CardTitle>
              <CardDescription className="text-base font-medium">
                Real-time route support and driver workspace.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-3">Personnel ID Lookup</p>
                <form onSubmit={handleIdSearch} className="flex gap-2">
                  <div className="relative flex-1">
                    <Hash className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input 
                      placeholder="Enter Personnel ID (e.g. SF-9981)" 
                      value={searchId}
                      onChange={(e) => setSearchId(e.target.value)}
                      className="pl-9 bg-background/40 border-border/50 h-12 text-sm font-bold tracking-tight focus:ring-accent"
                    />
                  </div>
                  <Button type="submit" size="icon" className="h-12 w-12 bg-accent text-accent-foreground hover:bg-accent/90" disabled={!!isLoading}>
                    {isLoading ? <Loader2 className="size-5 animate-spin" /> : <ArrowRight className="size-5" />}
                  </Button>
                </form>
              </div>

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t border-border/30" />
                </div>
                <div className="relative flex justify-center text-[10px] uppercase font-bold">
                  <span className="bg-[#1b2125] px-2 text-muted-foreground">Or Quick Select</span>
                </div>
              </div>

              <div className="space-y-3 mb-4 max-h-[160px] overflow-y-auto pr-2 custom-scrollbar">
                {drivers.length === 0 ? (
                  <div className="text-center py-4 bg-background/20 rounded-xl border border-dashed border-border">
                    <p className="text-[10px] text-muted-foreground italic">No drivers registered. Create one in Admin Portal.</p>
                  </div>
                ) : (
                  drivers.map(driver => (
                    <Button 
                      key={driver.id}
                      onClick={() => handleEnterPortal(driver.userId, 'DRIVER')}
                      variant="outline"
                      className="w-full justify-between border-accent/30 hover:bg-accent/10 hover:text-accent font-bold h-12"
                      disabled={!!isLoading}
                    >
                      <div className="flex items-center gap-3">
                        <UserIcon className="size-4 text-accent" />
                        <div className="text-left">
                          <p className="text-xs leading-none">{driver.name}</p>
                          <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-tighter mt-1">{driver.id}</p>
                        </div>
                      </div>
                      {isLoading === driver.userId ? <Loader2 className="size-3 animate-spin" /> : <ArrowRight className="size-3" />}
                    </Button>
                  ))
                )}
              </div>
              <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest text-center">Verified Personnel Access</p>
            </CardContent>
          </Card>
        </div>

        <div className="text-center pt-8">
          <p className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground opacity-40">
            INTERNAL ENTERPRISE SYSTEMS • SMART FLEET MANAGEMENT SYSTEM
          </p>
        </div>
      </div>
    </div>
  );
}
