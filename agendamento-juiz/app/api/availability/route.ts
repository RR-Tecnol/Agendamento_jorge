/**
 * Availability API Route
 * GET /api/availability - Get available dates and time slots
 */

import { NextRequest, NextResponse } from 'next/server';
import { appointmentsDb, configDb } from '@/lib/db';
import { DayAvailability, TimeSlot, ApiResponse } from '@/lib/types';

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const month = searchParams.get('month'); // YYYY-MM format
        const date = searchParams.get('date'); // YYYY-MM-DD format

        const config = configDb.get();

        if (date) {
            // Get availability for a specific date
            const dayAvailability = calculateDayAvailability(date, config);
            return NextResponse.json<ApiResponse<DayAvailability>>({
                success: true,
                data: dayAvailability,
            });
        }

        if (month) {
            // Get availability for entire month
            const [year, monthNum] = month.split('-').map(Number);
            const daysInMonth = new Date(year, monthNum, 0).getDate();

            const monthAvailability: DayAvailability[] = [];

            for (let day = 1; day <= daysInMonth; day++) {
                const dateStr = `${year}-${String(monthNum).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                const dayAvailability = calculateDayAvailability(dateStr, config);
                monthAvailability.push(dayAvailability);
            }

            return NextResponse.json<ApiResponse<DayAvailability[]>>({
                success: true,
                data: monthAvailability,
            });
        }

        return NextResponse.json<ApiResponse>({
            success: false,
            error: 'Please provide either month or date parameter',
        }, { status: 400 });

    } catch (error) {
        console.error('Error fetching availability:', error);
        return NextResponse.json<ApiResponse>({
            success: false,
            error: 'Internal server error',
        }, { status: 500 });
    }
}

function calculateDayAvailability(dateStr: string, config: any): DayAvailability {
    const date = new Date(dateStr);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Check if date is in the past
    if (date < today) {
        return {
            date: dateStr,
            available: false,
            slots: [],
            appointmentCount: 0,
        };
    }

    // Check if date is blocked
    const isBlocked = config.blockedDates.some((bd: any) => bd.date === dateStr);
    if (isBlocked) {
        return {
            date: dateStr,
            available: false,
            slots: [],
            appointmentCount: 0,
        };
    }

    // Check if day of week is enabled
    const dayOfWeek = date.getDay();
    const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    const dayName = dayNames[dayOfWeek];

    if (!config.enabledDays.includes(dayName)) {
        return {
            date: dateStr,
            available: false,
            slots: [],
            appointmentCount: 0,
        };
    }

    // Generate time slots
    const slots: TimeSlot[] = [];
    const [startHour, startMinute] = config.workingHours.start.split(':').map(Number);
    const [endHour, endMinute] = config.workingHours.end.split(':').map(Number);

    const startTime = startHour * 60 + startMinute;
    const endTime = endHour * 60 + endMinute;

    // Get existing appointments for this date
    const appointments = appointmentsDb.getByDate(dateStr);
    const bookedTimes = new Set(appointments.map(apt => apt.time));

    for (let time = startTime; time < endTime; time += config.slotDuration) {
        const hours = Math.floor(time / 60);
        const minutes = time % 60;
        const timeStr = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;

        const isBooked = bookedTimes.has(timeStr);

        slots.push({
            time: timeStr,
            available: !isBooked,
            appointmentId: isBooked ? appointments.find(apt => apt.time === timeStr)?.id : undefined,
        });
    }

    const availableSlots = slots.filter(slot => slot.available);

    return {
        date: dateStr,
        available: availableSlots.length > 0,
        slots,
        appointmentCount: appointments.length,
    };
}
