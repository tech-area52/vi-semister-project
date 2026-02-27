
"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Truck, ShieldCheck, User as UserIcon, ArrowRight, Gauge, Map, DollarSign, Route } from "lucide-react";
import Link from "next/link";

export default function LandingPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#181d21] p-4 lg:p-8 overflow-hidden relative">
      {/* Background Decorative Elements */}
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
          <h1 className="text-6xl font-black font-headline tracking-tighter text-white">
            FleetFlow <span className="text-primary italic">OS</span>
          </h1>
          <p className="text-lg text-muted-foreground max-w-xl mx-auto font-medium">
            The intelligent transport network manager. Unified dashboard for administrators and real-time support for drivers on the road.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Admin Portal Card */}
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
              <div className="grid grid-cols-2 gap-4 mb-10">
                <div className="p-3 rounded-lg bg-background/40 border border-border/50 text-center">
                   <Gauge className="size-5 text-primary mx-auto mb-2" />
                   <p className="text-[10px] font-black uppercase text-muted-foreground">Fleet Ops</p>
                </div>
                <div className="p-3 rounded-lg bg-background/40 border border-border/50 text-center">
                   <Map className="size-5 text-primary mx-auto mb-2" />
                   <p className="text-[10px] font-black uppercase text-muted-foreground">GPS View</p>
                </div>
              </div>
              <Button asChild className="w-full py-7 text-lg font-black tracking-tight rounded-xl bg-primary hover:bg-primary/90 shadow-xl shadow-primary/20" size="lg">
                <Link href="/admin/dashboard">
                  Launch Command <ArrowRight className="ml-2 size-5" />
                </Link>
              </Button>
            </CardContent>
          </Card>

          {/* Driver Portal Card */}
          <Card className="border-border/50 shadow-2xl bg-card/30 backdrop-blur-3xl hover:border-accent/50 transition-all duration-500 group relative">
             <div className="absolute inset-x-0 -top-px h-px bg-gradient-to-r from-transparent via-accent/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            <CardHeader className="pb-4">
              <div className="size-12 rounded-xl bg-accent/10 text-accent flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-500 border border-accent/20">
                <UserIcon className="size-6" />
              </div>
              <CardTitle className="text-3xl font-black font-headline tracking-tight text-white">Fleet Driver</CardTitle>
              <CardDescription className="text-base font-medium">
                Real-time route support and mobile-first driver workspace.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4 mb-10">
                <div className="p-3 rounded-lg bg-background/40 border border-border/50 text-center">
                   <Route className="size-5 text-accent mx-auto mb-2" />
                   <p className="text-[10px] font-black uppercase text-muted-foreground">Navigation</p>
                </div>
                <div className="p-3 rounded-lg bg-background/40 border border-border/50 text-center">
                   <DollarSign className="size-5 text-accent mx-auto mb-2" />
                   <p className="text-[10px] font-black uppercase text-muted-foreground">Payroll</p>
                </div>
              </div>
              <Button asChild variant="outline" className="w-full py-7 text-lg font-black tracking-tight rounded-xl border-accent/30 hover:bg-accent/10 hover:text-accent shadow-xl shadow-accent/5" size="lg">
                <Link href="/driver">
                  Open Driver Hub <ArrowRight className="ml-2 size-5" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>

        <div className="text-center pt-8">
          <p className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground opacity-40">
            INTERNAL ENTERPRISE SYSTEMS • BUILD 2024.1
          </p>
        </div>
      </div>
    </div>
  );
}
