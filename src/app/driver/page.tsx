"use client";

import { useState, useEffect } from 'react';
import { db, mockAssignments, mockTrucks, mockSalaries, mockPetrolPumps } from '@/lib/mock-db';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Truck, MapPin, Fuel, DollarSign, Route, Clock, Navigation } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export default function DriverDashboard() {
  const [mounted, setMounted] = useState(false);
  
  // Static driver session for demo
  const driverUser = { id: 'u-driver', name: 'John Driver' };

  useEffect(() => {
    setMounted(true);
  }, []);

  const driver = db.drivers.findByUserId(driverUser.id);
  const activeAssignment = mockAssignments.find(a => a.driverId === driver?.id && a.active);
  const assignedTruck = mockTrucks.find(t => t.id === activeAssignment?.truckId);
  const mySalaries = mockSalaries.filter(s => s.driverId === driver?.id).sort((a, b) => b.month.localeCompare(a.month));
  const nearbyPumps = mockPetrolPumps.slice(0, 3);
  const nearbyTrucks = mockTrucks.filter(t => t.id !== assignedTruck?.id).slice(0, 2);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold font-headline tracking-tight">Welcome, {driverUser.name}</h2>
          <p className="text-muted-foreground">Stay safe on the road today.</p>
        </div>
        {activeAssignment && (
          <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20 px-4 py-1.5 animate-pulse">
            <Route className="mr-2 h-4 w-4" /> In Transit: {activeAssignment.destination}
          </Badge>
        )}
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {/* Active Assignment Card */}
        <Card className="lg:col-span-2 border-primary/20 bg-primary/5 shadow-xl">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2 font-headline">
                <Truck className="h-5 w-5 text-primary" /> Active Assignment
              </CardTitle>
              <Badge>{activeAssignment?.status || 'No Assignment'}</Badge>
            </div>
            <CardDescription>Current route and vehicle information</CardDescription>
          </CardHeader>
          <CardContent>
            {activeAssignment ? (
              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-3 rounded-lg border bg-background/50">
                    <p className="text-[10px] uppercase font-bold text-muted-foreground mb-1">Vehicle</p>
                    <p className="text-sm font-bold">{assignedTruck?.plateNumber} - {assignedTruck?.model}</p>
                  </div>
                  <div className="p-3 rounded-lg border bg-background/50">
                    <p className="text-[10px] uppercase font-bold text-muted-foreground mb-1">Destination</p>
                    <p className="text-sm font-bold flex items-center gap-1">
                      <MapPin className="size-3 text-accent" /> {activeAssignment.destination}
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="font-medium">Route Progress</span>
                    <span className="text-primary font-bold">64%</span>
                  </div>
                  <Progress value={64} className="h-2" />
                  <div className="flex justify-between text-[10px] text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Clock className="size-3" /> Started: {mounted ? new Date(activeAssignment.startTime).toLocaleTimeString() : '--'}
                    </span>
                    <span>ETA: {mounted ? new Date(activeAssignment.expectedEndTime).toLocaleTimeString() : '--'}</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="py-12 text-center text-muted-foreground italic">
                No active assignment found. Please contact dispatch.
              </div>
            )}
          </CardContent>
        </Card>

        {/* Nearby Petrol Pumps */}
        <Card className="border-border bg-card/40">
          <CardHeader>
            <CardTitle className="text-sm font-headline uppercase tracking-wider flex items-center gap-2">
              <Fuel className="size-4 text-accent" /> Nearby Stations
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-border">
              {nearbyPumps.map(pump => (
                <div key={pump.id} className="p-4 hover:bg-muted/30 transition-colors flex justify-between items-center">
                  <div>
                    <p className="text-sm font-bold">{pump.name}</p>
                    <p className="text-[10px] text-muted-foreground">0.8 miles away</p>
                  </div>
                  <Navigation className="size-4 text-accent" />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Nearby Fleet */}
        <Card className="border-border bg-card/40">
          <CardHeader>
            <CardTitle className="text-sm font-headline uppercase tracking-wider flex items-center gap-2">
              <Navigation className="size-4 text-primary" /> Nearby Fleet
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-border">
              {nearbyTrucks.map(truck => (
                <div key={truck.id} className="p-4 flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    <div className="size-2 rounded-full bg-emerald-500 animate-pulse" />
                    <div>
                      <p className="text-sm font-bold">{truck.plateNumber}</p>
                      <p className="text-[10px] text-muted-foreground">{truck.model}</p>
                    </div>
                  </div>
                  <Badge variant="outline" className="text-[10px]">Active</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Salary History */}
        <Card className="lg:col-span-2 border-border bg-card/40">
          <CardHeader>
            <CardTitle className="text-sm font-headline uppercase tracking-wider flex items-center gap-2">
              <DollarSign className="size-4 text-emerald-500" /> Salary History
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow className="border-border">
                  <TableHead>Month</TableHead>
                  <TableHead>Base Salary</TableHead>
                  <TableHead>Bonus</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {mySalaries.map((s) => (
                  <TableRow key={s.id} className="border-border">
                    <TableCell className="font-bold">{s.month}</TableCell>
                    <TableCell>${s.baseSalary}</TableCell>
                    <TableCell className="text-accent">+${s.bonus}</TableCell>
                    <TableCell className="text-right font-bold text-emerald-500">
                      ${s.baseSalary + s.bonus}
                    </TableCell>
                  </TableRow>
                ))}
                {mySalaries.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center py-4 text-muted-foreground">No payment history available.</TableCell>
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
