import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Plus, Search, Truck as TruckIcon, MoreVertical } from "lucide-react";
import { mockTrucks } from "@/lib/mock-db";
import { Input } from "@/components/ui/input";

export default function FleetManagementPage() {
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'AVAILABLE': return <Badge variant="outline" className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20">Available</Badge>;
      case 'ACTIVE': return <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20">In Transit</Badge>;
      case 'MAINTENANCE': return <Badge variant="outline" className="bg-destructive/10 text-destructive border-destructive/20">Maintenance</Badge>;
      default: return <Badge variant="secondary">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold font-headline tracking-tight">Truck Management</h2>
          <p className="text-muted-foreground">Manage your fleet inventory and operational status.</p>
        </div>
        <Button className="bg-primary hover:bg-primary/90">
          <Plus className="mr-2 h-4 w-4" /> Add New Truck
        </Button>
      </div>

      <Card className="border-border bg-card/40">
        <CardHeader className="pb-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <CardTitle className="text-lg font-headline">Fleet Inventory</CardTitle>
            <div className="relative w-full sm:w-72">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search plate or model..."
                className="pl-9 bg-background/50 border-border"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent border-border">
                <TableHead className="w-[100px]">ID</TableHead>
                <TableHead>Plate Number</TableHead>
                <TableHead>Model</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {mockTrucks.map((truck) => (
                <TableRow key={truck.id} className="border-border hover:bg-muted/30">
                  <TableCell className="font-medium text-muted-foreground">{truck.id}</TableCell>
                  <TableCell className="font-bold">{truck.plateNumber}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <TruckIcon className="size-4 text-muted-foreground" />
                      {truck.model}
                    </div>
                  </TableCell>
                  <TableCell>{getStatusBadge(truck.status)}</TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon">
                      <MoreVertical className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}