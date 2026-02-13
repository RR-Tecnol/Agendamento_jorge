'use client';

import { useState, useEffect } from 'react';
import { Calendar, User, CheckCircle2, ArrowRight, ArrowLeft, Sparkles, Loader2, Mail, Phone, Clock } from 'lucide-react';
import MonthlyCalendar from './MonthlyCalendar';
import MeetingModalitySelector from './MeetingModalitySelector';
import { MeetingModality, DayAvailability, CreateAppointmentRequest, ApiResponse, Appointment } from '@/lib/types';

interface FormData {
    date: string;
    time: string;
    modality: MeetingModality | null;
    name: string;
    email: string;
    phone: string;
}

export default function SchedulingForm() {
    const [currentStep, setCurrentStep] = useState(1);
    const [showSuccess, setShowSuccess] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const [formData, setFormData] = useState<FormData>({
        date: '',
        time: '',
        modality: null,
        name: '',
        email: '',
        phone: '',
    });

    // Availability data
    const [monthAvailability, setMonthAvailability] = useState<DayAvailability[]>([]);
    const [dayAvailability, setDayAvailability] = useState<DayAvailability | null>(null);
    const [presencialEnabled, setPresencialEnabled] = useState(true);
    const [presencialAddress, setPresencialAddress] = useState('');

    // Load availability for current month
    useEffect(() => {
        loadMonthAvailability();
        loadConfig();
    }, []);

    // Load day availability when date is selected
    useEffect(() => {
        if (formData.date) {
            loadDayAvailability(formData.date);
        }
    }, [formData.date]);

    const loadMonthAvailability = async () => {
        try {
            const now = new Date();
            const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
            const response = await fetch(`/api/availability?month=${month}`);
            const data: ApiResponse<DayAvailability[]> = await response.json();

            if (data.success && data.data) {
                setMonthAvailability(data.data);
            }
        } catch (error) {
            console.error('Error loading month availability:', error);
        }
    };

    const loadDayAvailability = async (date: string) => {
        try {
            const response = await fetch(`/api/availability?date=${date}`);
            const data: ApiResponse<DayAvailability> = await response.json();

            if (data.success && data.data) {
                setDayAvailability(data.data);
            }
        } catch (error) {
            console.error('Error loading day availability:', error);
        }
    };

    const loadConfig = async () => {
        // In production, load from API
        // For now, using default values
        setPresencialEnabled(true);
        setPresencialAddress('Rua Exemplo, 123 - Centro, São Paulo - SP');
    };

    const handleDateSelect = (date: string) => {
        setFormData({ ...formData, date, time: '' });
    };

    const handleTimeSelect = (time: string) => {
        setFormData({ ...formData, time });
    };

    const handleModalitySelect = (modality: MeetingModality) => {
        setFormData({ ...formData, modality });
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
    };

    const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        let value = e.target.value.replace(/\D/g, '');
        if (value.length <= 11) {
            value = value.replace(/^(\d{2})(\d)/g, '($1) $2');
            value = value.replace(/(\d)(\d{4})$/, '$1-$2');
        }
        setFormData({ ...formData, phone: value });
    };



    const canProceedStep1 = formData.date && formData.time && formData.modality;
    const canProceedStep2 = formData.name && formData.email && formData.phone.length >= 14;

    const nextStep = () => {
        if (currentStep === 1 && !canProceedStep1) return;
        if (currentStep === 2 && !canProceedStep2) return;
        setCurrentStep(currentStep + 1);
    };

    const prevStep = () => setCurrentStep(currentStep - 1);

    const handleSubmit = async () => {
        if (!formData.modality) return;

        setLoading(true);
        setError('');

        try {
            const requestData: CreateAppointmentRequest = {
                name: formData.name,
                email: formData.email,
                phone: formData.phone,
                date: formData.date,
                time: formData.time,
                modality: formData.modality,
            };

            const response = await fetch('/api/appointments', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(requestData),
            });

            const data: ApiResponse<Appointment> = await response.json();

            if (data.success) {
                setShowSuccess(true);
                createConfetti();
            } else {
                setError(data.error || 'Erro ao criar agendamento');
            }
        } catch (error) {
            console.error('Error submitting appointment:', error);
            setError('Erro ao conectar com o servidor');
        } finally {
            setLoading(false);
        }
    };

    const createConfetti = () => {
        // Simple confetti effect
        console.log('🎉 Confetti!');
    };

    const resetForm = () => {
        setShowSuccess(false);
        setCurrentStep(1);
        setFormData({
            date: '',
            time: '',
            modality: null,
            name: '',
            email: '',
            phone: '',
        });
        setError('');
    };

    // Get available dates for calendar
    const availableDates = monthAvailability
        .filter(day => day.available)
        .map(day => day.date);

    const blockedDates = monthAvailability
        .filter(day => !day.available)
        .map(day => day.date);

    // Tela de Sucesso
    if (showSuccess) {
        return (
            <div className="w-full text-center space-y-6 animate-fadeIn">
                <div className="relative">
                    {/* Círculo de sucesso animado */}
                    <div className="w-24 h-24 mx-auto mb-6 relative" style={{ animation: 'success-scale 0.6s ease-out' }}>
                        <div className="absolute inset-0 bg-gradient-to-br from-gold-400 to-gold-600 rounded-full animate-pulse"></div>
                        <div className="absolute inset-2 bg-justice-navy rounded-full flex items-center justify-center">
                            <CheckCircle2 className="w-12 h-12 text-gold-400" strokeWidth={3} />
                        </div>
                        <Sparkles className="absolute -top-2 -right-2 w-8 h-8 text-gold-400 animate-pulse" />
                        <Sparkles className="absolute -bottom-2 -left-2 w-6 h-6 text-gold-300 animate-pulse" style={{ animationDelay: '0.3s' }} />
                    </div>
                </div>

                <div className="space-y-3">
                    <h3 className="text-2xl md:text-3xl font-bold text-white font-serif">
                        ✨ Agendamento Confirmado!
                    </h3>
                    <p className="text-gold-300 text-sm md:text-base">
                        Sua reunião foi agendada com sucesso
                    </p>
                </div>

                {/* Resumo do Agendamento */}
                <div className="glass-effect rounded-xl p-5 md:p-6 border-2 border-gold-400/30 space-y-4 max-w-md mx-auto">
                    <div className="flex items-start gap-3 text-left">
                        <Calendar className="w-5 h-5 text-gold-400 mt-0.5 flex-shrink-0" />
                        <div className="flex-1">
                            <p className="text-xs text-gray-400 mb-1">Data e Horário</p>
                            <p className="text-white font-semibold text-sm">
                                {new Date(formData.date + 'T00:00:00').toLocaleDateString('pt-BR', {
                                    weekday: 'long',
                                    year: 'numeric',
                                    month: 'long',
                                    day: 'numeric'
                                })}
                            </p>
                            <p className="text-gold-300 text-sm">{formData.time} - 60 minutos</p>
                        </div>
                    </div>

                    <div className="border-t border-white/10 pt-4">
                        <div className="flex items-start gap-3 text-left">
                            <User className="w-5 h-5 text-gold-400 mt-0.5 flex-shrink-0" />
                            <div className="flex-1">
                                <p className="text-xs text-gray-400 mb-1">Participante</p>
                                <p className="text-white font-semibold text-sm">{formData.name}</p>
                                <p className="text-gray-300 text-xs">{formData.email}</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Informações adicionais */}
                <div className="bg-gold-500/10 border border-gold-400/30 rounded-lg p-4 max-w-md mx-auto">
                    <div className="flex items-start gap-3">
                        <Mail className="w-5 h-5 text-gold-400 mt-0.5 flex-shrink-0" />
                        <div className="text-left flex-1">
                            <p className="text-white font-semibold text-sm mb-1">
                                📧 Confirmação Enviada
                            </p>
                            <p className="text-gray-300 text-xs">
                                Enviamos um email com os detalhes da reunião e o link do Google Meet para <strong className="text-gold-300">{formData.email}</strong>
                            </p>
                        </div>
                    </div>
                </div>

                {/* Botão para novo agendamento */}
                <button
                    onClick={resetForm}
                    className="mt-6 px-8 py-3 rounded-lg font-semibold text-sm bg-white/10 text-white hover:bg-white/20 transition-all duration-300 hover:scale-105"
                >
                    Fazer Novo Agendamento
                </button>
            </div>
        );
    }

    return (
        <div className="w-full space-y-6">
            {/* Progress Steps */}
            <div className="mb-6">
                <div className="flex items-center justify-center max-w-2xl mx-auto gap-2">
                    {[
                        { num: 1, label: 'Data e Modalidade', icon: Calendar },
                        { num: 2, label: 'Seus Dados', icon: User },
                        { num: 3, label: 'Confirmação', icon: CheckCircle2 },
                    ].map((step, index) => {
                        const Icon = step.icon;
                        const isActive = currentStep === step.num;
                        const isCompleted = currentStep > step.num;

                        return (
                            <div key={step.num} className="flex items-center">
                                <div className="flex flex-col items-center">
                                    <div
                                        className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all ${isActive
                                            ? 'bg-gold-500 border-gold-400 scale-110'
                                            : isCompleted
                                                ? 'bg-gold-600 border-gold-500'
                                                : 'bg-white/10 border-white/30'
                                            }`}
                                    >
                                        <Icon className={`w-5 h-5 ${isActive || isCompleted ? 'text-white' : 'text-gray-400'}`} />
                                    </div>
                                    <span className={`mt-1.5 text-xs font-medium ${isActive ? 'text-gold-300' : 'text-gray-400'}`}>
                                        {step.label}
                                    </span>
                                </div>
                                {index < 2 && (
                                    <div className={`h-0.5 w-16 md:w-24 mx-2 transition-all ${isCompleted ? 'bg-gold-500' : 'bg-white/20'}`} />
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Form Card */}
            <div className="glass-effect rounded-xl p-6 shadow-2xl">
                {/* Step 1: Data, Hora e Modalidade */}
                {currentStep === 1 && (
                    <div className="space-y-6 animate-fadeIn">
                        <div className="text-center mb-6">
                            <Calendar className="w-14 h-14 text-gold-400 mx-auto mb-3" />
                            <h3 className="text-2xl font-serif font-bold text-white mb-2">
                                Escolha Data, Horário e Modalidade
                            </h3>
                            <p className="text-gray-300 text-sm">
                                Selecione quando e como deseja realizar a reunião
                            </p>
                        </div>

                        {/* Monthly Calendar */}
                        <MonthlyCalendar
                            selectedDate={formData.date}
                            onDateSelect={handleDateSelect}
                            availableDates={availableDates}
                            blockedDates={blockedDates}
                        />

                        {/* Time Slots */}
                        {formData.date && dayAvailability && (
                            <div className="space-y-3 animate-fadeIn">
                                <label className="block text-white font-semibold">
                                    ⏰ Horários Disponíveis
                                </label>
                                <div className="grid grid-cols-3 md:grid-cols-4 gap-2">
                                    {dayAvailability.slots.map((slot) => (
                                        <button
                                            key={slot.time}
                                            onClick={() => slot.available && handleTimeSelect(slot.time)}
                                            disabled={!slot.available}
                                            className={`py-3 px-4 rounded-lg font-semibold text-sm transition-all ${formData.time === slot.time
                                                ? 'bg-gold-500 text-white scale-105'
                                                : slot.available
                                                    ? 'bg-white/10 text-white hover:bg-white/20 border border-white/20'
                                                    : 'bg-white/5 text-gray-600 cursor-not-allowed'
                                                }`}
                                        >
                                            {slot.time}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Meeting Modality Selector */}
                        {formData.time && (
                            <div className="animate-fadeIn">
                                <MeetingModalitySelector
                                    selected={formData.modality}
                                    onSelect={handleModalitySelect}
                                    presencialEnabled={presencialEnabled}
                                    presencialAddress={presencialAddress}
                                />
                            </div>
                        )}

                        {/* Next Button */}
                        <button
                            onClick={nextStep}
                            disabled={!canProceedStep1}
                            className={`w-full py-4 rounded-lg font-bold text-lg flex items-center justify-center gap-2 transition-all ${canProceedStep1
                                ? 'bg-gradient-to-r from-gold-500 to-gold-600 text-white hover:scale-105 shadow-lg'
                                : 'bg-white/10 text-gray-500 cursor-not-allowed'
                                }`}
                        >
                            Continuar
                            <ArrowRight className="w-5 h-5" />
                        </button>
                    </div>
                )}

                {/* Step 2: Dados Pessoais */}
                {currentStep === 2 && (
                    <div className="space-y-6 animate-fadeIn">
                        <div className="text-center">
                            <User className="w-12 h-12 md:w-14 md:h-14 text-gold-400 mx-auto mb-3" />
                            <h3 className="text-xl md:text-2xl font-serif font-bold text-white mb-2">
                                Seus Dados
                            </h3>
                            <p className="text-gray-300 text-xs md:text-sm">
                                Preencha suas informações para confirmação
                            </p>
                        </div>

                        <div className="space-y-4">
                            {/* Nome */}
                            <div>
                                <label className="block text-white font-semibold mb-2 text-sm">
                                    <User className="w-3 h-3 inline mr-1" />
                                    Nome Completo *
                                </label>
                                <input
                                    type="text"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleInputChange}
                                    placeholder="Seu nome completo"
                                    className="w-full px-4 py-3 rounded-lg bg-white/10 border-2 border-white/20 text-white text-sm placeholder-gray-400 focus:border-gold-400 focus:outline-none transition-all"
                                />
                            </div>

                            {/* Email */}
                            <div>
                                <label className="block text-white font-semibold mb-2 text-sm">
                                    <Mail className="w-3 h-3 inline mr-1" />
                                    Email *
                                </label>
                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleInputChange}
                                    placeholder="seu@email.com"
                                    className="w-full px-4 py-3 rounded-lg bg-white/10 border-2 border-white/20 text-white text-sm placeholder-gray-400 focus:border-gold-400 focus:outline-none transition-all"
                                />
                            </div>

                            {/* Telefone */}
                            <div>
                                <label className="block text-white font-semibold mb-2 text-sm">
                                    <Phone className="w-3 h-3 inline mr-1" />
                                    Telefone/WhatsApp *
                                </label>
                                <input
                                    type="tel"
                                    name="phone"
                                    value={formData.phone}
                                    onChange={handlePhoneChange}
                                    placeholder="(11) 99999-9999"
                                    maxLength={15}
                                    className="w-full px-4 py-3 rounded-lg bg-white/10 border-2 border-white/20 text-white text-sm placeholder-gray-400 focus:border-gold-400 focus:outline-none transition-all"
                                />
                            </div>
                        </div>

                        <div className="flex gap-3">
                            <button
                                onClick={prevStep}
                                className="flex-1 py-3 rounded-lg font-bold text-sm bg-white/10 text-white hover:bg-white/20 transition-all flex items-center justify-center gap-2"
                            >
                                <ArrowLeft className="w-4 h-4" />
                                Voltar
                            </button>
                            <button
                                onClick={nextStep}
                                disabled={!canProceedStep2}
                                className={`
                flex-1 py-3 rounded-lg font-bold text-sm transition-all flex items-center justify-center gap-2
                ${canProceedStep2
                                        ? 'gold-gradient text-white hover:shadow-xl hover:scale-105'
                                        : 'bg-gray-600 text-gray-400 cursor-not-allowed'
                                    }
              `}
                            >
                                Revisar
                                <ArrowRight className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                )}

                {/* Step 3: Confirmation */}
                {currentStep === 3 && (
                    <div className="space-y-4 animate-fadeIn">
                        <div className="text-center mb-4">
                            <Sparkles className="w-12 h-12 text-gold-400 mx-auto mb-2" />
                            <h3 className="text-xl font-serif font-bold text-white mb-1">
                                Confirme seus Dados
                            </h3>
                            <p className="text-gray-300 text-xs">
                                Revise as informações antes de finalizar
                            </p>
                        </div>

                        <div className="bg-white/5 rounded-xl p-4 space-y-3">
                            <div className="grid grid-cols-2 gap-3 text-sm">
                                <div>
                                    <p className="text-gray-400">Data</p>
                                    <p className="text-white font-semibold">
                                        {new Date(formData.date).toLocaleDateString('pt-BR')}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-gray-400">Horário</p>
                                    <p className="text-white font-semibold">{formData.time}</p>
                                </div>
                                <div className="col-span-2">
                                    <p className="text-gray-400">Modalidade</p>
                                    <p className="text-white font-semibold">
                                        {formData.modality === 'video' ? '🎥 Videoconferência' : '🏢 Presencial'}
                                    </p>
                                </div>
                                <div className="col-span-2">
                                    <p className="text-gray-400">Nome</p>
                                    <p className="text-white font-semibold">{formData.name}</p>
                                </div>
                                <div>
                                    <p className="text-gray-400">Email</p>
                                    <p className="text-white font-semibold">{formData.email}</p>
                                </div>
                                <div>
                                    <p className="text-gray-400">Telefone</p>
                                    <p className="text-white font-semibold">{formData.phone}</p>
                                </div>
                            </div>
                        </div>

                        {error && (
                            <div className="bg-red-500/20 border border-red-500/30 rounded-lg p-4">
                                <p className="text-red-300 text-sm">{error}</p>
                            </div>
                        )}

                        <div className="flex gap-3">
                            <button
                                onClick={prevStep}
                                disabled={loading}
                                className="flex-1 py-3 rounded-lg font-semibold bg-white/10 text-white hover:bg-white/20 transition-all flex items-center justify-center gap-2"
                            >
                                <ArrowLeft className="w-4 h-4" />
                                Voltar
                            </button>
                            <button
                                onClick={handleSubmit}
                                disabled={loading}
                                className="flex-1 py-3 rounded-lg font-semibold bg-gradient-to-r from-gold-500 to-gold-600 text-white hover:scale-105 transition-all flex items-center justify-center gap-2"
                            >
                                {loading ? (
                                    <>
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                        Confirmando...
                                    </>
                                ) : (
                                    <>
                                        <CheckCircle2 className="w-4 h-4" />
                                        Confirmar Agendamento
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
