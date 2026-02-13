'use client';

import { useState, useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, Clock, CheckCircle } from 'lucide-react';
import { DayAvailability } from '@/lib/types';

interface MonthlyCalendarProps {
    selectedDate: string | null;
    onDateSelect: (date: string) => void;
    availableDates: string[]; // Array of YYYY-MM-DD dates
    blockedDates: string[];
}

export default function MonthlyCalendar({
    selectedDate,
    onDateSelect,
    availableDates,
    blockedDates,
}: MonthlyCalendarProps) {
    const [currentMonth, setCurrentMonth] = useState(new Date());
    const [hoveredDate, setHoveredDate] = useState<string | null>(null);
    const [hoveredElement, setHoveredElement] = useState<HTMLButtonElement | null>(null);
    const [dayAvailability, setDayAvailability] = useState<DayAvailability | null>(null);
    const [loadingTooltip, setLoadingTooltip] = useState(false);
    const calendarRef = useRef<HTMLDivElement>(null);

    // Load availability when hovering over a date
    useEffect(() => {
        if (hoveredDate && availableDates.includes(hoveredDate)) {
            setLoadingTooltip(true);
            loadDayAvailability(hoveredDate);
        } else {
            setDayAvailability(null);
        }
    }, [hoveredDate]);

    const loadDayAvailability = async (date: string) => {
        try {
            const response = await fetch(`/api/availability?date=${date}`);
            const data = await response.json();

            if (data.success && data.data) {
                setDayAvailability(data.data);
            }
        } catch (error) {
            console.error('Error loading day availability:', error);
        } finally {
            setLoadingTooltip(false);
        }
    };

    const getDaysInMonth = (date: Date) => {
        const year = date.getFullYear();
        const month = date.getMonth();
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        const daysInMonth = lastDay.getDate();
        const startingDayOfWeek = firstDay.getDay();

        return { daysInMonth, startingDayOfWeek, year, month };
    };

    const { daysInMonth, startingDayOfWeek, year, month } = getDaysInMonth(currentMonth);

    const previousMonth = () => {
        setCurrentMonth(new Date(year, month - 1, 1));
    };

    const nextMonth = () => {
        setCurrentMonth(new Date(year, month + 1, 1));
    };

    const formatDate = (day: number): string => {
        const monthStr = String(month + 1).padStart(2, '0');
        const dayStr = String(day).padStart(2, '0');
        return `${year}-${monthStr}-${dayStr}`;
    };

    const isDateAvailable = (day: number): boolean => {
        const dateStr = formatDate(day);
        const date = new Date(dateStr);
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        // Check if date is in the past
        if (date < today) return false;

        // Check if date is blocked
        if (blockedDates.includes(dateStr)) return false;

        // Check if date is in available dates
        return availableDates.includes(dateStr);
    };

    const isDateSelected = (day: number): boolean => {
        return selectedDate === formatDate(day);
    };

    const handleMouseEnter = (day: number, event: React.MouseEvent<HTMLButtonElement>) => {
        const dateStr = formatDate(day);
        if (isDateAvailable(day)) {
            setHoveredDate(dateStr);
            setHoveredElement(event.currentTarget);
        }
    };

    const handleMouseLeave = () => {
        setHoveredDate(null);
        setHoveredElement(null);
    };

    const monthNames = [
        'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
        'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
    ];

    const dayNames = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

    // Calculate tooltip position relative to calendar
    const getTooltipPosition = () => {
        if (!hoveredElement || !calendarRef.current) return { left: 0, top: 0 };

        const calendarRect = calendarRef.current.getBoundingClientRect();
        const elementRect = hoveredElement.getBoundingClientRect();

        return {
            left: elementRect.left - calendarRect.left + elementRect.width / 2,
            top: elementRect.top - calendarRect.top - 10,
        };
    };

    const tooltipPos = getTooltipPosition();

    // Generate calendar grid
    const calendarDays = [];

    // Add empty cells for days before the first day of the month
    for (let i = 0; i < startingDayOfWeek; i++) {
        calendarDays.push(<div key={`empty-${i}`} className="h-12 md:h-14" />);
    }

    // Add cells for each day of the month
    for (let day = 1; day <= daysInMonth; day++) {
        const available = isDateAvailable(day);
        const selected = isDateSelected(day);
        const dateStr = formatDate(day);
        const isHovered = hoveredDate === dateStr;

        calendarDays.push(
            <button
                key={day}
                onClick={() => available && onDateSelect(dateStr)}
                onMouseEnter={(e) => handleMouseEnter(day, e)}
                onMouseLeave={handleMouseLeave}
                disabled={!available}
                className={`h-12 md:h-14 rounded-lg flex items-center justify-center text-sm md:text-base font-medium transition-all relative ${selected
                    ? 'bg-gold-500 text-white scale-110 shadow-lg z-10'
                    : available
                        ? `bg-white/10 text-white hover:bg-white/20 hover:scale-105 border border-white/20 ${isHovered ? 'ring-2 ring-gold-400/50' : ''
                        }`
                        : 'bg-white/5 text-gray-600 cursor-not-allowed'
                    }`}
            >
                {day}
            </button>
        );
    }

    return (
        <div ref={calendarRef} className="glass-effect rounded-xl p-4 md:p-6 relative">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <button
                    onClick={previousMonth}
                    className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-all"
                >
                    <ChevronLeft className="w-5 h-5 text-white" />
                </button>

                <h3 className="text-lg md:text-xl font-bold text-white">
                    {monthNames[month]} {year}
                </h3>

                <button
                    onClick={nextMonth}
                    className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-all"
                >
                    <ChevronRight className="w-5 h-5 text-white" />
                </button>
            </div>

            {/* Day names */}
            <div className="grid grid-cols-7 gap-2 mb-2">
                {dayNames.map(day => (
                    <div
                        key={day}
                        className="text-center text-xs md:text-sm font-medium text-gray-400"
                    >
                        {day}
                    </div>
                ))}
            </div>

            {/* Calendar grid */}
            <div className="grid grid-cols-7 gap-2">
                {calendarDays}
            </div>

            {/* Legend */}
            <div className="mt-6 flex flex-wrap gap-4 text-xs md:text-sm">
                <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded bg-gold-500" />
                    <span className="text-gray-300">Selecionado</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded bg-white/10 border border-white/20" />
                    <span className="text-gray-300">Disponível</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded bg-white/5" />
                    <span className="text-gray-300">Indisponível</span>
                </div>
            </div>

            {/* Advanced Floating Tooltip */}
            {hoveredDate && hoveredElement && (
                <div
                    className="absolute z-50 pointer-events-none"
                    style={{
                        left: `${tooltipPos.left}px`,
                        top: `${tooltipPos.top}px`,
                        transform: 'translate(-50%, -100%)',
                    }}
                >
                    <div className="animate-fadeIn">
                        {/* Tooltip Card */}
                        <div className="bg-[#4B5563] rounded-xl shadow-2xl backdrop-blur-xl p-4 min-w-[280px] max-w-[320px]">
                            {/* Date Header */}
                            <div className="flex items-center gap-2 mb-3 pb-3 border-b border-white/20">
                                <Clock className="w-5 h-5 text-white" />
                                <div>
                                    <p className="text-white font-bold text-sm">
                                        {new Date(hoveredDate).toLocaleDateString('pt-BR', {
                                            weekday: 'long',
                                            day: 'numeric',
                                            month: 'long'
                                        })}
                                    </p>
                                </div>
                            </div>

                            {/* Time Slots */}
                            {loadingTooltip ? (
                                <div className="flex items-center justify-center py-4">
                                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                </div>
                            ) : dayAvailability ? (
                                <div className="space-y-2">
                                    <p className="text-white text-xs font-medium mb-2">
                                        Horários Disponíveis:
                                    </p>
                                    <div className="grid grid-cols-3 gap-2 max-h-[200px] overflow-y-auto custom-scrollbar">
                                        {dayAvailability.slots.filter(slot => slot.available).length > 0 ? (
                                            dayAvailability.slots
                                                .filter(slot => slot.available)
                                                .map((slot) => (
                                                    <div
                                                        key={slot.time}
                                                        className="bg-white/20 backdrop-blur-sm rounded-lg px-2 py-1.5 text-center border border-white/30 hover:bg-white/30 transition-all"
                                                    >
                                                        <span className="text-white text-xs font-semibold">
                                                            {slot.time}
                                                        </span>
                                                    </div>
                                                ))
                                        ) : (
                                            <div className="col-span-3 text-center py-2">
                                                <p className="text-white/70 text-xs">
                                                    Nenhum horário disponível
                                                </p>
                                            </div>
                                        )}
                                    </div>

                                    {/* Summary */}
                                    <div className="mt-3 pt-3 border-t border-white/20 flex items-center justify-between">
                                        <div className="flex items-center gap-1.5">
                                            <CheckCircle className="w-4 h-4 text-green-300" />
                                            <span className="text-white text-xs">
                                                {dayAvailability.slots.filter(s => s.available).length} disponíveis
                                            </span>
                                        </div>
                                        <span className="text-white/80 text-xs">
                                            {dayAvailability.slots.filter(s => !s.available).length} ocupados
                                        </span>
                                    </div>
                                </div>
                            ) : (
                                <div className="text-center py-2">
                                    <p className="text-white/70 text-xs">
                                        Carregando horários...
                                    </p>
                                </div>
                            )}

                            {/* Hint */}
                            <div className="mt-3 pt-3 border-t border-white/20">
                                <p className="text-white/70 text-[10px] text-center">
                                    Clique na data para selecionar
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Custom Scrollbar Styles */}
            <style jsx>{`
                .custom-scrollbar::-webkit-scrollbar {
                    width: 4px;
                }
                .custom-scrollbar::-webkit-scrollbar-track {
                    background: rgba(255, 255, 255, 0.1);
                    border-radius: 2px;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb {
                    background: rgba(255, 255, 255, 0.3);
                    border-radius: 2px;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb:hover {
                    background: rgba(255, 255, 255, 0.5);
                }
            `}</style>
        </div>
    );
}
