export type Role = 'ADMIN' | 'DRIVER';

export interface User {
  id: string;
  email: string;
  name: string;
  role: Role;
  licenseNumber?: string;
}

export interface Truck {
  id: string;
  plateNumber: string;
  model: string;
  status: 'AVAILABLE' | 'ACTIVE' | 'MAINTENANCE';
  currentLocation?: string;
}

export interface Assignment {
  id: string;
  truckId: string;
  driverId: string;
  destination: string;
  status: 'PENDING' | 'IN_TRANSIT' | 'COMPLETED';
  startTime: string;
  expectedEndTime: string;
}

export interface PetrolPump {
  id: string;
  name: string;
  location: string;
  fuelType: 'DIESEL' | 'PETROL';
}

export const mockUsers: User[] = [
  { id: '1', email: 'admin@fleetflow.com', name: 'Admin User', role: 'ADMIN' },
  { id: '2', email: 'driver@fleetflow.com', name: 'John Doe', role: 'DRIVER', licenseNumber: 'ABC-12345' },
  { id: '3', email: 'driver2@fleetflow.com', name: 'Jane Smith', role: 'DRIVER', licenseNumber: 'DEF-67890' },
];

export const mockTrucks: Truck[] = [
  { id: 't1', plateNumber: 'TRK-001', model: 'Volvo FH16', status: 'ACTIVE', currentLocation: '34.0522,-118.2437' },
  { id: 't2', plateNumber: 'TRK-002', model: 'Scania R500', status: 'AVAILABLE' },
  { id: 't3', plateNumber: 'TRK-003', model: 'Mercedes Actros', status: 'MAINTENANCE' },
];

export const mockAssignments: Assignment[] = [
  {
    id: 'a1',
    truckId: 't1',
    driverId: '2',
    destination: 'San Diego, CA',
    status: 'IN_TRANSIT',
    startTime: new Date().toISOString(),
    expectedEndTime: new Date(Date.now() + 8 * 3600000).toISOString()
  }
];

export const mockPumps: PetrolPump[] = [
  { id: 'p1', name: 'Shell City Central', location: 'Downtown Hub', fuelType: 'DIESEL' },
  { id: 'p2', name: 'BP Highway Stop', location: 'Interstate 5 Exit 45', fuelType: 'DIESEL' },
];