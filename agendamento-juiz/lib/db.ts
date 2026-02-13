/**
 * Simple JSON-based database for development
 * For production, migrate to PostgreSQL, MongoDB, or similar
 */

import fs from 'fs';
import path from 'path';
import { Appointment, AvailabilityConfig, BlockedDate } from './types';

const DATA_DIR = path.join(process.cwd(), 'data');
const APPOINTMENTS_FILE = path.join(DATA_DIR, 'appointments.json');
const CONFIG_FILE = path.join(DATA_DIR, 'config.json');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Initialize files if they don't exist
if (!fs.existsSync(APPOINTMENTS_FILE)) {
    fs.writeFileSync(APPOINTMENTS_FILE, JSON.stringify([], null, 2));
}

if (!fs.existsSync(CONFIG_FILE)) {
    const defaultConfig: AvailabilityConfig = {
        workingHours: {
            start: '08:00',
            end: '18:00',
        },
        slotDuration: 60,
        enabledDays: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'],
        blockedDates: [],
        presencialEnabled: true,
        presencialAddress: 'Rua Exemplo, 123 - Centro, São Paulo - SP',
        maxAppointmentsPerDay: 10,
    };
    fs.writeFileSync(CONFIG_FILE, JSON.stringify(defaultConfig, null, 2));
}

// Appointments CRUD
export const appointmentsDb = {
    getAll: (): Appointment[] => {
        const data = fs.readFileSync(APPOINTMENTS_FILE, 'utf-8');
        return JSON.parse(data);
    },

    getById: (id: string): Appointment | null => {
        const appointments = appointmentsDb.getAll();
        return appointments.find(apt => apt.id === id) || null;
    },

    getByDate: (date: string): Appointment[] => {
        const appointments = appointmentsDb.getAll();
        return appointments.filter(apt => apt.date === date && apt.status !== 'cancelled');
    },

    create: (appointment: Appointment): Appointment => {
        const appointments = appointmentsDb.getAll();
        appointments.push(appointment);
        fs.writeFileSync(APPOINTMENTS_FILE, JSON.stringify(appointments, null, 2));
        return appointment;
    },

    update: (id: string, updates: Partial<Appointment>): Appointment | null => {
        const appointments = appointmentsDb.getAll();
        const index = appointments.findIndex(apt => apt.id === id);

        if (index === -1) return null;

        appointments[index] = {
            ...appointments[index],
            ...updates,
            updatedAt: new Date().toISOString(),
        };

        fs.writeFileSync(APPOINTMENTS_FILE, JSON.stringify(appointments, null, 2));
        return appointments[index];
    },

    delete: (id: string): boolean => {
        const appointments = appointmentsDb.getAll();
        const filtered = appointments.filter(apt => apt.id !== id);

        if (filtered.length === appointments.length) return false;

        fs.writeFileSync(APPOINTMENTS_FILE, JSON.stringify(filtered, null, 2));
        return true;
    },
};

// Configuration management
export const configDb = {
    get: (): AvailabilityConfig => {
        const data = fs.readFileSync(CONFIG_FILE, 'utf-8');
        return JSON.parse(data);
    },

    update: (updates: Partial<AvailabilityConfig>): AvailabilityConfig => {
        const config = configDb.get();
        const updated = { ...config, ...updates };
        fs.writeFileSync(CONFIG_FILE, JSON.stringify(updated, null, 2));
        return updated;
    },

    addBlockedDate: (blockedDate: BlockedDate): AvailabilityConfig => {
        const config = configDb.get();

        // Remove if already exists
        config.blockedDates = config.blockedDates.filter(bd => bd.date !== blockedDate.date);

        // Add new blocked date
        config.blockedDates.push(blockedDate);

        fs.writeFileSync(CONFIG_FILE, JSON.stringify(config, null, 2));
        return config;
    },

    removeBlockedDate: (date: string): AvailabilityConfig => {
        const config = configDb.get();
        config.blockedDates = config.blockedDates.filter(bd => bd.date !== date);
        fs.writeFileSync(CONFIG_FILE, JSON.stringify(config, null, 2));
        return config;
    },
};
