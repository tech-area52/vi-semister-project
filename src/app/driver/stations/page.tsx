
"use client";

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Fuel, MapPin, Navigation, Search } from "lucide-react";
import { db, PetrolPump, subscribeToUpdates } from "@/lib/mock-db";
import { Input } from "@/components/ui/input";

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
                
                <button className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-primary/10 text-primary text-xs font-black uppercase tracking-widest hover:bg-primary hover:text-white transition-all">
                  <Navigation className="size-4" />
                  Navigate to Station
                </button>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
