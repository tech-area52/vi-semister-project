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
  contactNumber: string;
  hireDate: string;
  status: 'ACTIVE' | 'IN_TRANSIT' | 'OFF_DUTY';
  companyId: string;
  userId: string;
  salary?: number;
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
  origin: string;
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

const isClient = typeof window !== 'undefined';

const load = <T>(key: string, defaultValue: T): T => {
  if (!isClient) return defaultValue;
  try {
    const saved = localStorage.getItem(`fleetflow_${key}`);
    return saved ? JSON.parse(saved) : defaultValue;
  } catch (e) {
    console.error(`Error loading ${key} from localStorage`, e);
    return defaultValue;
  }
};

const save = <T>(key: string, data: T) => {
  if (isClient) {
    localStorage.setItem(`fleetflow_${key}`, JSON.stringify(data));
    // Dispatch a custom event to notify other parts of the app
    window.dispatchEvent(new CustomEvent('fleetflow_db_update', { detail: { key } }));
  }
};

export const subscribeToUpdates = (callback: () => void) => {
  if (!isClient) return () => {};
  window.addEventListener('fleetflow_db_update', callback);
  window.addEventListener('storage', (e) => {
    if (e.key?.startsWith('fleetflow_')) {
      callback();
    }
  });
  return () => {
    window.removeEventListener('fleetflow_db_update', callback);
    window.removeEventListener('storage', callback);
  };
};

export const mockUsers: User[] = [
  { id: 'u-admin', email: 'admin@fleetflow.com', name: 'Fleet Administrator', role: 'ADMIN', companyId: 'c-1', password: 'password' },
  { id: 'u-driver', email: 'driver@fleetflow.com', name: 'John Driver', role: 'DRIVER', companyId: 'c-1', password: 'password' }
];

export const mockDrivers: Driver[] = [
  { 
    id: 'SF-9981', 
    name: 'John Driver', 
    licenseNumber: 'CDL-998877', 
    contactNumber: '+1 (555) 012-3456',
    hireDate: '2023-05-15',
    status: 'OFF_DUTY', 
    companyId: 'c-1', 
    userId: 'u-driver' 
  }
];

export const mockTrucks: Truck[] = [
  { id: 't-1', plateNumber: 'TRK-001', model: 'Volvo FH16', status: 'AVAILABLE', capacity: 25, companyId: 'c-1' },
  { id: 't-2', plateNumber: 'TRK-002', model: 'Scania R500', status: 'AVAILABLE', capacity: 20, companyId: 'c-1' },
  { id: 't-3', plateNumber: 'TRK-003', model: 'Mercedes Actros', status: 'MAINTENANCE', capacity: 30, companyId: 'c-1' },
];

export const mockAssignments: Assignment[] = [];

export const mockPetrolPumps: PetrolPump[] = [
  { id: 'pp-1', name: 'Global Gas Center', latitude: 34.0522, longitude: -118.2437, companyId: 'c-1' },
  { id: 'pp-2', name: 'Highway Fuel Station', latitude: 40.7128, longitude: -74.0060, companyId: 'c-1' }
];

export const mockSalaries: Salary[] = [
  { id: 's-1', driverId: 'SF-9981', baseSalary: 3500, bonus: 450, month: '2024-01', companyId: 'c-1' },
  { id: 's-2', driverId: 'SF-9981', baseSalary: 3500, bonus: 200, month: '2024-02', companyId: 'c-1' }
];

export const db = {
  users: {
    getAll: () => load<User[]>('users', mockUsers),
    find: (email: string) => load<User[]>('users', mockUsers).find(u => u.email === email),
    create: (user: User) => {
      const users = load<User[]>('users', mockUsers);
      users.push(user);
      save('users', users);
      return user;
    },
    delete: (id: string) => {
      const users = load<User[]>('users', mockUsers).filter(u => u.id !== id);
      save('users', users);
    }
  },
  drivers: {
    getAll: () => load<Driver[]>('drivers', mockDrivers),
    create: (driver: Driver) => {
      const drivers = load<Driver[]>('drivers', mockDrivers);
      drivers.push(driver);
      save('drivers', drivers);
      return driver;
    },
    update: (id: string, data: Partial<Driver>) => {
      const drivers = load<Driver[]>('drivers', mockDrivers);
      const idx = drivers.findIndex(d => d.id === id);
      if (idx !== -1) {
        drivers[idx] = { ...drivers[idx], ...data };
        save('drivers', drivers);
      }
    },
    delete: (id: string) => {
      const drivers = load<Driver[]>('drivers', mockDrivers).filter(d => d.id !== id);
      save('drivers', drivers);
    },
    findByUserId: (userId: string) => {
      const drivers = load<Driver[]>('drivers', mockDrivers);
      return drivers.find(d => d.userId === userId) || null;
    },
  },
  trucks: {
    getAll: () => load<Truck[]>('trucks', mockTrucks),
    create: (truck: Truck) => {
      const trucks = load<Truck[]>('trucks', mockTrucks);
      trucks.push(truck);
      save('trucks', trucks);
      return truck;
    },
    update: (id: string, data: Partial<Truck>) => {
      const trucks = load<Truck[]>('trucks', mockTrucks);
      const idx = trucks.findIndex(t => t.id === id);
      if (idx !== -1) {
        trucks[idx] = { ...trucks[idx], ...data };
        save('trucks', trucks);
      }
    },
    delete: (id: string) => {
      const trucks = load<Truck[]>('trucks', mockTrucks).filter(t => t.id !== id);
      save('trucks', trucks);
    }
  },
  assignments: {
    getAll: () => load<Assignment[]>('assignments', mockAssignments),
    create: (assignment: Assignment) => {
      const assignments = load<Assignment[]>('assignments', mockAssignments);
      assignments.push(assignment);
      save('assignments', assignments);
      return assignment;
    },
    update: (id: string, data: Partial<Assignment>) => {
      const assignments = load<Assignment[]>('assignments', mockAssignments);
      const idx = assignments.findIndex(a => a.id === id);
      if (idx !== -1) {
        assignments[idx] = { ...assignments[idx], ...data };
        save('assignments', assignments);
      }
    },
    delete: (id: string) => {
      const assignments = load<Assignment[]>('assignments', mockAssignments).filter(a => a.id !== id);
      save('assignments', assignments);
    }
  },
  petrolPumps: {
    getAll: () => load<PetrolPump[]>('petrolPumps', mockPetrolPumps),
    create: (pump: PetrolPump) => {
      const pumps = load<PetrolPump[]>('petrolPumps', mockPetrolPumps);
      pumps.push(pump);
      save('petrolPumps', pumps);
      return pump;
    },
    update: (id: string, data: Partial<PetrolPump>) => {
      const pumps = load<PetrolPump[]>('petrolPumps', mockPetrolPumps);
      const idx = pumps.findIndex(p => p.id === id);
      if (idx !== -1) {
        pumps[idx] = { ...pumps[idx], ...data };
        save('petrolPumps', pumps);
      }
    },
    delete: (id: string) => {
      const pumps = load<PetrolPump[]>('petrolPumps', mockPetrolPumps).filter(p => p.id !== id);
      save('petrolPumps', pumps);
    }
  },
  salaries: {
    getAll: () => load<Salary[]>('salaries', mockSalaries),
    create: (salary: Salary) => {
      const salaries = load<Salary[]>('salaries', mockSalaries);
      salaries.push(salary);
      save('salaries', salaries);
      return salary;
    }
  }
};