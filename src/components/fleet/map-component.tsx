
"use client";

import { Truck as TruckIcon, MapPin, Navigation, ZoomIn, ZoomOut, Layers } from "lucide-react";
import { Truck, Assignment } from "@/lib/mock-db";
import { Button } from "@/components/ui/button";

export function MapComponent({ 
  trucks = [], 
  assignments = [], 
  focusLocation 
}: { 
  trucks?: Truck[], 
  assignments?: Assignment[],
  focusLocation?: string 
}) {
  return (
    <div className="relative w-full h-full bg-[#121619] overflow-hidden map-gradient">
      {/* Simulated Map Background */}
      <div 
        className="absolute inset-0 opacity-20 grayscale brightness-75 transition-opacity duration-1000"
        style={{ 
          backgroundImage: `url('https://images.unsplash.com/photo-1524661135-423995f22d0b?q=80&w=2074&auto=format&fit=crop')`,
          backgroundSize: 'cover',
          backgroundPosition: 'center'
        }}
      />

      {/* Grid Overlay */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none"
        style={{ backgroundImage: 'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)', backgroundSize: '60px 60px' }}
      />

      {/* Dynamic Markers based on Assignments/Trucks */}
      <div className="absolute inset-0 pointer-events-none">
        {/* If we have a focus location, show a prominent marker */}
        {focusLocation && (
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-auto">
            <div className="relative group">
              <div className="absolute -inset-8 bg-accent/20 rounded-full animate-ping duration-[4s]" />
              <div className="relative bg-accent text-accent-foreground p-3 rounded-full shadow-2xl border-2 border-white/20">
                <MapPin className="size-6" />
              </div>
              <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-3 bg-card border border-border rounded-lg p-2 shadow-xl z-30 min-w-[120px]">
                <p className="text-[10px] font-black uppercase text-muted-foreground leading-none mb-1">Target Point</p>
                <p className="text-xs font-bold text-white truncate">{focusLocation}</p>
              </div>
            </div>
          </div>
        )}

        {/* Fleet Markers */}
        {!focusLocation && trucks.slice(0, 5).map((truck, i) => (
          <div 
            key={truck.id}
            className="absolute transition-all duration-1000 pointer-events-auto"
            style={{ 
              top: `${20 + (i * 15)}%`, 
              left: `${30 + (i * 12)}%` 
            }}
          >
            <div className="relative group cursor-pointer">
              <div className={`absolute -inset-4 rounded-full animate-pulse duration-[3s] ${truck.status === 'ACTIVE' ? 'bg-primary/20' : 'bg-muted/20'}`} />
              <div className={`relative p-2 rounded-full shadow-lg border-2 border-white/10 ${truck.status === 'ACTIVE' ? 'bg-primary text-white' : 'bg-muted text-muted-foreground'}`}>
                <TruckIcon className="size-4" />
              </div>
              <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 bg-card/90 backdrop-blur border border-border rounded-md px-2 py-1 text-[9px] font-bold whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity z-20">
                {truck.plateNumber} | {truck.status === 'ACTIVE' ? '42 mph' : 'Idle'}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Map Controls */}
      <div className="absolute top-4 right-4 flex flex-col gap-2 z-10">
        <Button size="icon" variant="secondary" className="bg-card/80 backdrop-blur border border-border size-8 hover:bg-muted">
          <Navigation className="size-4" />
        </Button>
        <div className="flex flex-col border border-border rounded-lg bg-card/80 backdrop-blur overflow-hidden">
          <Button size="icon" variant="ghost" className="size-8 rounded-none border-b border-border">
            <ZoomIn className="size-4" />
          </Button>
          <Button size="icon" variant="ghost" className="size-8 rounded-none">
            <ZoomOut className="size-4" />
          </Button>
        </div>
        <Button size="icon" variant="secondary" className="bg-card/80 backdrop-blur border border-border size-8 hover:bg-muted">
          <Layers className="size-4" />
        </Button>
      </div>

      {/* Coordinates / Status Overlay */}
      <div className="absolute bottom-4 right-4 bg-black/40 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/5 text-[9px] font-mono text-muted-foreground flex gap-4 pointer-events-none">
        <span>LAT: 19.0760° N</span>
        <span>LON: 72.8777° E</span>
        <span className="text-emerald-500 font-bold uppercase tracking-widest">Live Sync</span>
      </div>
    </div>
  );
}
