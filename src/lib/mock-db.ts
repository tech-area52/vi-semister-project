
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

const isClient = typeof window !== 'undefined';

const load = <T>(key: string, defaultValue: T): T => {
  if (!isClient) return defaultValue;
  const saved = localStorage.getItem(`fleetflow_${key}`);
  return saved ? JSON.parse(saved) : defaultValue;
};

const save = <T>(key: string, data: T) => {
  if (isClient) {
    localStorage.setItem(`fleetflow_${key}`, JSON.stringify(data));
    window.dispatchEvent(new Event('fleetflow_db_update'));
  }
};

// Initial Data Seed
const initialUsers: User[] = [
  { id: 'u-admin', email: 'admin@fleetflow.com', name: 'Fleet Administrator', role: 'ADMIN', companyId: 'c-1', password: 'password' },
  { id: 'u-driver', email: 'driver@fleetflow.com', name: 'John Driver', role: 'DRIVER', companyId: 'c-1', password: 'password' }
];

const initialDrivers: Driver[] = [
  { id: 'd-1', name: 'John Driver', licenseNumber: 'CDL-998877', status: 'IN_TRANSIT', companyId: 'c-1', userId: 'u-driver' }
];

const initialTrucks: Truck[] = [
  { id: 't-1', plateNumber: 'TRK-001', model: 'Volvo FH16', status: 'ACTIVE', capacity: 25, companyId: 'c-1' },
  { id: 't-2', plateNumber: 'TRK-002', model: 'Scania R500', status: 'AVAILABLE', capacity: 20, companyId: 'c-1' },
  { id: 't-3', plateNumber: 'TRK-003', model: 'Mercedes Actros', status: 'MAINTENANCE', capacity: 30, companyId: 'c-1' },
];

const initialAssignments: Assignment[] = [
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

const initialPetrolPumps: PetrolPump[] = [
  { id: 'pp-1', name: 'Global Gas Center', latitude: 34.0522, longitude: -118.2437, companyId: 'c-1' },
  { id: 'pp-2', name: 'Highway Fuel Station', latitude: 40.7128, longitude: -74.0060, companyId: 'c-1' }
];

const initialSalaries: Salary[] = [
  { id: 's-1', driverId: 'd-1', baseSalary: 3500, bonus: 450, month: '2024-01', companyId: 'c-1' },
  { id: 's-2', driverId: 'd-1', baseSalary: 3500, bonus: 200, month: '2024-02', companyId: 'c-1' }
];

export const db = {
  users: {
    getAll: () => load<User[]>('users', initialUsers),
    find: (email: string) => load<User[]>('users', initialUsers).find(u => u.email === email),
    create: (user: User) => {
      const users = load<User[]>('users', initialUsers);
      users.push(user);
      save('users', users);
      return user;
    }
  },
  drivers: {
    getAll: () => load<Driver[]>('drivers', initialDrivers),
    create: (driver: Driver) => {
      const drivers = load<Driver[]>('drivers', initialDrivers);
      drivers.push(driver);
      save('drivers', drivers);
      return driver;
    },
    update: (id: string, data: Partial<Driver>) => {
      const drivers = load<Driver[]>('drivers', initialDrivers);
      const idx = drivers.findIndex(d => d.id === id);
      if (idx !== -1) {
        drivers[idx] = { ...drivers[idx], ...data };
        save('drivers', drivers);
      }
    },
    findByUserId: (userId: string) => load<Driver[]>('drivers', initialDrivers).find(d => d.userId === userId),
  },
  trucks: {
    getAll: () => load<Truck[]>('trucks', initialTrucks),
    create: (truck: Truck) => {
      const trucks = load<Truck[]>('trucks', initialTrucks);
      trucks.push(truck);
      save('trucks', trucks);
      return truck;
    },
    update: (id: string, data: Partial<Truck>) => {
      const trucks = load<Truck[]>('trucks', initialTrucks);
      const idx = trucks.findIndex(t => t.id === id);
      if (idx !== -1) {
        trucks[idx] = { ...trucks[idx], ...data };
        save('trucks', trucks);
      }
    },
    delete: (id: string) => {
      const trucks = load<Truck[]>('trucks', initialTrucks).filter(t => t.id !== id);
      save('trucks', trucks);
    }
  },
  assignments: {
    getAll: () => load<Assignment[]>('assignments', initialAssignments),
    create: (assignment: Assignment) => {
      const assignments = load<Assignment[]>('assignments', initialAssignments);
      assignments.push(assignment);
      save('assignments', assignments);
      return assignment;
    }
  },
  petrolPumps: {
    getAll: () => load<PetrolPump[]>('petrolPumps', initialPetrolPumps),
    create: (pump: PetrolPump) => {
      const pumps = load<PetrolPump[]>('petrolPumps', initialPetrolPumps);
      pumps.push(pump);
      save('petrolPumps', pumps);
      return pump;
    }
  },
  salaries: {
    getAll: () => load<Salary[]>('salaries', initialSalaries),
    create: (salary: Salary) => {
      const salaries = load<Salary[]>('salaries', initialSalaries);
      salaries.push(salary);
      save('salaries', salaries);
      return salary;
    }
  }
};
