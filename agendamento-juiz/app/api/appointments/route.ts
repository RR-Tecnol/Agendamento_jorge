/**
 * Appointments API Route
 * POST /api/appointments - Create new appointment
 * GET /api/appointments - List all appointments
 */

import { NextRequest, NextResponse } from 'next/server';
import { appointmentsDb, configDb } from '@/lib/db';
import { googleCalendarService } from '@/lib/google-calendar';
import { emailService, getEmailStatusFromResult } from '@/lib/email-service';
import { Appointment, CreateAppointmentRequest, ApiResponse } from '@/lib/types';

export async function POST(request: NextRequest) {
    try {
        const body: CreateAppointmentRequest = await request.json();

        // Validate required fields
        if (!body.name || !body.email || !body.phone || !body.date || !body.time || !body.modality) {
            return NextResponse.json<ApiResponse>({
                success: false,
                error: 'Missing required fields',
            }, { status: 400 });
        }

        // Check if time slot is available
        const existingAppointments = appointmentsDb.getByDate(body.date);
        const timeSlotTaken = existingAppointments.some(apt => apt.time === body.time);

        if (timeSlotTaken) {
            return NextResponse.json<ApiResponse>({
                success: false,
                error: 'Time slot already booked',
            }, { status: 409 });
        }

        // Create appointment object
        const appointment: Appointment = {
            id: `apt-${Date.now()}-${Math.random().toString(36).substring(7)}`,
            name: body.name,
            email: body.email,
            phone: body.phone,
            date: body.date,
            time: body.time,
            modality: body.modality,
            status: 'confirmed',
            emailStatus: 'pending',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        };

        // Create Google Calendar event
        try {
            const config = configDb.get();

            if (body.modality === 'video') {
                const { eventId, meetLink } = await googleCalendarService.createVideoMeetingEvent(appointment);
                appointment.googleEventId = eventId;
                appointment.meetLink = meetLink;
            } else {
                const { eventId } = await googleCalendarService.createPresencialMeetingEvent(
                    appointment,
                    config.presencialAddress
                );
                appointment.googleEventId = eventId;
            }
        } catch (error) {
            console.error('Error creating Google Calendar event:', error);
            // Continue anyway - calendar sync is not critical
        }

        // Save appointment to database
        const savedAppointment = appointmentsDb.create(appointment);

        // Send confirmation email
        try {
            const config = configDb.get();
            const emailResult = await emailService.sendAppointmentEmail({
                name: appointment.name,
                date: appointment.date,
                time: appointment.time,
                modality: appointment.modality,
                meetLink: appointment.meetLink,
                address: config.presencialAddress,
                appointmentId: appointment.id,
            });

            // Update email status
            appointmentsDb.update(appointment.id, {
                emailStatus: getEmailStatusFromResult(emailResult),
                emailSentAt: emailResult.success ? new Date().toISOString() : undefined,
            });
        } catch (error) {
            console.error('Error sending email:', error);
            appointmentsDb.update(appointment.id, {
                emailStatus: 'failed',
            });
        }

        return NextResponse.json<ApiResponse<Appointment>>({
            success: true,
            data: savedAppointment,
            message: 'Appointment created successfully',
        });

    } catch (error) {
        console.error('Error creating appointment:', error);
        return NextResponse.json<ApiResponse>({
            success: false,
            error: 'Internal server error',
        }, { status: 500 });
    }
}

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const date = searchParams.get('date');
        const status = searchParams.get('status');

        let appointments = appointmentsDb.getAll();

        // Filter by date if provided
        if (date) {
            appointments = appointments.filter(apt => apt.date === date);
        }

        // Filter by status if provided
        if (status) {
            appointments = appointments.filter(apt => apt.status === status);
        }

        // Sort by date and time (most recent first)
        appointments.sort((a, b) => {
            const dateCompare = b.date.localeCompare(a.date);
            if (dateCompare !== 0) return dateCompare;
            return b.time.localeCompare(a.time);
        });

        return NextResponse.json<ApiResponse<Appointment[]>>({
            success: true,
            data: appointments,
        });

    } catch (error) {
        console.error('Error fetching appointments:', error);
        return NextResponse.json<ApiResponse>({
            success: false,
            error: 'Internal server error',
        }, { status: 500 });
    }
}
