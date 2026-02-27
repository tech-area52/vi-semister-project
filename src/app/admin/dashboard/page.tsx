
"use client";

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Truck, Users, Route, Fuel, TrendingUp, AlertCircle, Clock } from "lucide-react";
import { db } from "@/lib/mock-db";
import { Progress } from "@/components/ui/progress";

export default function AdminDashboard() {
  const [mounted, setMounted] = useState(false);
  const [trucks, setTrucks] = useState(db.trucks.getAll());
  const [drivers, setDrivers] = useState(db.drivers.getAll());
  const [assignments, setAssignments] = useState(db.assignments.getAll());

  useEffect(() => {
    setMounted(true);
    const handleUpdate = () => {
      setTrucks(db.trucks.getAll());
      setDrivers(db.drivers.getAll());
      setAssignments(db.assignments.getAll());
    };
    window.addEventListener('fleetflow_db_update', handleUpdate);
    return () => window.removeEventListener('fleetflow_db_update', handleUpdate);
  }, []);

  const activeTrucks = trucks.filter(t => t.status === 'ACTIVE').length;
  const availableTrucks = trucks.filter(t => t.status === 'AVAILABLE').length;

  const stats = [
    {
      title: "Active Assignments",
      value: activeTrucks.toString(),
      description: "Trucks currently in transit",
      icon: Route,
      color: "text-primary",
      trend: "+12%",
    },
    {
      title: "Fleet Availability",
      value: `${availableTrucks}/${trucks.length}`,
      description: "Available for dispatch",
      icon: Truck,
      color: "text-accent",
      trend: "Optimal",
    },
    {
      title: "Active Drivers",
      value: drivers.length.toString(),
      description: "On-duty personnel",
      icon: Users,
      color: "text-blue-400",
      trend: "Steady",
    },
    {
      title: "Fuel Efficiency",
      value: "94.2%",
      description: "Avg fleet performance",
      icon: Fuel,
      color: "text-emerald-400",
      trend: "+2.1%",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold font-headline tracking-tight">Dashboard Overview</h2>
          <p className="text-muted-foreground">Real-time status of your transport network.</p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-accent/10 border border-accent/20 text-accent text-sm font-medium animate-pulse">
           <AlertCircle className="size-4" />
           System Online
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.title} className="border-border shadow-md bg-card/40 backdrop-blur">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">{stat.title}</CardTitle>
              <stat.icon className={`h-4 w-4 ${stat.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold font-headline">{stat.value}</div>
              <div className="flex items-center justify-between mt-1">
                <p className="text-xs text-muted-foreground">{stat.description}</p>
                <span className="text-[10px] font-bold text-emerald-500 bg-emerald-500/10 px-1 rounded">{stat.trend}</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="lg:col-span-4 border-border shadow-md bg-card/40">
          <CardHeader>
            <CardTitle className="font-headline">Recent Assignment Status</CardTitle>
            <CardDescription>Visualizing delivery progress across active routes.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {assignments.slice(0, 3).map((a) => (
              <div key={a.id} className="space-y-2">
                <div className="flex justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <div className="size-2 rounded-full bg-primary status-pulse" />
                    <span className="font-semibold">{a.truckId} ➔ {a.destination}</span>
                  </div>
                  <span className="text-muted-foreground font-medium">85% Complete</span>
                </div>
                <Progress value={85} className="h-2 bg-muted" />
                <div className="flex justify-between text-[10px] uppercase text-muted-foreground font-bold">
                  <span className="flex items-center gap-1">
                    <Clock className="size-3" /> Started: {mounted ? new Date(a.startTime).toLocaleTimeString() : '--'}
                  </span>
                  <span>ETA: {mounted ? new Date(a.expectedEndTime).toLocaleTimeString() : '--'}</span>
                </div>
              </div>
            ))}
            {assignments.length === 0 && <p className="text-center text-muted-foreground py-4">No active assignments.</p>}
          </CardContent>
        </Card>

        <Card className="lg:col-span-3 border-border shadow-md bg-card/40">
          <CardHeader>
            <CardTitle className="font-headline">Fleet Health</CardTitle>
            <CardDescription>Truck maintenance & operational status.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center gap-4 p-3 rounded-lg border border-border bg-background/20">
                <div className="p-2 rounded-full bg-emerald-500/10 text-emerald-500">
                  <Truck className="size-5" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-bold">Volvo FH16 (TRK-001)</p>
                  <p className="text-xs text-muted-foreground">Operating at peak efficiency</p>
                </div>
                <div className="text-xs font-bold text-emerald-500 uppercase">Good</div>
              </div>
              <div className="flex items-center gap-4 p-3 rounded-lg border border-border bg-background/20">
                <div className="p-2 rounded-full bg-accent/10 text-accent">
                   <AlertCircle className="size-5" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-bold">Mercedes Actros (TRK-003)</p>
                  <p className="text-xs text-muted-foreground">Scheduled maintenance in 2 days</p>
                </div>
                <div className="text-xs font-bold text-accent uppercase">Warning</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
