"use client";

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Fuel, Loader2, MapPin, Pencil, Trash2 } from "lucide-react";
import { db, PetrolPump, mockPetrolPumps } from "@/lib/mock-db";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { useToast } from '@/hooks/use-toast';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";

export default function StationsPage() {
  const [mounted, setMounted] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [stations, setStations] = useState<PetrolPump[]>(mockPetrolPumps);
  const [editingStation, setEditingStation] = useState<PetrolPump | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    setMounted(true);
    setStations(db.petrolPumps.getAll());
    const handleUpdate = () => setStations(db.petrolPumps.getAll());
    window.addEventListener('fleetflow_db_update', handleUpdate);
    return () => window.removeEventListener('fleetflow_db_update', handleUpdate);
  }, []);

  async function handleAdd(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsLoading(true);
    const formData = new FormData(event.currentTarget);
    const name = formData.get('name') as string;
    const latitude = parseFloat(formData.get('latitude') as string);
    const longitude = parseFloat(formData.get('longitude') as string);

    db.petrolPumps.create({
      id: 'pp-' + Math.random().toString(36).substr(2, 9),
      name,
      latitude,
      longitude,
      companyId: 'c-1'
    });

    toast({ title: "Station Added" });
    setIsOpen(false);
    setIsLoading(false);
  }

  async function handleEdit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editingStation) return;
    setIsLoading(true);

    const formData = new FormData(event.currentTarget);
    const name = formData.get('name') as string;
    const latitude = parseFloat(formData.get('latitude') as string);
    const longitude = parseFloat(formData.get('longitude') as string);

    db.petrolPumps.update(editingStation.id, { name, latitude, longitude });

    toast({ title: "Station Updated" });
    setIsEditOpen(false);
    setIsLoading(false);
    setEditingStation(null);
  }

  async function handleDelete(id: string) {
    db.petrolPumps.delete(id);
    toast({ title: "Station Removed" });
  }

  if (!mounted) return null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold font-headline tracking-tight">Fuel Stations</h2>
          <p className="text-muted-foreground">Manage approved petrol pumps for the company fleet.</p>
        </div>

        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button className="bg-primary">
              <Plus className="mr-2 h-4 w-4" /> Add Station
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px] bg-card border-border">
            <DialogHeader>
              <DialogTitle className="font-headline">New Fuel Station</DialogTitle>
              <DialogDescription>Add a new approved petrol pump to the network.</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleAdd} className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label htmlFor="name">Station Name</Label>
                <Input id="name" name="name" placeholder="Shell Express" required />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="latitude">Latitude</Label>
                  <Input id="latitude" name="latitude" type="number" step="any" placeholder="34.0522" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="longitude">Longitude</Label>
                  <Input id="longitude" name="longitude" type="number" step="any" placeholder="-118.2437" required />
                </div>
              </div>
              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Fuel className="mr-2 h-4 w-4" />}
                Register Station
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {stations.length === 0 ? (
          <Card className="col-span-full border-dashed p-12 text-center text-muted-foreground">
            No fuel stations registered.
          </Card>
        ) : (
          stations.map((pump) => (
            <Card key={pump.id} className="bg-card/40 border-border group overflow-hidden relative">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-md font-bold">{pump.name}</CardTitle>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => { setEditingStation(pump); setIsEditOpen(true); }}>
                    <Pencil className="h-4 w-4 text-primary" />
                  </Button>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Remove Station?</AlertDialogTitle>
                        <AlertDialogDescription>This will remove it from the fleet's approved list.</AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={() => handleDelete(pump.id)} className="bg-destructive">Delete</AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <MapPin className="size-3" />
                  {pump.latitude}, {pump.longitude}
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="sm:max-w-[425px] bg-card border-border">
          <DialogHeader>
            <DialogTitle className="font-headline">Edit Station</DialogTitle>
          </DialogHeader>
          {editingStation && (
            <form onSubmit={handleEdit} className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label htmlFor="edit-name">Station Name</Label>
                <Input id="edit-name" name="name" defaultValue={editingStation.name} required />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-lat">Latitude</Label>
                  <Input id="edit-lat" name="latitude" type="number" step="any" defaultValue={editingStation.latitude} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-lon">Longitude</Label>
                  <Input id="edit-lon" name="longitude" type="number" step="any" defaultValue={editingStation.longitude} required />
                </div>
              </div>
              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Save Changes"}
              </Button>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
