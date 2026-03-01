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
  const [isSyncing, setIsSyncing] = useState(true);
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
      setIsSyncing(false);
      return;
    }

    const allDrivers = db.drivers.getAll();
    const allTrucks = db.trucks.getAll();
    const allAssignments = db.assignments.getAll();
    const allSalaries = db.salaries.getAll();
    const allPumps = db.petrolPumps.getAll();

    // Find the driver linked to the current user session ID
    const driver = allDrivers.find(d => d.userId === sessionId);
    
    if (driver) {
      setCurrentDriver(driver);
    }

    setAssignments(allAssignments);
    setTrucks(allTrucks);
    setSalaries(allSalaries);
    setPumps(allPumps);
    setIsSyncing(false);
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
      toast({ title: "Mission Completed", description: "Arrived at destination." });
    } else {
      db.drivers.update(currentDriver.id, { status: 'IN_TRANSIT' });
      if (activeAssignment.truckId) {
        db.trucks.update(activeAssignment.truckId, { status: 'ACTIVE' });
      }
      toast({ title: "Route Started", description: "Safe travels!" });
    }
  };

  const handleToggleDuty = (checked: boolean) => {
    const sessionId = getCookie('fleetflow_session_id');
    if (!sessionId || !currentDriver) return;

    if (currentDriver.status === 'IN_TRANSIT') {
      toast({ 
        variant: "destructive", 
        title: "Action Restricted", 
        description: "Cannot go Off Duty while In Transit." 
      });
      return;
    }

    const newStatus = checked ? 'ACTIVE' : 'OFF_DUTY';
    db.drivers.update(currentDriver.id, { status: newStatus });
    
    toast({ 
      title: checked ? "Duty Started" : "Duty Ended", 
      description: checked ? "You are now available for dispatch." : "You are now Off Duty." 
    });
    
    // Force a sync to update the UI immediately
    syncData();
  };

  if (!mounted || isSyncing) {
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
      {/* Header with Duty Toggle */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold font-headline tracking-tight text-white">Driver Hub</h2>
          <p className="text-muted-foreground font-medium">
            {currentDriver ? `Welcome, ${currentDriver.name}` : "Accessing Hub..."}
          </p>
        </div>
        <div className="flex items-center gap-4 px-4 py-2 rounded-xl bg-card/60 border border-border">
          <div className="flex flex-col items-end">
             <span className={`text-[10px] font-black uppercase tracking-[0.2em] ${isOnDuty ? 'text-emerald-500' : 'text-muted-foreground'}`}>
               {isOnDuty ? 'On Duty' : 'Off Duty'}
             </span>
             <span className="text-[9px] text-muted-foreground italic">Ready for work?</span>
          </div>
          <Switch 
            checked={isOnDuty} 
            onCheckedChange={handleToggleDuty} 
            disabled={currentDriver?.status === 'IN_TRANSIT'}
            className="data-[state=checked]:bg-emerald-500"
          />
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {/* Step 1: Assignment details - visible only when ON DUTY */}
        <Card className="lg:col-span-2 border-primary/20 bg-card/40 backdrop-blur shadow-2xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
            <Navigation className="size-48 rotate-12" />
          </div>
          <CardHeader>
            <div className="flex items-center justify-between relative z-10">
              <CardTitle className="flex items-center gap-2 font-headline text-xl text-white">
                <Truck className="h-6 w-6 text-primary" /> Current Work Mission
              </CardTitle>
              {isOnDuty && (
                <Badge variant="outline" className="bg-primary/20 text-primary border-primary/30 uppercase text-[10px] font-black">
                  {currentDriver?.status || 'ACTIVE'}
                </Badge>
              )}
            </div>
            <CardDescription className="relative z-10">Step-by-step route and vehicle tracking.</CardDescription>
          </CardHeader>
          <CardContent className="relative z-10">
            {!isOnDuty ? (
              <div className="py-20 text-center space-y-4">
                 <div className="inline-flex size-20 items-center justify-center rounded-full bg-muted/20 border border-border mb-2">
                   <PowerOff className="size-10 text-muted-foreground" />
                 </div>
                 <h3 className="text-xl font-bold text-white">System Offline</h3>
                 <p className="text-sm text-muted-foreground max-w-xs mx-auto">
                    Please toggle your <b>Duty Status</b> to "On Duty" at the top right to view assigned missions and professional credentials.
                 </p>
              </div>
            ) : activeAssignment ? (
              <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-500">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl border border-border bg-background/50 hover:border-primary/50 transition-colors">
                    <p className="text-[10px] uppercase font-black text-muted-foreground mb-2 flex items-center gap-1">
                      <Zap className="size-3" /> Vehicle Information
                    </p>
                    <p className="text-lg font-bold tracking-tight text-white">{assignedTruck?.plateNumber || 'ID: ' + activeAssignment.truckId}</p>
                    <p className="text-xs text-muted-foreground">
                      {assignedTruck?.model || 'Fleet Truck'} • {assignedTruck?.capacity || '--'} Tons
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
                    <span className="flex items-center gap-2 text-white">
                      <Route className="size-4 text-primary" /> Mission Progress
                    </span>
                    <span className="text-primary tracking-tighter">
                      {activeAssignment.status === 'PENDING' ? '5%' : activeAssignment.status === 'IN_TRANSIT' ? '45%' : '100%'}
                    </span>
                  </div>
                  <Progress value={activeAssignment.status === 'PENDING' ? 5 : activeAssignment.status === 'IN_TRANSIT' ? 45 : 100} className="h-3 bg-muted" />
                  <div className="flex justify-between text-[10px] text-muted-foreground font-bold uppercase tracking-widest pt-1">
                    <span className="flex items-center gap-1">
                      <Clock className="size-3" /> Started: {new Date(activeAssignment.startTime).toLocaleString()}
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="size-3" /> ETA: {new Date(activeAssignment.expectedEndTime).toLocaleString()}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 pt-4">
                  {activeAssignment.status === 'PENDING' && (
                    <Button 
                      className="flex-1 bg-primary hover:bg-primary/90 font-bold h-12" 
                      onClick={() => handleUpdateStatus('IN_TRANSIT')}
                    >
                      <Play className="mr-2 h-4 w-4" /> Initialize Route
                    </Button>
                  )}
                  {activeAssignment.status === 'IN_TRANSIT' && (
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button className="flex-1 bg-emerald-600 hover:bg-emerald-700 font-bold h-12">
                          <CheckCircle2 className="mr-2 h-4 w-4" /> Log Destination Arrival
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Confirm Destination Arrival?</AlertDialogTitle>
                          <AlertDialogDescription>
                            This will mark the assignment as complete and notify Dispatch.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction onClick={() => handleUpdateStatus('COMPLETED')} className="bg-emerald-600">Confirm</AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  )}
                </div>
              </div>
            ) : (
              <div className="py-20 text-center space-y-4">
                <div className="inline-flex size-20 items-center justify-center rounded-full bg-primary/10 mb-2">
                  <Truck className="size-10 text-primary" />
                </div>
                <h3 className="text-xl font-bold text-white">Standby for Dispatch</h3>
                <p className="text-sm text-muted-foreground max-w-xs mx-auto">
                   You are currently on-duty and listed as <b>Available</b>. New missions assigned by Administrators will appear here instantly.
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Step 2: Driver details - visible only when ON DUTY */}
        <div className="space-y-6">
          <Card className="border-border bg-card/40 backdrop-blur shadow-lg">
            <CardHeader className="pb-3">
              <CardTitle className="text-xs font-black uppercase tracking-[0.2em] flex items-center gap-2 text-primary">
                <UserIcon className="size-4" /> Professional Profile
              </CardTitle>
              <CardDescription className="text-[10px] uppercase font-bold text-muted-foreground">Admin Verified Credentials</CardDescription>
            </CardHeader>
            <CardContent className="space-y-5 pt-2">
              {!isOnDuty ? (
                <div className="py-8 text-center text-muted-foreground space-y-2">
                   <ShieldCheck className="size-8 mx-auto opacity-20" />
                   <p className="text-[10px] uppercase font-black">Go On Duty to Unlock Profile</p>
                </div>
              ) : (
                <div className="space-y-4 animate-in fade-in duration-500">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold text-muted-foreground uppercase">Employee ID</span>
                      <span className="text-xs font-mono font-bold bg-primary/10 text-primary px-2 py-0.5 rounded border border-primary/20">
                        {currentDriver?.id || 'SF-XXXX'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold text-muted-foreground uppercase">License No.</span>
                      <span className="text-xs font-mono font-bold text-white bg-muted px-2 py-0.5 rounded border border-border">
                        {currentDriver?.licenseNumber || 'PENDING'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold text-muted-foreground uppercase">Contact Info</span>
                      <span className="text-xs font-bold flex items-center gap-1.5 text-white">
                        <Phone className="size-3 text-primary" /> {currentDriver?.contactNumber || 'NOT SET'}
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
                    <div className="flex items-center gap-2 p-3 rounded-lg bg-emerald-500/5 border border-emerald-500/10">
                       <ShieldCheck className="size-4 text-emerald-500" />
                       <div className="flex-1">
                          <p className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest leading-none">Status: Secured</p>
                          <p className="text-[9px] text-muted-foreground italic mt-1">Verified by Smart Fleet Management.</p>
                       </div>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Fuel Network Card */}
          <Card className="border-border bg-card/40 backdrop-blur shadow-lg">
            <CardHeader className="pb-3">
              <CardTitle className="text-xs font-black uppercase tracking-[0.2em] flex items-center gap-2 text-accent">
                <Fuel className="size-4" /> Fleet Fuel Network
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-border/50">
                {nearbyPumps.length === 0 ? (
                  <p className="p-4 text-xs text-muted-foreground text-center">No stations found.</p>
                ) : (
                  nearbyPumps.map((pump) => (
                    <div key={pump.id} className="p-4 hover:bg-accent/5 transition-colors flex justify-between items-center group cursor-pointer">
                      <div>
                        <p className="text-sm font-bold text-white group-hover:text-accent transition-colors">{pump.name}</p>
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

        {/* History and Payroll - Bottom Section */}
        <Card className="lg:col-span-3 border-border bg-card/40 backdrop-blur shadow-lg">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-lg font-headline flex items-center gap-2 text-white">
                <History className="size-5 text-primary" /> Mission History
              </CardTitle>
              <CardDescription>Comprehensive audit trail of your completed fleet operations.</CardDescription>
            </div>
          </CardHeader>
          <CardContent>
             <Table>
               <TableHeader>
                 <TableRow className="border-border hover:bg-transparent">
                   <TableHead className="text-[10px] font-black uppercase tracking-widest">Route Path</TableHead>
                   <TableHead className="text-[10px] font-black uppercase tracking-widest">Vehicle</TableHead>
                   <TableHead className="text-[10px] font-black uppercase tracking-widest">Date</TableHead>
                   <TableHead className="text-right text-[10px] font-black uppercase tracking-widest">Final Status</TableHead>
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
                      <TableCell colSpan={4} className="text-center py-12 text-muted-foreground italic">No historical missions logged.</TableCell>
                    </TableRow>
                 )}
               </TableBody>
             </Table>
          </CardContent>
        </Card>

        <Card className="lg:col-span-3 border-border bg-card/40 backdrop-blur shadow-lg">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-lg font-headline flex items-center gap-2 text-white">
                <DollarSign className="size-5 text-emerald-500" /> Professional Earnings
              </CardTitle>
              <CardDescription>Detailed breakdown of monthly payouts and performance bonuses.</CardDescription>
            </div>
            <Badge className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20">Verified statements</Badge>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow className="border-border hover:bg-transparent">
                  <TableHead className="text-[10px] font-black uppercase tracking-widest">Month</TableHead>
                  <TableHead className="text-[10px] font-black uppercase tracking-widest">Base Salary</TableHead>
                  <TableHead className="text-[10px] font-black uppercase tracking-widest">Incentives</TableHead>
                  <TableHead className="text-right text-[10px] font-black uppercase tracking-widest">Net Total</TableHead>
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
                      No payroll records found for this personnel ID.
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
