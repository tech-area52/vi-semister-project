
export type Role = 'ADMIN' | 'DRIVER';

export interface User {
  id: string;
  email: string;
  name: string;
  password?: string; // Hashed password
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

// In-memory mock database
export const mockUsers: User[] = [
  // Default Admin: password is 'password' (bcrypt hash for demo)
  { 
    id: 'u1', 
    email: 'admin@fleetflow.com', 
    name: 'Main Admin', 
    role: 'ADMIN', 
    companyId: 'c1',
    password: '$2a$10$pxHhB2C/Y.m6Z/5X1U9MReQ.f8w3Z6S8i0.0S8i0.0S8i0.0S8i0.' // This is just a placeholder
  }
];

export const mockDrivers: Driver[] = [];

export const mockTrucks: Truck[] = [
  { id: 't1', plateNumber: 'TRK-001', model: 'Volvo FH16', status: 'ACTIVE', currentLocation: '34.0522,-118.2437' },
  { id: 't2', plateNumber: 'TRK-002', model: 'Scania R500', status: 'AVAILABLE' },
  { id: 't3', plateNumber: 'TRK-003', model: 'Mercedes Actros', status: 'MAINTENANCE' },
];

export const mockAssignments: Assignment[] = [
  {
    id: 'a1',
    truckId: 't1',
    driverId: 'd1',
    destination: 'San Diego, CA',
    status: 'IN_TRANSIT',
    startTime: new Date().toISOString(),
    expectedEndTime: new Date(Date.now() + 8 * 3600000).toISOString()
  }
];

// Helper functions to simulate DB operations
export const db = {
  users: {
    find: (email: string) => mockUsers.find(u => u.email === email),
    create: (user: User) => {
      mockUsers.push(user);
      return user;
    }
  },
  drivers: {
    create: (driver: Driver) => {
      mockDrivers.push(driver);
      return driver;
    },
    findByUserId: (userId: string) => mockDrivers.find(d => d.userId === userId),
    getAll: (companyId: string) => mockDrivers.filter(d => d.companyId === companyId)
  }
};
