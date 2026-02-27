
"use client";

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Plus, Search, Wallet, Loader2, DollarSign } from "lucide-react";
import { db } from "@/lib/mock-db";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from '@/hooks/use-toast';

export default function SalariesPage() {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [salaries, setSalaries] = useState(db.salaries.getAll());
  const [drivers, setDrivers] = useState(db.drivers.getAll());
  const { toast } = useToast();

  useEffect(() => {
    const handleUpdate = () => {
      setSalaries(db.salaries.getAll());
      setDrivers(db.drivers.getAll());
    };
    window.addEventListener('fleetflow_db_update', handleUpdate);
    return () => window.removeEventListener('fleetflow_db_update', handleUpdate);
  }, []);

  async function handleAdd(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsLoading(true);
    const formData = new FormData(event.currentTarget);
    const driverId = formData.get('driverId') as string;
    const baseSalary = parseFloat(formData.get('baseSalary') as string);
    const bonus = parseFloat(formData.get('bonus') as string);
    const month = formData.get('month') as string;

    db.salaries.create({
      id: 's-' + Math.random().toString(36).substr(2, 9),
      driverId,
      baseSalary,
      bonus,
      month,
      companyId: 'c-1'
    });

    toast({ title: "Salary Record Added" });
    setIsOpen(false);
    setIsLoading(false);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold font-headline tracking-tight">Payroll Management</h2>
          <p className="text-muted-foreground">Track and manage driver salaries and bonuses.</p>
        </div>

        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button className="bg-primary">
              <Plus className="mr-2 h-4 w-4" /> Add Record
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px] bg-card border-border">
            <DialogHeader>
              <DialogTitle className="font-headline">Add Salary Record</DialogTitle>
              <DialogDescription>Log a monthly salary payment for a driver.</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleAdd} className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label>Select Driver</Label>
                <Select name="driverId" required>
                  <SelectTrigger>
                    <SelectValue placeholder="Choose Driver" />
                  </SelectTrigger>
                  <SelectContent>
                    {drivers.map(d => (
                      <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="baseSalary">Base Salary</Label>
                  <Input id="baseSalary" name="baseSalary" type="number" placeholder="3000" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="bonus">Bonus</Label>
                  <Input id="bonus" name="bonus" type="number" placeholder="200" required />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="month">Month (YYYY-MM)</Label>
                <Input id="month" name="month" type="month" required />
              </div>
              <Button type="submit" className="w-full" disabled={isLoading || drivers.length === 0}>
                {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Wallet className="mr-2 h-4 w-4" />}
                Log Payment
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="border-border bg-card/40">
        <CardHeader>
          <CardTitle className="text-lg font-headline">Salary History</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow className="border-border">
                <TableHead>Driver</TableHead>
                <TableHead>Month</TableHead>
                <TableHead>Base</TableHead>
                <TableHead>Bonus</TableHead>
                <TableHead className="text-right">Total</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {salaries.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">No salary records found.</TableCell>
                </TableRow>
              ) : (
                salaries.map((s) => (
                  <TableRow key={s.id} className="border-border">
                    <TableCell className="font-bold">
                      {drivers.find(d => d.id === s.driverId)?.name}
                    </TableCell>
                    <TableCell>{s.month}</TableCell>
                    <TableCell>${s.baseSalary}</TableCell>
                    <TableCell className="text-accent">+${s.bonus}</TableCell>
                    <TableCell className="text-right font-bold text-emerald-500">
                      ${s.baseSalary + s.bonus}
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
