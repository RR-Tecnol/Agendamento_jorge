/**
 * TypeScript types and interfaces for the scheduling system
 */

// Meeting modality types
export type MeetingModality = 'presencial' | 'video';

// Email status types
export type EmailStatus = 'pending' | 'sent' | 'failed';

// Appointment status types
export type AppointmentStatus = 'confirmed' | 'pending' | 'cancelled';

// Appointment interface
export interface Appointment {
    id: string;
    name: string;
    email: string;
    phone: string;
    date: string; // YYYY-MM-DD
    time: string; // HH:MM
    modality: MeetingModality;
    status: AppointmentStatus;
    googleEventId?: string;
    meetLink?: string; // Only for video meetings
    emailStatus: EmailStatus;
    emailSentAt?: string;
    createdAt: string;
    updatedAt: string;
}

// Availability configuration
export interface AvailabilityConfig {
    workingHours: {
        start: string; // HH:MM
        end: string; // HH:MM
    };
    slotDuration: number; // minutes
    enabledDays: string[]; // ['monday', 'tuesday', ...]
    blockedDates: BlockedDate[];
    presencialEnabled: boolean;
    presencialAddress: string;
    maxAppointmentsPerDay?: number;
}

// Blocked date interface
export interface BlockedDate {
    date: string; // YYYY-MM-DD
    reason?: string;
}

// Time slot interface
export interface TimeSlot {
    time: string; // HH:MM
    available: boolean;
    appointmentId?: string;
}

// Day availability interface
export interface DayAvailability {
    date: string; // YYYY-MM-DD
    available: boolean;
    slots: TimeSlot[];
    appointmentCount: number;
}

// Google Calendar event data
export interface GoogleCalendarEvent {
    id: string;
    summary: string;
    description: string;
    start: {
        dateTime: string;
        timeZone: string;
    };
    end: {
        dateTime: string;
        timeZone: string;
    };
    attendees: Array<{
        email: string;
        displayName?: string;
    }>;
    conferenceData?: {
        createRequest?: {
            requestId: string;
            conferenceSolutionKey: {
                type: string;
            };
        };
    };
}

// Email template data
export interface EmailTemplateData {
    name: string;
    date: string;
    time: string;
    modality: MeetingModality;
    meetLink?: string;
    address?: string;
    appointmentId: string;
}

// API response types
export interface ApiResponse<T = any> {
    success: boolean;
    data?: T;
    error?: string;
    message?: string;
}

// Create appointment request
export interface CreateAppointmentRequest {
    name: string;
    email: string;
    phone: string;
    date: string;
    time: string;
    modality: MeetingModality;
}

// Update appointment request
export interface UpdateAppointmentRequest {
    status?: AppointmentStatus;
    emailStatus?: EmailStatus;
}
