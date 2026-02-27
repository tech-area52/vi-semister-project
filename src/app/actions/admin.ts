"use server";

import { getSession } from '@/lib/auth';
import { db, mockDrivers, mockTrucks, mockAssignments, mockPetrolPumps, mockSalaries } from '@/lib/mock-db';
import { revalidatePath } from 'next/cache';

/**
 * Driver Management
 */
export async function createDriverAction(formData: FormData) {
  const session = await getSession();
  if (!session || session.role !== 'ADMIN') return { error: 'Unauthorized' };

  const name = formData.get('name') as string;
  const email = formData.get('email') as string;
  const licenseNumber = formData.get('licenseNumber') as string;
  const password = formData.get('password') as string;

  const existingUser = db.users.find(email);
  if (existingUser) {
    return { error: 'Email already in use' };
  }

  const userId = 'u-' + Math.random().toString(36).substr(2, 9);
  const driverId = 'd-' + Math.random().toString(36).substr(2, 9);

  db.users.create({
    id: userId,
    email,
    name,
    role: 'DRIVER',
    companyId: session.companyId,
    password: password
  });

  db.drivers.create({
    id: driverId,
    name,
    licenseNumber,
    status: 'OFF_DUTY',
    companyId: session.companyId,
    userId: userId
  });

  revalidatePath('/admin/drivers');
  return { success: true };
}

export async function updateDriverAction(driverId: string, formData: FormData) {
  const session = await getSession();
  if (!session || session.role !== 'ADMIN') return { error: 'Unauthorized' };

  const name = formData.get('name') as string;
  const licenseNumber = formData.get('licenseNumber') as string;
  const status = formData.get('status') as any;

  db.drivers.update(driverId, { name, licenseNumber, status });
  revalidatePath('/admin/drivers');
  return { success: true };
}

export async function deleteDriverAction(driverId: string) {
  const session = await getSession();
  if (!session || session.role !== 'ADMIN') return { error: 'Unauthorized' };

  const driver = mockDrivers.find(d => d.id === driverId);
  if (driver) {
    db.users.delete(driver.userId);
    db.drivers.delete(driverId);
  }
  revalidatePath('/admin/drivers');
  return { success: true };
}

/**
 * Truck Management
 */
export async function createTruckAction(formData: FormData) {
  const session = await getSession();
  if (!session || session.role !== 'ADMIN') return { error: 'Unauthorized' };

  const plateNumber = formData.get('plateNumber') as string;
  const model = formData.get('model') as string;
  const capacity = parseInt(formData.get('capacity') as string);

  if (mockTrucks.find(t => t.plateNumber === plateNumber)) {
    return { error: 'Truck plate number already exists' };
  }

  db.trucks.create({
    id: 't-' + Math.random().toString(36).substr(2, 9),
    plateNumber,
    model,
    capacity,
    status: 'AVAILABLE',
    companyId: session.companyId
  });

  revalidatePath('/admin/fleet');
  return { success: true };
}

export async function updateTruckAction(truckId: string, formData: FormData) {
  const session = await getSession();
  if (!session || session.role !== 'ADMIN') return { error: 'Unauthorized' };

  const model = formData.get('model') as string;
  const capacity = parseInt(formData.get('capacity') as string);
  const status = formData.get('status') as any;

  db.trucks.update(truckId, { model, capacity, status });
  revalidatePath('/admin/fleet');
  return { success: true };
}

export async function deleteTruckAction(truckId: string) {
  const session = await getSession();
  if (!session || session.role !== 'ADMIN') return { error: 'Unauthorized' };

  db.trucks.delete(truckId);
  revalidatePath('/admin/fleet');
  return { success: true };
}

/**
 * Assignment Management
 */
export async function createAssignmentAction(formData: FormData) {
  const session = await getSession();
  if (!session || session.role !== 'ADMIN') return { error: 'Unauthorized' };

  const driverId = formData.get('driverId') as string;
  const truckId = formData.get('truckId') as string;
  const destination = formData.get('destination') as string;
  const expectedEndTime = formData.get('expectedEndTime') as string;

  // Check for active assignments
  const activeDriver = mockAssignments.find(a => a.driverId === driverId && a.active);
  if (activeDriver) return { error: 'Driver already has an active assignment' };

  const activeTruck = mockAssignments.find(a => a.truckId === truckId && a.active);
  if (activeTruck) return { error: 'Truck is already assigned to an active route' };

  db.assignments.create({
    id: 'a-' + Math.random().toString(36).substr(2, 9),
    driverId,
    truckId,
    destination,
    status: 'PENDING',
    active: true,
    startTime: new Date().toISOString(),
    expectedEndTime: new Date(expectedEndTime).toISOString(),
    companyId: session.companyId
  });

  // Update statuses
  db.drivers.update(driverId, { status: 'IN_TRANSIT' });
  db.trucks.update(truckId, { status: 'ACTIVE' });

  revalidatePath('/admin/assignments');
  return { success: true };
}

/**
 * Petrol Pump Management
 */
export async function createPetrolPumpAction(formData: FormData) {
  const session = await getSession();
  if (!session || session.role !== 'ADMIN') return { error: 'Unauthorized' };

  const name = formData.get('name') as string;
  const latitude = parseFloat(formData.get('latitude') as string);
  const longitude = parseFloat(formData.get('longitude') as string);

  db.petrolPumps.create({
    id: 'pp-' + Math.random().toString(36).substr(2, 9),
    name,
    latitude,
    longitude,
    companyId: session.companyId
  });

  revalidatePath('/admin/stations');
  return { success: true };
}

/**
 * Salary Management
 */
export async function createSalaryAction(formData: FormData) {
  const session = await getSession();
  if (!session || session.role !== 'ADMIN') return { error: 'Unauthorized' };

  const driverId = formData.get('driverId') as string;
  const baseSalary = parseFloat(formData.get('baseSalary') as string);
  const bonus = parseFloat(formData.get('bonus') as string);
  const month = formData.get('month') as string; // YYYY-MM

  if (mockSalaries.find(s => s.driverId === driverId && s.month === month)) {
    return { error: 'Salary record for this month already exists for this driver' };
  }

  db.salaries.create({
    id: 's-' + Math.random().toString(36).substr(2, 9),
    driverId,
    baseSalary,
    bonus,
    month,
    companyId: session.companyId
  });

  revalidatePath('/admin/salaries');
  return { success: true };
}