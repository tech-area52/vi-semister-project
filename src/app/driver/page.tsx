"use client";

import { useState, useEffect } from 'react';
import { db, Driver, Truck as TruckType, Assignment, PetrolPump, Salary, User } from '@/lib/mock-db';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Truck, MapPin, Fuel, DollarSign, Route, Clock, Navigation, Zap, Calendar, CheckCircle2, Play } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { useToast } from '@/hooks/use-toast';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";

export default function DriverDashboard() {
  const [mounted, setMounted] = useState(false);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [trucks, setTrucks] = useState<TruckType[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [salaries, setSalaries] = useState<Salary[]>([]);
  const [pumps, setPumps] = useState<PetrolPump[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const { toast } = useToast();

  const syncData = () => {
    const allUsers = db.users.getAll();
    const allDrivers = db.drivers.getAll();
    const allTrucks = db.trucks.getAll();
    const allAssignments = db.assignments.getAll();
    const allSalaries = db.salaries.getAll();
    const allPumps = db.petrolPumps.getAll();

    // In this prototype, we'll assume the first driver account is the one viewing.
    const driverAccount = allUsers.find(u => u.role === 'DRIVER');
    
    setCurrentUser(driverAccount || null);
    setDrivers(allDrivers);
    setTrucks(allTrucks);
    setAssignments(allAssignments);
    setSalaries(allSalaries);
    setPumps(allPumps);
  };

  useEffect(() => {
    setMounted(true);
    syncData();
    window.addEventListener('fleetflow_db_update', syncData);
    return () => window.removeEventListener('fleetflow_db_update', syncData);
  }, []);

  if (!mounted) return null;

  const driver = currentUser ? drivers.find(d => d.userId === currentUser.id) : null;
  const activeAssignment = assignments.find(a => a.driverId === driver?.id && a.status !== 'COMPLETED');
  const assignedTruck = trucks.find(t => t.id === activeAssignment?.truckId);
  const mySalaries = salaries.filter(s => s.driverId === driver?.id).sort((a, b) => b.month.localeCompare(a.month));
  const nearbyPumps = pumps.slice(0, 3);
  const nearbyTrucks = trucks.filter(t => t.id !== assignedTruck?.id && t.status === 'ACTIVE').slice(0, 3);

  const handleUpdateStatus = (status: 'IN_TRANSIT' | 'COMPLETED') => {
    if (!activeAssignment || !driver) return;

    db.assignments.update(activeAssignment.id, { status });

    if (status === 'COMPLETED') {
      db.drivers.update(driver.id, { status: 'OFF_DUTY' });
      if (activeAssignment.truckId) {
        db.trucks.update(activeAssignment.truckId, { status: 'AVAILABLE' });
      }
      toast({ title: "Mission Completed", description: "Truck and driver status updated to Available." });
    } else {
      db.drivers.update(driver.id, { status: 'IN_TRANSIT' });
      if (activeAssignment.truckId) {
        db.trucks.update(activeAssignment.truckId, { status: 'ACTIVE' });
      }
      toast({ title: "Route Started", description: "Dispatch notified of your departure." });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold font-headline tracking-tight">Driver Hub</h2>
          <p className="text-muted-foreground">
            {currentUser ? `Logged in as ${currentUser.name}` : "Accessing Hub"} • Global Logistics
          </p>
        </div>
        {activeAssignment && (
          <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary/10 border border-primary/20">
            <div className="size-2 rounded-full bg-primary animate-pulse" />
            <span className="text-sm font-bold text-primary uppercase tracking-wider">Mission Active</span>
          </div>
        )}
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card className="lg:col-span-2 border-primary/20 bg-card/40 backdrop-blur shadow-2xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
            <Navigation className="size-48 rotate-12" />
          </div>
          <CardHeader>
            <div className="flex items-center justify-between relative z-10">
              <CardTitle className="flex items-center gap-2 font-headline text-xl">
                <Truck className="h-6 w-6 text-primary" /> Current Assignment
              </CardTitle>
              <Badge variant="outline" className="bg-primary/20 text-primary border-primary/30 uppercase text-[10px] font-black">
                {activeAssignment?.status || 'Off Duty'}
              </Badge>
            </div>
            <CardDescription className="relative z-10">Your active vehicle and destination details.</CardDescription>
          </CardHeader>
          <CardContent className="relative z-10">
            {activeAssignment ? (
              <div className="space-y-8">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl border border-border bg-background/50 hover:border-primary/50 transition-colors">
                    <p className="text-[10px] uppercase font-black text-muted-foreground mb-2 flex items-center gap-1">
                      <Zap className="size-3" /> Vehicle Information
                    </p>
                    <p className="text-lg font-bold tracking-tight">{assignedTruck?.plateNumber || 'ID: ' + activeAssignment.truckId}</p>
                    <p className="text-xs text-muted-foreground">{assignedTruck?.model || 'Commercial Carrier'} • {assignedTruck?.capacity || '--'} Tons</p>
                  </div>
                  <div className="p-4 rounded-xl border border-border bg-background/50 hover:border-accent/50 transition-colors">
                    <p className="text-[10px] uppercase font-black text-muted-foreground mb-2 flex items-center gap-1">
                      <MapPin className="size-3" /> Target Destination
                    </p>
                    <p className="text-lg font-bold tracking-tight text-accent">{activeAssignment.destination}</p>
                    <p className="text-xs text-muted-foreground">Route: Interstate High Priority</p>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex justify-between text-sm font-bold">
                    <span className="flex items-center gap-2">
                      <Route className="size-4 text-primary" /> Route Progress
                    </span>
                    <span className="text-primary tracking-tighter">
                      {activeAssignment.status === 'PENDING' ? '0%' : activeAssignment.status === 'IN_TRANSIT' ? '45%' : '100%'}
                    </span>
                  </div>
                  <Progress value={activeAssignment.status === 'PENDING' ? 5 : activeAssignment.status === 'IN_TRANSIT' ? 45 : 100} className="h-3 bg-muted shadow-inner" />
                  <div className="flex justify-between text-[10px] text-muted-foreground font-bold uppercase tracking-widest pt-1">
                    <span className="flex items-center gap-1">
                      <Clock className="size-3" /> Start: {new Date(activeAssignment.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="size-3" /> ETA: {new Date(activeAssignment.expectedEndTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 pt-4">
                  {activeAssignment.status === 'PENDING' && (
                    <Button 
                      className="flex-1 bg-primary hover:bg-primary/90" 
                      onClick={() => handleUpdateStatus('IN_TRANSIT')}
                    >
                      <Play className="mr-2 h-4 w-4" /> Start Route
                    </Button>
                  )}
                  {activeAssignment.status === 'IN_TRANSIT' && (
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button className="flex-1 bg-emerald-600 hover:bg-emerald-700">
                          <CheckCircle2 className="mr-2 h-4 w-4" /> Mark as Completed
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Complete this mission?</AlertDialogTitle>
                          <AlertDialogDescription>
                            This will notify the Admin that you have arrived at {activeAssignment.destination} and are now available for new tasks.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Go Back</AlertDialogCancel>
                          <AlertDialogAction onClick={() => handleUpdateStatus('COMPLETED')} className="bg-emerald-600">Confirm Completion</AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  )}
                </div>
              </div>
            ) : (
              <div className="py-16 text-center">
                <div className="inline-flex size-16 items-center justify-center rounded-full bg-muted mb-4">
                  <Truck className="size-8 text-muted-foreground" />
                </div>
                <h3 className="text-lg font-bold">No Active Assignment</h3>
                <p className="text-sm text-muted-foreground">You are currently off-duty. Check in with dispatch for new routes.</p>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card className="border-border bg-card/40 backdrop-blur shadow-lg">
            <CardHeader className="pb-3">
              <CardTitle className="text-xs font-black uppercase tracking-[0.2em] flex items-center gap-2 text-accent">
                <Fuel className="size-4" /> Nearby Fuel Stations
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-border/50">
                {nearbyPumps.length === 0 ? (
                  <p className="p-4 text-xs text-muted-foreground">No stations mapped nearby.</p>
                ) : (
                  nearbyPumps.map((pump) => (
                    <div key={pump.id} className="p-4 hover:bg-accent/5 transition-colors flex justify-between items-center group cursor-pointer">
                      <div>
                        <p className="text-sm font-bold group-hover:text-accent transition-colors">{pump.name}</p>
                        <p className="text-[10px] text-muted-foreground font-medium uppercase">Station: {pump.latitude}, {pump.longitude}</p>
                      </div>
                      <div className="p-2 rounded-full bg-accent/10 text-accent opacity-0 group-hover:opacity-100 transition-all">
                        <Navigation className="size-4" />
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>

          <Card className="border-border bg-card/40 backdrop-blur shadow-lg">
            <CardHeader className="pb-3">
              <CardTitle className="text-xs font-black uppercase tracking-[0.2em] flex items-center gap-2 text-primary">
                <Navigation className="size-4" /> Nearby Units
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-border/50">
                {nearbyTrucks.length === 0 ? (
                  <p className="p-4 text-xs text-muted-foreground">No units in your immediate sector.</p>
                ) : (
                  nearbyTrucks.map(truck => (
                    <div key={truck.id} className="p-4 flex justify-between items-center">
                      <div className="flex items-center gap-3">
                        <div className="size-2 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)] animate-pulse" />
                        <div>
                          <p className="text-sm font-bold">{truck.plateNumber}</p>
                          <p className="text-[10px] text-muted-foreground uppercase font-medium">{truck.model}</p>
                        </div>
                      </div>
                      <Badge variant="secondary" className="text-[9px] h-5 font-black uppercase tracking-tighter">In Transit</Badge>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="lg:col-span-3 border-border bg-card/40 backdrop-blur shadow-lg">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-lg font-headline flex items-center gap-2">
                <DollarSign className="size-5 text-emerald-500" /> Payroll Statements
              </CardTitle>
              <CardDescription>Review your monthly earnings and performance bonuses.</CardDescription>
            </div>
            <Badge className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20">Verified History</Badge>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow className="border-border hover:bg-transparent">
                  <TableHead className="text-[10px] font-black uppercase tracking-widest">Statement Month</TableHead>
                  <TableHead className="text-[10px] font-black uppercase tracking-widest">Base Salary</TableHead>
                  <TableHead className="text-[10px] font-black uppercase tracking-widest">Bonus</TableHead>
                  <TableHead className="text-right text-[10px] font-black uppercase tracking-widest">Net Total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {mySalaries.map((s) => (
                  <TableRow key={s.id} className="border-border group hover:bg-muted/30">
                    <TableCell className="font-bold tracking-tight">{s.month}</TableCell>
                    <TableCell className="text-muted-foreground">${s.baseSalary.toLocaleString()}</TableCell>
                    <TableCell>
                      <span className="text-accent font-bold">+${s.bonus.toLocaleString()}</span>
                    </TableCell>
                    <TableCell className="text-right">
                      <span className="font-black text-emerald-500 text-base">
                        ${(s.baseSalary + s.bonus).toLocaleString()}
                      </span>
                    </TableCell>
                  </TableRow>
                ))}
                {mySalaries.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center py-12 text-muted-foreground italic">
                      No payroll records available for this account.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
