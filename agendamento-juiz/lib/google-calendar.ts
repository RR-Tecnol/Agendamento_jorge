/**
 * Google Calendar API integration
 * Handles event creation with/without Google Meet links
 */

import { GoogleCalendarEvent, Appointment } from './types';

// This is a simplified implementation
// For full OAuth flow, you'll need to set up Google Cloud Console credentials

export interface GoogleCalendarConfig {
    clientId?: string;
    clientSecret?: string;
    apiKey?: string;
    calendarId?: string;
    accessToken?: string;
    refreshToken?: string;
}

class GoogleCalendarService {
    private config: GoogleCalendarConfig = {};

    setConfig(config: GoogleCalendarConfig) {
        this.config = { ...this.config, ...config };
    }

    getConfig(): GoogleCalendarConfig {
        return this.config;
    }

    isConfigured(): boolean {
        return !!(this.config.accessToken && this.config.calendarId);
    }

    /**
     * Create a calendar event for video meeting (with Google Meet)
     */
    async createVideoMeetingEvent(appointment: Appointment): Promise<{ eventId: string; meetLink: string }> {
        if (!this.isConfigured()) {
            // Mock implementation for development
            console.log('📅 [MOCK] Creating Google Calendar event with Meet link');
            console.log('Appointment:', appointment);

            const mockEventId = `mock-event-${Date.now()}`;
            const mockMeetLink = `https://meet.google.com/mock-${Math.random().toString(36).substring(7)}`;

            console.log('Event ID:', mockEventId);
            console.log('Meet Link:', mockMeetLink);

            return {
                eventId: mockEventId,
                meetLink: mockMeetLink,
            };
        }

        // TODO: Implement real Google Calendar API call
        // const event = {
        //     summary: `Reunião com ${appointment.name}`,
        //     description: `Agendamento via sistema\nCPF: ${appointment.cpf}\nTelefone: ${appointment.phone}`,
        //     start: {
        //         dateTime: `${appointment.date}T${appointment.time}:00`,
        //         timeZone: 'America/Sao_Paulo',
        //     },
        //     end: {
        //         dateTime: calculateEndTime(appointment.date, appointment.time, 60),
        //         timeZone: 'America/Sao_Paulo',
        //     },
        //     attendees: [
        //         { email: appointment.email, displayName: appointment.name },
        //     ],
        //     conferenceData: {
        //         createRequest: {
        //             requestId: `meet-${appointment.id}`,
        //             conferenceSolutionKey: { type: 'hangoutsMeet' },
        //         },
        //     },
        // };
        //
        // const response = await fetch(
        //     `https://www.googleapis.com/calendar/v3/calendars/${this.config.calendarId}/events?conferenceDataVersion=1`,
        //     {
        //         method: 'POST',
        //         headers: {
        //             'Authorization': `Bearer ${this.config.accessToken}`,
        //             'Content-Type': 'application/json',
        //         },
        //         body: JSON.stringify(event),
        //     }
        // );
        //
        // const data = await response.json();
        // return {
        //     eventId: data.id,
        //     meetLink: data.conferenceData.entryPoints[0].uri,
        // };

        throw new Error('Google Calendar API not configured');
    }

    /**
     * Create a calendar event for presencial meeting (without Google Meet)
     */
    async createPresencialMeetingEvent(appointment: Appointment, address: string): Promise<{ eventId: string }> {
        if (!this.isConfigured()) {
            // Mock implementation for development
            console.log('📅 [MOCK] Creating Google Calendar event for presencial meeting');
            console.log('Appointment:', appointment);
            console.log('Address:', address);

            const mockEventId = `mock-event-${Date.now()}`;
            console.log('Event ID:', mockEventId);

            return { eventId: mockEventId };
        }

        // TODO: Implement real Google Calendar API call
        // const event = {
        //     summary: `Reunião Presencial com ${appointment.name}`,
        //     description: `Agendamento via sistema\nCPF: ${appointment.cpf}\nTelefone: ${appointment.phone}\n\nLocal: ${address}`,
        //     location: address,
        //     start: {
        //         dateTime: `${appointment.date}T${appointment.time}:00`,
        //         timeZone: 'America/Sao_Paulo',
        //     },
        //     end: {
        //         dateTime: calculateEndTime(appointment.date, appointment.time, 60),
        //         timeZone: 'America/Sao_Paulo',
        //     },
        //     attendees: [
        //         { email: appointment.email, displayName: appointment.name },
        //     ],
        // };
        //
        // const response = await fetch(
        //     `https://www.googleapis.com/calendar/v3/calendars/${this.config.calendarId}/events`,
        //     {
        //         method: 'POST',
        //         headers: {
        //             'Authorization': `Bearer ${this.config.accessToken}`,
        //             'Content-Type': 'application/json',
        //         },
        //         body: JSON.stringify(event),
        //     }
        // );
        //
        // const data = await response.json();
        // return { eventId: data.id };

        throw new Error('Google Calendar API not configured');
    }

    /**
     * Delete a calendar event
     */
    async deleteEvent(eventId: string): Promise<void> {
        if (!this.isConfigured()) {
            console.log('📅 [MOCK] Deleting Google Calendar event:', eventId);
            return;
        }

        // TODO: Implement real Google Calendar API call
        // await fetch(
        //     `https://www.googleapis.com/calendar/v3/calendars/${this.config.calendarId}/events/${eventId}`,
        //     {
        //         method: 'DELETE',
        //         headers: {
        //             'Authorization': `Bearer ${this.config.accessToken}`,
        //         },
        //     }
        // );
    }

    /**
     * Update a calendar event
     */
    async updateEvent(eventId: string, updates: Partial<GoogleCalendarEvent>): Promise<void> {
        if (!this.isConfigured()) {
            console.log('📅 [MOCK] Updating Google Calendar event:', eventId, updates);
            return;
        }

        // TODO: Implement real Google Calendar API call
    }
}

export const googleCalendarService = new GoogleCalendarService();

/**
 * Helper function to calculate end time
 */
function calculateEndTime(date: string, time: string, durationMinutes: number): string {
    const [hours, minutes] = time.split(':').map(Number);
    const startDate = new Date(`${date}T${time}:00`);
    const endDate = new Date(startDate.getTime() + durationMinutes * 60000);

    return endDate.toISOString();
}
