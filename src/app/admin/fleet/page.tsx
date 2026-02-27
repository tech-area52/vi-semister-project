
"use client";

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Plus, Search, Truck as TruckIcon, MoreVertical, Loader2, Trash2 } from "lucide-react";
import { db } from "@/lib/mock-db";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { useToast } from '@/hooks/use-toast';

export default function FleetManagementPage() {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [trucks, setTrucks] = useState(db.trucks.getAll());
  const { toast } = useToast();

  useEffect(() => {
    const handleUpdate = () => setTrucks(db.trucks.getAll());
    window.addEventListener('fleetflow_db_update', handleUpdate);
    return () => window.removeEventListener('fleetflow_db_update', handleUpdate);
  }, []);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'AVAILABLE': return <Badge variant="outline" className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20">Available</Badge>;
      case 'ACTIVE': return <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20">In Transit</Badge>;
      case 'MAINTENANCE': return <Badge variant="outline" className="bg-destructive/10 text-destructive border-destructive/20">Maintenance</Badge>;
      default: return <Badge variant="secondary">{status}</Badge>;
    }
  };

  async function handleAddTruck(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsLoading(true);
    const formData = new FormData(event.currentTarget);
    const plateNumber = formData.get('plateNumber') as string;
    const model = formData.get('model') as string;
    const capacity = parseInt(formData.get('capacity') as string);

    db.trucks.create({
      id: 't-' + Math.random().toString(36).substr(2, 9),
      plateNumber,
      model,
      capacity,
      status: 'AVAILABLE',
      companyId: 'c-1'
    });

    toast({ title: "Truck Added", description: "The truck has been added to the fleet." });
    setIsOpen(false);
    setIsLoading(false);
  }

  async function handleDelete(id: string) {
    if (!confirm('Are you sure you want to remove this truck?')) return;
    db.trucks.delete(id);
    toast({ title: "Truck Removed" });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold font-headline tracking-tight">Truck Management</h2>
          <p className="text-muted-foreground">Manage your fleet inventory and operational status.</p>
        </div>

        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button className="bg-primary">
              <Plus className="mr-2 h-4 w-4" /> Add New Truck
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px] bg-card border-border">
            <DialogHeader>
              <DialogTitle className="font-headline">Add New Truck</DialogTitle>
              <DialogDescription>Enter truck specifications to register in the fleet.</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleAddTruck} className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label htmlFor="plateNumber">Plate Number</Label>
                <Input id="plateNumber" name="plateNumber" placeholder="TRK-001" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="model">Model Name</Label>
                <Input id="model" name="model" placeholder="Volvo FH16" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="capacity">Capacity (Tons)</Label>
                <Input id="capacity" name="capacity" type="number" placeholder="25" required />
              </div>
              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Plus className="mr-2 h-4 w-4" />}
                Add Truck
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="border-border bg-card/40">
        <CardHeader className="pb-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <CardTitle className="text-lg font-headline">Fleet Inventory</CardTitle>
            <div className="relative w-full sm:w-72">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search plate or model..." className="pl-9 bg-background/50 border-border" />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent border-border">
                <TableHead>Plate Number</TableHead>
                <TableHead>Model</TableHead>
                <TableHead>Capacity</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {trucks.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">No trucks in fleet.</TableCell>
                </TableRow>
              ) : (
                trucks.map((truck) => (
                  <TableRow key={truck.id} className="border-border hover:bg-muted/30">
                    <TableCell className="font-bold">{truck.plateNumber}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <TruckIcon className="size-4 text-muted-foreground" />
                        {truck.model}
                      </div>
                    </TableCell>
                    <TableCell>{truck.capacity} Tons</TableCell>
                    <TableCell>{getStatusBadge(truck.status)}</TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="icon" onClick={() => handleDelete(truck.id)}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
