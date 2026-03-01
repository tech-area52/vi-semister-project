"use client";

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Plus, Route, Loader2, MapPin, Pencil, Trash2, AlertCircle, ArrowRight, UserCheck } from "lucide-react";
import { db, Assignment, Driver, Truck, subscribeToUpdates } from "@/lib/mock-db";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from '@/hooks/use-toast';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";

export default function AssignmentsPage() {
  const [mounted, setMounted] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [trucks, setTrucks] = useState<Truck[]>([]);
  const [editingAssignment, setEditingAssignment] = useState<Assignment | null>(null);
  const { toast } = useToast();

  const syncData = () => {
    setAssignments(db.assignments.getAll());
    setDrivers(db.drivers.getAll());
    setTrucks(db.trucks.getAll());
  };

  useEffect(() => {
    setMounted(true);
    syncData();
    const unsubscribe = subscribeToUpdates(syncData);
    return () => unsubscribe();
  }, []);

  // ONLY show drivers who have toggled ON DUTY (status: ACTIVE)
  const availableDrivers = drivers.filter(d => d.status === 'ACTIVE');
  const availableTrucks = trucks.filter(t => t.status === 'AVAILABLE');

  async function handleAssign(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsLoading(true);
    const formData = new FormData(event.currentTarget);
    const driverId = formData.get('driverId') as string;
    const truckId = formData.get('truckId') as string;
    const origin = formData.get('origin') as string;
    const destination = formData.get('destination') as string;
    const expectedEndTime = formData.get('expectedEndTime') as string;

    db.assignments.create({
      id: 'a-' + Math.random().toString(36).substr(2, 9),
      driverId,
      truckId,
      origin,
      destination,
      status: 'PENDING',
      active: true,
      startTime: new Date().toISOString(),
      expectedEndTime: new Date(expectedEndTime).toISOString(),
      companyId: 'c-1'
    });

    db.drivers.update(driverId, { status: 'IN_TRANSIT' });
    db.trucks.update(truckId, { status: 'ACTIVE' });

    toast({ title: "Assignment Created", description: "Truck successfully assigned to driver." });
    setIsOpen(false);
    setIsLoading(false);
  }

  async function handleEditAssignment(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editingAssignment) return;
    setIsLoading(true);

    const formData = new FormData(event.currentTarget);
    const origin = formData.get('origin') as string;
    const destination = formData.get('destination') as string;
    const status = formData.get('status') as any;

    db.assignments.update(editingAssignment.id, { origin, destination, status });

    if (status === 'COMPLETED') {
      db.drivers.update(editingAssignment.driverId, { status: 'ACTIVE' });
      db.trucks.update(editingAssignment.truckId, { status: 'AVAILABLE' });
    } else {
      db.drivers.update(editingAssignment.driverId, { status: 'IN_TRANSIT' });
      db.trucks.update(editingAssignment.truckId, { status: 'ACTIVE' });
    }

    toast({ title: "Assignment Updated" });
    setIsEditOpen(false);
    setIsLoading(false);
    setEditingAssignment(null);
  }

  async function handleDeleteAssignment(assignment: Assignment) {
    if (assignment.status !== 'COMPLETED') {
      db.drivers.update(assignment.driverId, { status: 'ACTIVE' });
      db.trucks.update(assignment.truckId, { status: 'AVAILABLE' });
    }
    db.assignments.delete(assignment.id);
    toast({ title: "Assignment Cancelled" });
  }

  if (!mounted) return null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold font-headline tracking-tight">Fleet Assignments</h2>
          <p className="text-muted-foreground">Manage truck-to-driver pairings and active routes.</p>
        </div>

        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button className="bg-primary">
              <Plus className="mr-2 h-4 w-4" /> New Assignment
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px] bg-card border-border">
            <DialogHeader>
              <DialogTitle className="font-headline">Create Assignment</DialogTitle>
              <DialogDescription>Assign an available truck and driver to a new route.</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleAssign} className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label>Select Driver</Label>
                {availableDrivers.length > 0 ? (
                  <Select name="driverId" required>
                    <SelectTrigger>
                      <SelectValue placeholder="Choose Driver" />
                    </SelectTrigger>
                    <SelectContent>
                      {availableDrivers.map(d => (
                        <SelectItem key={d.id} value={d.id}>{d.name} ({d.id})</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                ) : (
                  <Alert variant="destructive" className="py-2 text-[10px] bg-destructive/10 border-destructive/20 text-destructive">
                    <UserCheck className="h-3 w-3" />
                    <AlertDescription className="font-bold uppercase tracking-wider">No drivers are currently ON DUTY & AVAILABLE.</AlertDescription>
                  </Alert>
                )}
              </div>
              <div className="space-y-2">
                <Label>Select Truck</Label>
                {availableTrucks.length > 0 ? (
                  <Select name="truckId" required>
                    <SelectTrigger>
                      <SelectValue placeholder="Choose Truck" />
                    </SelectTrigger>
                    <SelectContent>
                      {availableTrucks.map(t => (
                        <SelectItem key={t.id} value={t.id}>{t.plateNumber}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                ) : (
                  <Alert variant="destructive" className="py-2 text-[10px]">
                    <AlertCircle className="h-3 w-3" />
                    <AlertDescription>No trucks are currently AVAILABLE.</AlertDescription>
                  </Alert>
                )}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="origin">Origin</Label>
                  <Input id="origin" name="origin" placeholder="New York, NY" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="destination">Destination</Label>
                  <Input id="destination" name="destination" placeholder="Chicago, IL" required />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="expectedEndTime">Expected Arrival</Label>
                <Input id="expectedEndTime" name="expectedEndTime" type="datetime-local" required />
              </div>
              <Button type="submit" className="w-full" disabled={isLoading || availableDrivers.length === 0 || availableTrucks.length === 0}>
                {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Route className="mr-2 h-4 w-4" />}
                Initialize Route
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="border-border bg-card/40">
        <CardHeader>
          <CardTitle className="text-lg font-headline">Active Routes</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow className="border-border">
                <TableHead>Driver</TableHead>
                <TableHead>Truck</TableHead>
                <TableHead>Route (Origin ➔ Dest)</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {assignments.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">No assignments found.</TableCell>
                </TableRow>
              ) : (
                assignments.map((a) => (
                  <TableRow key={a.id} className="border-border">
                    <TableCell className="font-bold">{drivers.find(d => d.id === a.driverId)?.name || 'Unknown Driver'}</TableCell>
                    <TableCell className="font-mono">{trucks.find(t => t.id === a.truckId)?.plateNumber || 'Unknown Truck'}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2 text-xs">
                        <MapPin className="size-3 text-muted-foreground" />
                        <span className="font-medium">{a.origin}</span>
                        <ArrowRight className="size-3 text-primary" />
                        <span className="font-bold text-primary">{a.destination}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="bg-primary/10 text-primary text-[10px]">{a.status}</Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button variant="ghost" size="icon" onClick={() => { setEditingAssignment(a); setIsEditOpen(true); }}>
                          <Pencil className="h-4 w-4 text-primary" />
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="ghost" size="icon">
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Cancel Assignment?</AlertDialogTitle>
                              <AlertDialogDescription>This will revert the driver and truck status to Available.</AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Keep</AlertDialogCancel>
                              <AlertDialogAction onClick={() => handleDeleteAssignment(a)} className="bg-destructive">Cancel Route</AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="sm:max-w-[425px] bg-card border-border">
          <DialogHeader>
            <DialogTitle className="font-headline">Update Assignment</DialogTitle>
          </DialogHeader>
          {editingAssignment && (
            <form onSubmit={handleEditAssignment} className="space-y-4 pt-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-origin">Origin</Label>
                  <Input id="edit-origin" name="origin" defaultValue={editingAssignment.origin} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-dest">Destination</Label>
                  <Input id="edit-dest" name="destination" defaultValue={editingAssignment.destination} required />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Status</Label>
                <Select name="status" defaultValue={editingAssignment.status}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="PENDING">Pending</SelectItem>
                    <SelectItem value="IN_TRANSIT">In Transit</SelectItem>
                    <SelectItem value="COMPLETED">Completed</SelectItem>
                  </SelectContent>
                </Select>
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
