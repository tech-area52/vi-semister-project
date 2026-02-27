
"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Truck, ShieldCheck, User as UserIcon, ArrowRight } from "lucide-react";
import Link from "next/link";

export default function LandingPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4 lg:p-8">
      <div className="w-full max-w-4xl space-y-12">
        <div className="text-center space-y-4">
          <div className="flex items-center justify-center gap-3 text-primary">
            <Truck className="size-12" />
            <h1 className="text-5xl font-extrabold font-headline tracking-tighter">
              FleetFlow <span className="text-foreground">Manager</span>
            </h1>
          </div>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Advanced real-time logistics and fleet monitoring system. 
            Choose your portal to begin exploring the platform.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Admin Portal Card */}
          <Card className="border-border shadow-2xl bg-card/50 backdrop-blur-xl hover:border-primary/50 transition-all group">
            <CardHeader>
              <div className="size-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <ShieldCheck className="size-6" />
              </div>
              <CardTitle className="text-2xl font-bold font-headline">Administrator Portal</CardTitle>
              <CardDescription>
                Full fleet control: Manage drivers, trucks, route assignments, and payroll.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3 mb-8 text-sm text-muted-foreground">
                <li className="flex items-center gap-2">
                  <div className="size-1.5 rounded-full bg-primary" /> Real-time GPS Fleet Tracking
                </li>
                <li className="flex items-center gap-2">
                  <div className="size-1.5 rounded-full bg-primary" /> Driver & Vehicle Management
                </li>
                <li className="flex items-center gap-2">
                  <div className="size-1.5 rounded-full bg-primary" /> AI Route Optimization
                </li>
              </ul>
              <Button asChild className="w-full py-6 text-lg font-bold" size="lg">
                <Link href="/admin/dashboard">
                  Enter Admin Panel <ArrowRight className="ml-2 size-5" />
                </Link>
              </Button>
            </CardContent>
          </Card>

          {/* Driver Portal Card */}
          <Card className="border-border shadow-2xl bg-card/50 backdrop-blur-xl hover:border-accent/50 transition-all group">
            <CardHeader>
              <div className="size-12 rounded-xl bg-accent/10 text-accent flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <UserIcon className="size-6" />
              </div>
              <CardTitle className="text-2xl font-bold font-headline">Driver Portal</CardTitle>
              <CardDescription>
                On-the-road companion: View active routes, nearby stations, and earnings.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3 mb-8 text-sm text-muted-foreground">
                <li className="flex items-center gap-2">
                  <div className="size-1.5 rounded-full bg-accent" /> Active Assignment Tracking
                </li>
                <li className="flex items-center gap-2">
                  <div className="size-1.5 rounded-full bg-accent" /> Nearby Fuel Stations Map
                </li>
                <li className="flex items-center gap-2">
                  <div className="size-1.5 rounded-full bg-accent" /> Monthly Salary Statements
                </li>
              </ul>
              <Button asChild variant="outline" className="w-full py-6 text-lg font-bold border-accent/20 hover:bg-accent/10 hover:text-accent" size="lg">
                <Link href="/driver">
                  Enter Driver View <ArrowRight className="ml-2 size-5" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>

        <div className="text-center pt-8">
          <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground opacity-50">
            Internal Fleet Management Systems • v1.0.0
          </p>
        </div>
      </div>
    </div>
  );
}
