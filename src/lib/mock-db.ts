
export type Role = 'ADMIN' | 'DRIVER';

export interface User {
  id: string;
  email: string;
  name: string;
  password?: string;
  role: Role;
  companyId: string;
}

export interface Driver {
  id: string;
  name: string;
  licenseNumber: string;
  status: 'ACTIVE' | 'IN_TRANSIT' | 'OFF_DUTY';
  companyId: string;
  userId: string;
}

export interface Truck {
  id: string;
  plateNumber: string;
  model: string;
  status: 'AVAILABLE' | 'ACTIVE' | 'MAINTENANCE';
  capacity: number;
  companyId: string;
}

export interface Assignment {
  id: string;
  truckId: string;
  driverId: string;
  destination: string;
  status: 'PENDING' | 'IN_TRANSIT' | 'COMPLETED';
  active: boolean;
  startTime: string;
  expectedEndTime: string;
  companyId: string;
}

export interface PetrolPump {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  companyId: string;
}

export interface Salary {
  id: string;
  driverId: string;
  baseSalary: number;
  bonus: number;
  month: string;
  companyId: string;
}

// In-memory mock database with demo users
export let mockUsers: User[] = [
  { 
    id: 'u-admin', 
    email: 'admin@fleetflow.com', 
    name: 'Fleet Administrator', 
    role: 'ADMIN', 
    companyId: 'c-1',
    password: 'password' // Explicit for demo fallback
  },
  { 
    id: 'u-driver', 
    email: 'driver@fleetflow.com', 
    name: 'John Driver', 
    role: 'DRIVER', 
    companyId: 'c-1',
    password: 'password' // Explicit for demo fallback
  }
];

export let mockDrivers: Driver[] = [
  {
    id: 'd-1',
    name: 'John Driver',
    licenseNumber: 'CDL-998877',
    status: 'IN_TRANSIT',
    companyId: 'c-1',
    userId: 'u-driver'
  }
];

export let mockTrucks: Truck[] = [
  { id: 't-1', plateNumber: 'TRK-001', model: 'Volvo FH16', status: 'ACTIVE', capacity: 25, companyId: 'c-1' },
  { id: 't-2', plateNumber: 'TRK-002', model: 'Scania R500', status: 'AVAILABLE', capacity: 20, companyId: 'c-1' },
  { id: 't-3', plateNumber: 'TRK-003', model: 'Mercedes Actros', status: 'MAINTENANCE', capacity: 30, companyId: 'c-1' },
];

export let mockAssignments: Assignment[] = [
  {
    id: 'a-demo',
    driverId: 'd-1',
    truckId: 't-1',
    destination: 'Chicago, IL',
    status: 'IN_TRANSIT',
    active: true,
    startTime: new Date().toISOString(),
    expectedEndTime: new Date(Date.now() + 86400000).toISOString(),
    companyId: 'c-1'
  }
];

export let mockPetrolPumps: PetrolPump[] = [
  { id: 'pp-1', name: 'Global Gas Center', latitude: 34.0522, longitude: -118.2437, companyId: 'c-1' },
  { id: 'pp-2', name: 'Highway Fuel Station', latitude: 40.7128, longitude: -74.0060, companyId: 'c-1' }
];

export let mockSalaries: Salary[] = [
  { id: 's-1', driverId: 'd-1', baseSalary: 3500, bonus: 450, month: '2024-01', companyId: 'c-1' },
  { id: 's-2', driverId: 'd-1', baseSalary: 3500, bonus: 200, month: '2024-02', companyId: 'c-1' }
];

export const db = {
  users: {
    find: (email: string) => mockUsers.find(u => u.email === email),
    findById: (id: string) => mockUsers.find(u => u.id === id),
    create: (user: User) => { mockUsers.push(user); return user; },
    delete: (id: string) => { mockUsers = mockUsers.filter(u => u.id !== id); }
  },
  drivers: {
    create: (driver: Driver) => { mockDrivers.push(driver); return driver; },
    update: (id: string, data: Partial<Driver>) => {
      const idx = mockDrivers.findIndex(d => d.id === id);
      if (idx !== -1) mockDrivers[idx] = { ...mockDrivers[idx], ...data };
    },
    delete: (id: string) => { mockDrivers = mockDrivers.filter(d => d.id !== id); },
    findByUserId: (userId: string) => mockDrivers.find(d => d.userId === userId),
    getAll: (companyId: string) => mockDrivers.filter(d => d.companyId === companyId)
  },
  trucks: {
    create: (truck: Truck) => { mockTrucks.push(truck); return truck; },
    update: (id: string, data: Partial<Truck>) => {
      const idx = mockTrucks.findIndex(t => t.id === id);
      if (idx !== -1) mockTrucks[idx] = { ...mockTrucks[idx], ...data };
    },
    delete: (id: string) => { mockTrucks = mockTrucks.filter(t => t.id !== id); },
    getAll: (companyId: string) => mockTrucks.filter(t => t.companyId === companyId)
  },
  assignments: {
    create: (assignment: Assignment) => { mockAssignments.push(assignment); return assignment; },
    update: (id: string, data: Partial<Assignment>) => {
      const idx = mockAssignments.findIndex(a => a.id === id);
      if (idx !== -1) mockAssignments[idx] = { ...mockAssignments[idx], ...data };
    },
    getAll: (companyId: string) => mockAssignments.filter(a => a.companyId === companyId)
  },
  petrolPumps: {
    create: (pump: PetrolPump) => { mockPetrolPumps.push(pump); return pump; },
    update: (id: string, data: Partial<PetrolPump>) => {
      const idx = mockPetrolPumps.findIndex(p => p.id === id);
      if (idx !== -1) mockPetrolPumps[idx] = { ...mockPetrolPumps[idx], ...data };
    },
    delete: (id: string) => { mockPetrolPumps = mockPetrolPumps.filter(p => p.id !== id); },
    getAll: (companyId: string) => mockPetrolPumps.filter(p => p.companyId === companyId)
  },
  salaries: {
    create: (salary: Salary) => { mockSalaries.push(salary); return salary; },
    update: (id: string, data: Partial<Salary>) => {
      const idx = mockSalaries.findIndex(s => s.id === id);
      if (idx !== -1) mockSalaries[idx] = { ...mockSalaries[idx], ...data };
    },
    delete: (id: string) => { mockSalaries = mockSalaries.filter(s => s.id !== id); },
    getAll: (companyId: string) => mockSalaries.filter(s => s.companyId === companyId)
  }
};
