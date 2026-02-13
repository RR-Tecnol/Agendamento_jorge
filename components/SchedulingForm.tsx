'use client';

import { useState, useEffect } from 'react';
import { Calendar, Clock, User, Mail, Phone, CheckCircle2, ArrowRight, ArrowLeft, Sparkles } from 'lucide-react';

interface FormData {
    date: string;
    time: string;
    name: string;
    email: string;
    phone: string;
}

export default function SchedulingForm() {
    const [currentStep, setCurrentStep] = useState(1);
    const [showSuccess, setShowSuccess] = useState(false);
    const [formData, setFormData] = useState<FormData>({
        date: '',
        time: '',
        name: '',
        email: '',
        phone: '',
    });

    const [selectedDate, setSelectedDate] = useState('');
    const [selectedTime, setSelectedTime] = useState('');

    // Horários disponíveis (9h às 17h, intervalos de 1 hora)
    const availableTimeSlots = [
        '09:00', '10:00', '11:00', '12:00', '13:00',
        '14:00', '15:00', '16:00', '17:00'
    ];

    // Simular horários ocupados (em produção, virá da API)
    const occupiedSlots = ['10:00', '14:00', '16:00'];

    const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const date = e.target.value;
        setSelectedDate(date);
        setFormData({ ...formData, date });
    };

    const handleTimeSelect = (time: string) => {
        if (occupiedSlots.includes(time)) return;
        setSelectedTime(time);
        setFormData({ ...formData, time });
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

    const canProceedStep1 = selectedDate && selectedTime;
    const canProceedStep2 = formData.name && formData.email && formData.phone.length >= 14;

    const nextStep = () => {
        if (currentStep === 1 && !canProceedStep1) return;
        if (currentStep === 2 && !canProceedStep2) return;
        setCurrentStep(currentStep + 1);
    };

    const prevStep = () => setCurrentStep(currentStep - 1);

    const handleSubmit = async () => {
        // Em produção, enviar para API
        console.log('Agendamento:', formData);

        // Mostrar tela de sucesso com animação
        setShowSuccess(true);

        // Trigger confetti
        createConfetti();
    };

    // Função para criar confetti
    const createConfetti = () => {
        const duration = 3000;
        const animationEnd = Date.now() + duration;
        const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 9999 };

        function randomInRange(min: number, max: number) {
            return Math.random() * (max - min) + min;
        }

        const interval: any = setInterval(function () {
            const timeLeft = animationEnd - Date.now();

            if (timeLeft <= 0) {
                return clearInterval(interval);
            }

            const particleCount = 50 * (timeLeft / duration);

            // Criar partículas de confetti
            const colors = ['#d97706', '#fbbf24', '#ffffff', '#1a2332'];
            colors.forEach(color => {
                createConfettiParticle(
                    randomInRange(0.1, 0.3),
                    {
                        ...defaults,
                        particleCount: Math.floor(particleCount / colors.length),
                        origin: { x: randomInRange(0.1, 0.9), y: Math.random() - 0.2 },
                        colors: [color]
                    }
                );
            });
        }, 250);
    };

    const createConfettiParticle = (scale: number, options: any) => {
        const particle = document.createElement('div');
        particle.className = 'confetti-particle';
        particle.style.cssText = `
            position: fixed;
            width: ${10 * scale}px;
            height: ${10 * scale}px;
            background: ${options.colors[0]};
            left: ${options.origin.x * 100}%;
            top: ${options.origin.y * 100}%;
            border-radius: 50%;
            pointer-events: none;
            z-index: ${options.zIndex};
            animation: confetti-fall ${options.ticks / 60}s ease-out forwards;
        `;
        document.body.appendChild(particle);

        setTimeout(() => particle.remove(), options.ticks * 16.67);
    };

    // Adicionar CSS para animação de confetti
    useEffect(() => {
        const style = document.createElement('style');
        style.textContent = `
            @keyframes confetti-fall {
                0% {
                    transform: translateY(0) rotate(0deg);
                    opacity: 1;
                }
                100% {
                    transform: translateY(100vh) rotate(720deg);
                    opacity: 0;
                }
            }
            @keyframes success-scale {
                0% {
                    transform: scale(0);
                    opacity: 0;
                }
                50% {
                    transform: scale(1.1);
                }
                100% {
                    transform: scale(1);
                    opacity: 1;
                }
            }
            @keyframes success-check {
                0% {
                    stroke-dashoffset: 100;
                }
                100% {
                    stroke-dashoffset: 0;
                }
            }
        `;
        document.head.appendChild(style);
        return () => style.remove();
    }, []);

    // Obter data mínima (hoje)
    const today = new Date().toISOString().split('T')[0];

    // Obter data máxima (3 meses no futuro)
    const maxDate = new Date();
    maxDate.setMonth(maxDate.getMonth() + 3);
    const maxDateStr = maxDate.toISOString().split('T')[0];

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
                    onClick={() => {
                        setShowSuccess(false);
                        setCurrentStep(1);
                        setFormData({ date: '', time: '', name: '', email: '', phone: '' });
                        setSelectedDate('');
                        setSelectedTime('');
                    }}
                    className="mt-6 px-8 py-3 rounded-lg font-semibold text-sm bg-white/10 text-white hover:bg-white/20 transition-all duration-300 hover:scale-105"
                >
                    Fazer Novo Agendamento
                </button>
            </div>
        );
    }

    return (
        <div className="w-full space-y-4 md:space-y-6">
            {/* Progress Steps */}
            <div className="mb-4 md:mb-6">
                <div className="flex items-center justify-center max-w-2xl mx-auto px-2 gap-2">
                    {[
                        { num: 1, label: 'Data e Hora', icon: Calendar },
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
                                        className={`w-8 h-8 md:w-10 md:h-10 rounded-full flex items-center justify-center border-2 transition-all duration-300 ${isActive
                                            ? 'bg-gold-500 border-gold-400 scale-110'
                                            : isCompleted
                                                ? 'bg-gold-600 border-gold-500'
                                                : 'bg-white/10 border-white/30'
                                            }`}
                                    >
                                        <Icon className={`w-4 h-4 md:w-5 md:h-5 ${isActive || isCompleted ? 'text-white' : 'text-gray-400'}`} />
                                    </div>
                                    <span className={`mt-1.5 text-[10px] md:text-xs font-medium ${isActive ? 'text-gold-300' : 'text-gray-400'}`}>
                                        {step.label}
                                    </span>
                                </div>
                                {index < 2 && (
                                    <div
                                        className={`h-0.5 w-16 md:w-24 mx-2 transition-all duration-300 ${isCompleted ? 'bg-gold-500' : 'bg-white/20'
                                            }`}
                                    />
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Form Card */}
            <div className="glass-effect rounded-xl p-4 md:p-5 shadow-2xl">
                {/* Step 1: Data e Hora */}
                {currentStep === 1 && (
                    <div className="space-y-6 animate-fadeIn">
                        <div className="text-center">
                            <Calendar className="w-12 h-12 md:w-14 md:h-14 text-gold-400 mx-auto mb-3" />
                            <h3 className="text-xl md:text-2xl font-serif font-bold text-white mb-2">
                                Escolha Data e Horário
                            </h3>
                            <p className="text-gray-300 text-xs md:text-sm">
                                Selecione a data e horário disponível para sua reunião
                            </p>
                        </div>

                        {/* Seletor de Data */}
                        <div className="space-y-3">
                            <label className="block text-white font-semibold text-sm md:text-base">
                                📅 Selecione a Data
                            </label>
                            <input
                                type="date"
                                value={selectedDate}
                                onChange={handleDateChange}
                                min={today}
                                max={maxDateStr}
                                className="w-full px-4 py-3 rounded-lg bg-white/10 border-2 border-white/20 text-white text-sm focus:border-gold-400 focus:outline-none transition-all"
                            />
                        </div>

                        {/* Grid de Horários */}
                        {selectedDate && (
                            <div className="space-y-3 animate-fadeIn">
                                <label className="block text-white font-semibold text-sm md:text-base">
                                    🕐 Horários Disponíveis
                                </label>
                                <div className="grid grid-cols-3 md:grid-cols-4 gap-2">
                                    {availableTimeSlots.map((time) => {
                                        const isOccupied = occupiedSlots.includes(time);
                                        const isSelected = selectedTime === time;

                                        return (
                                            <button
                                                key={time}
                                                onClick={() => handleTimeSelect(time)}
                                                disabled={isOccupied}
                                                className={`
                        px-3 py-2.5 rounded-lg font-semibold text-xs transition-all duration-300
                        ${isSelected
                                                        ? 'bg-gold-500 text-white scale-105 shadow-lg'
                                                        : isOccupied
                                                            ? 'bg-red-500/20 text-red-300 cursor-not-allowed opacity-50'
                                                            : 'bg-white/10 text-white hover:bg-white/20 hover:scale-105'
                                                    }
                      `}
                                            >
                                                <Clock className="w-3 h-3 inline mr-1" />
                                                {time}
                                                {isOccupied && ' ❌'}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        )}

                        <button
                            onClick={nextStep}
                            disabled={!canProceedStep1}
                            className={`
              w-full py-3 rounded-lg font-bold text-sm transition-all duration-300 flex items-center justify-center gap-2
              ${canProceedStep1
                                    ? 'gold-gradient text-white hover:shadow-xl hover:scale-105'
                                    : 'bg-gray-600 text-gray-400 cursor-not-allowed'
                                }
            `}
                        >
                            Próximo: Seus Dados
                            <ArrowRight className="w-4 h-4" />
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

                {/* Step 3: Confirmação */}
                {currentStep === 3 && (
                    <div className="space-y-6 animate-fadeIn">
                        <div className="text-center">
                            <CheckCircle2 className="w-12 h-12 md:w-14 md:h-14 text-gold-400 mx-auto mb-3" />
                            <h3 className="text-xl md:text-2xl font-serif font-bold text-white mb-2">
                                Confirme seus Dados
                            </h3>
                            <p className="text-gray-300 text-xs md:text-sm">
                                Revise as informações antes de confirmar
                            </p>
                        </div>

                        <div className="space-y-3">
                            {/* Resumo da Reunião */}
                            <div className="glass-effect rounded-xl p-4 md:p-5 border-l-4 border-gold-400">
                                <h4 className="text-gold-300 font-semibold mb-3 text-sm md:text-base">📅 Reunião Agendada</h4>
                                <div className="space-y-1.5 text-white text-xs md:text-sm">
                                    <p><strong>Data:</strong> {new Date(formData.date + 'T00:00:00').toLocaleDateString('pt-BR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
                                    <p><strong>Horário:</strong> {formData.time}</p>
                                    <p><strong>Duração:</strong> 60 minutos</p>
                                </div>
                            </div>

                            {/* Resumo dos Dados */}
                            <div className="glass-effect rounded-xl p-4 md:p-5 border-l-4 border-gold-400">
                                <h4 className="text-gold-300 font-semibold mb-3 text-sm md:text-base">👤 Seus Dados</h4>
                                <div className="space-y-1.5 text-white text-xs md:text-sm">
                                    <p><strong>Nome:</strong> {formData.name}</p>
                                    <p><strong>Email:</strong> {formData.email}</p>
                                    <p><strong>Telefone:</strong> {formData.phone}</p>
                                </div>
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
                                onClick={handleSubmit}
                                className="flex-1 py-3 rounded-lg font-bold text-sm gold-gradient text-white hover:shadow-xl hover:scale-105 transition-all flex items-center justify-center gap-2"
                            >
                                <CheckCircle2 className="w-4 h-4" />
                                Confirmar Agendamento
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
