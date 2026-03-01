
"use client";

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Fuel, MapPin, Navigation, Search, ArrowRight } from "lucide-react";
import { db, PetrolPump, subscribeToUpdates } from "@/lib/mock-db";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { MapComponent } from "@/components/fleet/map-component";
import { Badge } from "@/components/ui/badge";

export default function DriverStationsPage() {
  const [mounted, setMounted] = useState(false);
  const [stations, setStations] = useState<PetrolPump[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  const syncData = () => {
    setStations(db.petrolPumps.getAll());
  };

  useEffect(() => {
    setMounted(true);
    syncData();
    const unsubscribe = subscribeToUpdates(syncData);
    return () => unsubscribe();
  }, []);

  const filteredStations = stations.filter(s => 
    s.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (!mounted) return null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold font-headline tracking-tight text-white">Fuel Network</h2>
          <p className="text-muted-foreground">Browse all approved petrol pump locations for the fleet.</p>
        </div>
        
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search stations..." 
            className="pl-9 bg-card/50 border-border"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filteredStations.length === 0 ? (
          <div className="col-span-full py-20 text-center border border-dashed border-border rounded-xl">
            <Fuel className="size-12 text-muted-foreground mx-auto mb-4 opacity-20" />
            <p className="text-muted-foreground font-medium">No stations matching your search.</p>
          </div>
        ) : (
          filteredStations.map((pump) => (
            <Card key={pump.id} className="bg-card/40 border-border group hover:border-primary/50 transition-all shadow-lg overflow-hidden relative">
              <div className="absolute top-0 left-0 w-1 h-full bg-primary/0 group-hover:bg-primary transition-all" />
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-lg font-bold text-white group-hover:text-primary transition-colors">
                  {pump.name}
                </CardTitle>
                <div className="p-2 rounded-full bg-primary/10 text-primary">
                  <Fuel className="size-5" />
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3 p-3 rounded-lg bg-background/50 border border-border">
                  <MapPin className="size-4 text-muted-foreground shrink-0" />
                  <div className="overflow-hidden">
                    <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest leading-none mb-1">Coordinates</p>
                    <p className="text-xs font-mono font-bold text-white truncate">
                      {pump.latitude.toFixed(4)}, {pump.longitude.toFixed(4)}
                    </p>
                  </div>
                </div>
                
                <Dialog>
                  <DialogTrigger asChild>
                    <button className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-primary/10 text-primary text-xs font-black uppercase tracking-widest hover:bg-primary hover:text-white transition-all">
                      <Navigation className="size-4" />
                      Navigate to Station
                    </button>
                  </DialogTrigger>
                  <DialogContent className="bg-card border-border sm:max-w-2xl overflow-hidden p-0 gap-0">
                    <DialogHeader className="sr-only">
                      <DialogTitle>Station Navigation: {pump.name}</DialogTitle>
                      <DialogDescription>Live GPS coordinates and map for reaching {pump.name}.</DialogDescription>
                    </DialogHeader>
                    <div className="h-[400px] w-full relative">
                      <MapComponent focusLocation={pump.name} />
                      <div className="absolute top-4 left-4 z-20">
                        <Badge className="bg-card/80 backdrop-blur text-white font-headline px-4 py-2 border-border shadow-2xl uppercase tracking-widest text-[10px]">
                          Station Navigation
                        </Badge>
                      </div>
                    </div>
                    <div className="p-6 space-y-6 bg-card border-t border-border">
                      <div className="flex flex-col sm:flex-row gap-6 items-center">
                        <div className="flex-1 space-y-1 w-full">
                          <p className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Fuel Station Name</p>
                          <p className="text-xl font-black text-white p-4 rounded-lg border border-border bg-background/50">{pump.name}</p>
                        </div>
                        <div className="flex flex-1 space-y-1 w-full">
                           <div className="w-full">
                             <p className="text-[10px] font-black text-accent uppercase tracking-[0.2em]">GPS Coordinates</p>
                             <p className="text-lg font-mono font-bold text-accent p-4 rounded-lg border border-accent/20 bg-accent/5">
                                {pump.latitude.toFixed(4)}° N, {pump.longitude.toFixed(4)}° E
                             </p>
                           </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 p-4 rounded-xl bg-primary/5 border border-primary/20">
                         <div className="p-2 rounded-lg bg-primary/10">
                            <Fuel className="size-5 text-primary" />
                         </div>
                         <p className="text-xs text-muted-foreground leading-relaxed">
                           This station is a verified partner in the <b>Smart Fleet Network</b>. Ensure you record your fuel transaction ID in the trip log upon departure.
                         </p>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
