
"use client";

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { MapComponent } from "@/components/fleet/map-component";
import { AiRouteAssistant } from "@/components/fleet/ai-route-assistant";
import { db, Truck, Assignment } from "@/lib/mock-db";

export default function FleetMapPage() {
  const [mounted, setMounted] = useState(false);
  const [trucks, setTrucks] = useState<Truck[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);

  useEffect(() => {
    const syncData = () => {
      setTrucks(db.trucks.getAll());
      setAssignments(db.assignments.getAll());
    };
    setMounted(true);
    syncData();
    window.addEventListener('fleetflow_db_update', syncData);
    return () => window.removeEventListener('fleetflow_db_update', syncData);
  }, []);

  if (!mounted) return null;

  const activeAssignments = assignments.filter(a => a.status === 'IN_TRANSIT' || a.status === 'PENDING');
  const activeTrucks = trucks.filter(t => t.status === 'ACTIVE');

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] gap-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold font-headline tracking-tight">Fleet Monitoring</h2>
          <p className="text-muted-foreground">Global real-time tracking and route optimization.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 flex-1 overflow-hidden">
        <Card className="lg:col-span-3 border-border shadow-xl bg-card overflow-hidden relative">
          <CardContent className="p-0 h-full">
            <MapComponent trucks={trucks} assignments={activeAssignments} />
          </CardContent>
        </Card>

        <div className="lg:col-span-1 flex flex-col gap-4 overflow-y-auto pr-1">
           <AiRouteAssistant assignments={activeAssignments} />

           <Card className="border-border bg-card/40">
             <CardHeader>
                <CardTitle className="text-sm font-headline uppercase tracking-wider">Active Units</CardTitle>
             </CardHeader>
             <CardContent className="p-0">
               <div className="divide-y divide-border">
                  {activeTrucks.length === 0 ? (
                    <p className="p-4 text-xs text-muted-foreground text-center">No active units on route.</p>
                  ) : (
                    activeTrucks.map(truck => (
                      <div key={truck.id} className="p-4 hover:bg-muted/50 transition-colors cursor-pointer group">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-bold text-sm">{truck.plateNumber}</span>
                          <span className="text-[10px] bg-primary/20 text-primary px-1.5 py-0.5 rounded-full font-bold uppercase">Online</span>
                        </div>
                        <p className="text-xs text-muted-foreground">{truck.model}</p>
                        <div className="mt-2 text-[10px] text-accent font-bold uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity">
                           Focus Unit →
                        </div>
                      </div>
                    ))
                  )}
               </div>
             </CardContent>
           </Card>
        </div>
      </div>
    </div>
  );
}
