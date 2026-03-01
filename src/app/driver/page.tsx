"use client";

import { useState, useEffect, useCallback } from 'react';
import { db, Driver, Truck as TruckType, Assignment, PetrolPump, Salary, subscribeToUpdates } from '@/lib/mock-db';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Truck, MapPin, Fuel, DollarSign, Route, Clock, Navigation, Zap, Calendar, CheckCircle2, Play, User as UserIcon, Phone, History, PowerOff, ArrowRight, ShieldCheck, Loader2 } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { useToast } from '@/hooks/use-toast';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Switch } from "@/components/ui/switch";

export default function DriverDashboard() {
  const [mounted, setMounted] = useState(false);
  const [currentDriver, setCurrentDriver] = useState<Driver | null>(null);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [trucks, setTrucks] = useState<TruckType[]>([]);
  const [salaries, setSalaries] = useState<Salary[]>([]);
  const [pumps, setPumps] = useState<PetrolPump[]>([]);
  const [isInitialSyncing, setIsInitialSyncing] = useState(true);
  const { toast } = useToast();

  const getCookie = (name: string) => {
    if (typeof document === 'undefined') return null;
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) return parts.pop()?.split(';').shift();
    return null;
  };

  const syncData = useCallback(() => {
    const sessionId = getCookie('fleetflow_session_id');
    if (!sessionId) {
      setIsInitialSyncing(false);
      return;
    }

    const allDrivers = db.drivers.getAll();
    const allTrucks = db.trucks.getAll();
    const allAssignments = db.assignments.getAll();
    const allSalaries = db.salaries.getAll();
    const allPumps = db.petrolPumps.getAll();

    // Match by userId stored in session cookie
    const driver = allDrivers.find(d => d.userId === sessionId);
    
    if (driver) {
      setCurrentDriver(driver);
    } else {
      console.warn(`Driver with userId ${sessionId} not found in database.`);
    }

    setAssignments(allAssignments);
    setTrucks(allTrucks);
    setSalaries(allSalaries);
    setPumps(allPumps);
    setIsInitialSyncing(false);
  }, []);

  useEffect(() => {
    setMounted(true);
    syncData();
    const unsubscribe = subscribeToUpdates(syncData);
    return () => unsubscribe();
  }, [syncData]);

  const handleUpdateStatus = (status: 'IN_TRANSIT' | 'COMPLETED') => {
    if (!activeAssignment || !currentDriver) return;

    db.assignments.update(activeAssignment.id, { status });

    if (status === 'COMPLETED') {
      db.drivers.update(currentDriver.id, { status: 'ACTIVE' });
      if (activeAssignment.truckId) {
        db.trucks.update(activeAssignment.truckId, { status: 'AVAILABLE' });
      }
      toast({ title: "Mission Completed", description: "Arrived at destination. Status set to Available (On Duty)." });
    } else {
      db.drivers.update(currentDriver.id, { status: 'IN_TRANSIT' });
      if (activeAssignment.truckId) {
        db.trucks.update(activeAssignment.truckId, { status: 'ACTIVE' });
      }
      toast({ title: "Route Started", description: "Dispatch notified of your departure." });
    }
  };

  const handleToggleDuty = (checked: boolean) => {
    const sessionId = getCookie('fleetflow_session_id');
    if (!sessionId) return;

    // Use current state or look up directly from DB for the most fresh data
    const driverToUpdate = currentDriver || db.drivers.findByUserId(sessionId);

    if (!driverToUpdate) {
      toast({ 
        variant: "destructive", 
        title: "Session Error", 
        description: "Driver profile not found. Please try re-selecting your profile from the landing page." 
      });
      return;
    }

    if (driverToUpdate.status === 'IN_TRANSIT') {
      toast({ 
        variant: "destructive", 
        title: "Action Restricted", 
        description: "You cannot go Off Duty while a mission is In Transit." 
      });
      return;
    }

    const newStatus = checked ? 'ACTIVE' : 'OFF_DUTY';
    db.drivers.update(driverToUpdate.id, { status: newStatus });
    
    toast({ 
      title: checked ? "Duty Started" : "Duty Ended", 
      description: checked ? "You are now visible to Dispatch for assignments." : "You are now Off Duty." 
    });
  };

  if (!mounted || isInitialSyncing) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="size-8 text-primary animate-spin" />
      </div>
    );
  }

  const activeAssignment = assignments.find(a => a.driverId === currentDriver?.id && a.status !== 'COMPLETED');
  const assignmentHistory = assignments.filter(a => a.driverId === currentDriver?.id).sort((a, b) => b.startTime.localeCompare(a.startTime));
  const assignedTruck = trucks.find(t => t.id === activeAssignment?.truckId);
  const mySalaries = salaries.filter(s => s.driverId === currentDriver?.id).sort((a, b) => b.month.localeCompare(a.month));
  const nearbyPumps = pumps.slice(0, 3);
  const isOnDuty = currentDriver?.status === 'ACTIVE' || currentDriver?.status === 'IN_TRANSIT';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold font-headline tracking-tight">Driver Hub</h2>
          <p className="text-muted-foreground">
            {currentDriver ? `Welcome, ${currentDriver.name}` : "Accessing Hub"} • Smart Fleet System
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
                <Truck className="h-6 w-6 text-primary" /> Active Work Assignment
              </CardTitle>
              <Badge variant="outline" className={`${isOnDuty ? 'bg-primary/20 text-primary border-primary/30' : 'bg-muted text-muted-foreground border-border'} uppercase text-[10px] font-black`}>
                {currentDriver?.status || 'OFF_DUTY'}
              </Badge>
            </div>
            <CardDescription className="relative z-10">Full details of your currently assigned fleet mission.</CardDescription>
          </CardHeader>
          <CardContent className="relative z-10">
            {!isOnDuty ? (
              <div className="py-16 text-center">
                 <div className="inline-flex size-16 items-center justify-center rounded-full bg-destructive/10 mb-4">
                   <PowerOff className="size-8 text-destructive" />
                 </div>
                 <h3 className="text-lg font-bold">Currently Off Duty</h3>
                 <p className="text-sm text-muted-foreground max-w-xs mx-auto">Toggle your duty status to 'ON' in your profile to become available for dispatch assignments.</p>
              </div>
            ) : activeAssignment ? (
              <div className="space-y-8">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl border border-border bg-background/50 hover:border-primary/50 transition-colors">
                    <p className="text-[10px] uppercase font-black text-muted-foreground mb-2 flex items-center gap-1">
                      <Zap className="size-3" /> Vehicle Information
                    </p>
                    <p className="text-lg font-bold tracking-tight">{assignedTruck?.plateNumber || 'ID: ' + activeAssignment.truckId}</p>
                    <p className="text-xs text-muted-foreground">
                      {assignedTruck?.model || 'Commercial Carrier'} • {assignedTruck?.capacity || '--'} Tons
                    </p>
                  </div>
                  <div className="p-4 rounded-xl border border-border bg-background/50 hover:border-accent/50 transition-colors">
                    <p className="text-[10px] uppercase font-black text-muted-foreground mb-2 flex items-center gap-1">
                      <MapPin className="size-3" /> Mission Route
                    </p>
                    <div className="flex flex-col gap-1">
                       <div className="flex items-center gap-2">
                         <span className="text-[10px] font-bold text-muted-foreground uppercase">From:</span>
                         <span className="text-xs font-bold text-white">{activeAssignment.origin}</span>
                       </div>
                       <div className="flex items-center gap-2">
                         <span className="text-[10px] font-bold text-muted-foreground uppercase">To:</span>
                         <span className="text-sm font-bold text-accent">{activeAssignment.destination}</span>
                       </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex justify-between text-sm font-bold">
                    <span className="flex items-center gap-2">
                      <Route className="size-4 text-primary" /> Progress Indicator
                    </span>
                    <span className="text-primary tracking-tighter">
                      {activeAssignment.status === 'PENDING' ? '5%' : activeAssignment.status === 'IN_TRANSIT' ? '45%' : '100%'}
                    </span>
                  </div>
                  <Progress value={activeAssignment.status === 'PENDING' ? 5 : activeAssignment.status === 'IN_TRANSIT' ? 45 : 100} className="h-3 bg-muted shadow-inner" />
                  <div className="flex justify-between text-[10px] text-muted-foreground font-bold uppercase tracking-widest pt-1">
                    <span className="flex items-center gap-1">
                      <Clock className="size-3" /> Start: {new Date(activeAssignment.startTime).toLocaleString()}
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="size-3" /> ETA: {new Date(activeAssignment.expectedEndTime).toLocaleString()}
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
                            This will notify the Admin that you have arrived at {activeAssignment.destination}. You will remain 'On Duty' but available for new tasks.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Go Back</AlertDialogCancel>
                          <AlertDialogAction onClick={() => handleUpdateStatus('COMPLETED')} className="bg-emerald-600">Confirm Arrival</AlertDialogAction>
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
                <h3 className="text-lg font-bold">Waiting for Dispatch</h3>
                <p className="text-sm text-muted-foreground">You are currently on-duty. Please standby for new work assignments.</p>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card className="border-border bg-card/40 backdrop-blur shadow-lg">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-xs font-black uppercase tracking-[0.2em] flex items-center gap-2 text-primary">
                  <UserIcon className="size-4" /> Personal Profile
                </CardTitle>
                <div className="flex items-center gap-2">
                  <span className={`text-[10px] font-bold uppercase tracking-widest ${isOnDuty ? 'text-emerald-500' : 'text-muted-foreground'}`}>
                    {isOnDuty ? 'On Duty' : 'Off Duty'}
                  </span>
                  <Switch 
                    checked={isOnDuty} 
                    onCheckedChange={handleToggleDuty} 
                    disabled={currentDriver?.status === 'IN_TRANSIT'}
                  />
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-muted-foreground uppercase">Employee ID</span>
                  <span className="text-xs font-mono font-bold bg-primary/10 text-primary px-2 py-0.5 rounded border border-primary/20">{currentDriver?.id || 'N/A'}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-muted-foreground uppercase">License Number</span>
                  <span className="text-xs font-mono font-bold bg-muted px-2 py-0.5 rounded border border-border">{currentDriver?.licenseNumber || 'N/A'}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-muted-foreground uppercase">Contact Number</span>
                  <span className="text-xs font-bold flex items-center gap-1.5 text-white">
                    <Phone className="size-3 text-primary" /> {currentDriver?.contactNumber || 'Not Set'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-muted-foreground uppercase">Hire Date</span>
                  <span className="text-xs font-bold flex items-center gap-1.5 text-white">
                    <Calendar className="size-3 text-primary" /> {currentDriver?.hireDate || 'N/A'}
                  </span>
                </div>
              </div>
              
              <div className="pt-2">
                <div className="flex items-center gap-2 p-2.5 rounded-lg bg-emerald-500/5 border border-emerald-500/10">
                   <ShieldCheck className="size-4 text-emerald-500" />
                   <div className="flex-1">
                      <p className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest">Administrator Verified</p>
                      <p className="text-[9px] text-muted-foreground italic leading-none">Your credentials are managed by System Dispatch.</p>
                   </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border bg-card/40 backdrop-blur shadow-lg">
            <CardHeader className="pb-3">
              <CardTitle className="text-xs font-black uppercase tracking-[0.2em] flex items-center gap-2 text-accent">
                <Fuel className="size-4" /> Approved Fuel Stations
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-border/50">
                {nearbyPumps.length === 0 ? (
                  <p className="p-4 text-xs text-muted-foreground text-center">No approved pumps found.</p>
                ) : (
                  nearbyPumps.map((pump) => (
                    <div key={pump.id} className="p-4 hover:bg-accent/5 transition-colors flex justify-between items-center group cursor-pointer">
                      <div>
                        <p className="text-sm font-bold group-hover:text-accent transition-colors">{pump.name}</p>
                        <p className="text-[10px] text-muted-foreground font-medium uppercase">{pump.latitude.toFixed(3)}, {pump.longitude.toFixed(3)}</p>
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
        </div>

        <Card className="lg:col-span-3 border-border bg-card/40 backdrop-blur shadow-lg">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-lg font-headline flex items-center gap-2">
                <History className="size-5 text-primary" /> Mission History
              </CardTitle>
              <CardDescription>Archive of all work assignments processed by your personnel account.</CardDescription>
            </div>
            <Badge className="bg-primary/10 text-primary border-primary/20">Verified History</Badge>
          </CardHeader>
          <CardContent>
             <Table>
               <TableHeader>
                 <TableRow className="border-border hover:bg-transparent">
                   <TableHead className="text-[10px] font-black uppercase tracking-widest">Route (Origin ➔ Dest)</TableHead>
                   <TableHead className="text-[10px] font-black uppercase tracking-widest">Truck ID</TableHead>
                   <TableHead className="text-[10px] font-black uppercase tracking-widest">Date</TableHead>
                   <TableHead className="text-right text-[10px] font-black uppercase tracking-widest">Status</TableHead>
                 </TableRow>
               </TableHeader>
               <TableBody>
                 {assignmentHistory.map((a) => (
                   <TableRow key={a.id} className="border-border group hover:bg-muted/30">
                     <TableCell>
                       <div className="flex items-center gap-2 text-xs font-bold">
                         <span className="text-muted-foreground">{a.origin}</span>
                         <ArrowRight className="size-3 text-accent" />
                         <span className="text-white">{a.destination}</span>
                       </div>
                     </TableCell>
                     <TableCell className="font-mono text-xs text-primary">{a.truckId}</TableCell>
                     <TableCell className="text-[10px] text-muted-foreground">{new Date(a.startTime).toLocaleDateString()}</TableCell>
                     <TableCell className="text-right">
                       <Badge variant="outline" className={`text-[10px] uppercase font-black ${a.status === 'COMPLETED' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' : 'bg-primary/10 text-primary border-primary/20'}`}>
                         {a.status}
                       </Badge>
                     </TableCell>
                   </TableRow>
                 ))}
                 {assignmentHistory.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center py-8 text-muted-foreground italic">No historical records found.</TableCell>
                    </TableRow>
                 )}
               </TableBody>
             </Table>
          </CardContent>
        </Card>

        <Card className="lg:col-span-3 border-border bg-card/40 backdrop-blur shadow-lg">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-lg font-headline flex items-center gap-2">
                <DollarSign className="size-5 text-emerald-500" /> Payroll Statements
              </CardTitle>
              <CardDescription>Confidential breakdown of your earnings and performance incentives.</CardDescription>
            </div>
            <Badge className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20">Verified Payments</Badge>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow className="border-border hover:bg-transparent">
                  <TableHead className="text-[10px] font-black uppercase tracking-widest">Statement Month</TableHead>
                  <TableHead className="text-[10px] font-black uppercase tracking-widest">Base Salary</TableHead>
                  <TableHead className="text-[10px] font-black uppercase tracking-widest">Bonus</TableHead>
                  <TableHead className="text-right text-[10px] font-black uppercase tracking-widest">Net Payout</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {mySalaries.map((s) => (
                  <TableRow key={s.id} className="border-border group hover:bg-muted/30">
                    <TableCell className="font-bold tracking-tight text-white">{s.month}</TableCell>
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
                      No statement history available for this account.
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