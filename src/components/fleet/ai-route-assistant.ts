"use client";

import { Truck as TruckIcon, MapPin, Navigation } from "lucide-react";
import { Truck, Assignment } from "@/lib/mock-db";

export function MapComponent({ trucks, assignments }: { trucks: Truck[], assignments: Assignment[] }) {
  // Simulating a map layout
  return (
    <div className="relative w-full h-full bg-[#1b2125] overflow-hidden map-gradient">
      {/* Grid Lines */}
      <div className="absolute inset-0 opacity-10 pointer-events-none"
        style={{ backgroundImage: 'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)', backgroundSize: '40px 40px' }}
      />

      {/* Mock Map Features */}
      <div className="absolute top-1/4 left-1/4 w-32 h-64 bg-muted/20 rotate-12 rounded-lg" />
      <div className="absolute top-1/2 right-1/4 w-64 h-32 bg-muted/20 -rotate-6 rounded-xl" />

      {/* Trucks on Map */}
      <div className="absolute top-[40%] left-[30%] animate-in fade-in zoom-in duration-1000">
        <div className="relative group cursor-pointer">
          <div className="absolute -inset-4 bg-primary/20 rounded-full animate-ping duration-[3s]" />
          <div className="relative bg-primary text-white p-2 rounded-full shadow-lg shadow-primary/40 border-2 border-white/20">
            <TruckIcon className="size-5" />
          </div>
          <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 bg-card border border-border rounded-md px-2 py-1 text-[10px] font-bold whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity z-20">
             TRK-001 | 42 mph
          </div>
        </div>
      </div>

      <div className="absolute top-[60%] right-[40%] animate-in fade-in zoom-in duration-1000 delay-300">
        <div className="relative group cursor-pointer">
          <div className="relative bg-accent text-accent-foreground p-2 rounded-full shadow-lg shadow-accent/40 border-2 border-white/20">
            <TruckIcon className="size-5" />
          </div>
          <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 bg-card border border-border rounded-md px-2 py-1 text-[10px] font-bold whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity z-20">
             TRK-002 | Stationary
          </div>
        </div>
      </div>

      {/* Legend / Overlay */}
      <div className="absolute bottom-6 left-6 bg-card/80 backdrop-blur-md border border-border rounded-xl p-4 shadow-2xl z-10">
        <h4 className="text-xs font-bold uppercase tracking-wider mb-3 text-muted-foreground">Map Legend</h4>
        <div className="space-y-2">
          <div className="flex items-center gap-3 text-xs">
            <div className="size-3 rounded-full bg-primary" />
            <span>Active Unit</span>
          </div>
          <div className="flex items-center gap-3 text-xs">
            <div className="size-3 rounded-full bg-accent" />
            <span>Idle Unit</span>
          </div>
          <div className="flex items-center gap-3 text-xs">
            <div className="size-3 rounded-full bg-destructive" />
            <span>Maintenance</span>
          </div>
        </div>
      </div>

      <div className="absolute top-6 right-6 flex gap-2 z-10">
        <button className="bg-card/80 backdrop-blur-md border border-border p-2 rounded-lg hover:bg-muted transition-colors">
          <Navigation className="size-4" />
        </button>
        <button className="bg-card/80 backdrop-blur-md border border-border p-2 rounded-lg hover:bg-muted transition-colors font-bold text-xs px-3">
          Auto Center
        </button>
      </div>
    </div>
  );
}