'use client';

import { useState } from 'react';
import { Clock, Save, CheckCircle } from 'lucide-react';

const daysOfWeek = [
    { id: 'monday', label: 'Segunda-feira' },
    { id: 'tuesday', label: 'Terça-feira' },
    { id: 'wednesday', label: 'Quarta-feira' },
    { id: 'thursday', label: 'Quinta-feira' },
    { id: 'friday', label: 'Sexta-feira' },
    { id: 'saturday', label: 'Sábado' },
    { id: 'sunday', label: 'Domingo' },
];

export default function SchedulePage() {
    const [schedule, setSchedule] = useState({
        startTime: '08:00',
        endTime: '18:00',
        slotDuration: 60,
        enabledDays: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'],
    });
    const [saved, setSaved] = useState(false);

    const handleSave = () => {
        localStorage.setItem('schedule_config', JSON.stringify(schedule));
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
    };

    const toggleDay = (dayId: string) => {
        setSchedule(prev => ({
            ...prev,
            enabledDays: prev.enabledDays.includes(dayId)
                ? prev.enabledDays.filter(d => d !== dayId)
                : [...prev.enabledDays, dayId]
        }));
    };

    return (
        <div className="max-w-4xl space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold text-white mb-2 font-serif">
                    Gerenciamento de Horários
                </h1>
                <p className="text-gray-400">
                    Configure os horários disponíveis para agendamento
                </p>
            </div>

            {/* Working Hours */}
            <div className="glass-effect rounded-xl p-6">
                <h2 className="text-xl font-bold text-white mb-6 font-serif flex items-center gap-2">
                    <Clock className="w-6 h-6 text-gold-400" />
                    Horário de Funcionamento
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Start Time */}
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                            Horário de Início
                        </label>
                        <input
                            type="time"
                            value={schedule.startTime}
                            onChange={(e) => setSchedule({ ...schedule, startTime: e.target.value })}
                            className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-gold-400 focus:border-transparent transition-all"
                        />
                    </div>

                    {/* End Time */}
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                            Horário de Término
                        </label>
                        <input
                            type="time"
                            value={schedule.endTime}
                            onChange={(e) => setSchedule({ ...schedule, endTime: e.target.value })}
                            className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-gold-400 focus:border-transparent transition-all"
                        />
                    </div>
                </div>
            </div>

            {/* Slot Duration */}
            <div className="glass-effect rounded-xl p-6">
                <h2 className="text-xl font-bold text-white mb-6 font-serif">
                    Duração dos Slots
                </h2>

                <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                        Duração de cada agendamento (minutos)
                    </label>
                    <select
                        value={schedule.slotDuration}
                        onChange={(e) => setSchedule({ ...schedule, slotDuration: parseInt(e.target.value) })}
                        className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-gold-400 focus:border-transparent transition-all"
                    >
                        <option value={30}>30 minutos</option>
                        <option value={60}>60 minutos (1 hora)</option>
                        <option value={90}>90 minutos (1h 30min)</option>
                        <option value={120}>120 minutos (2 horas)</option>
                    </select>
                </div>
            </div>

            {/* Days of Week */}
            <div className="glass-effect rounded-xl p-6">
                <h2 className="text-xl font-bold text-white mb-6 font-serif">
                    Dias da Semana
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {daysOfWeek.map(day => (
                        <label
                            key={day.id}
                            className={`flex items-center gap-3 p-4 rounded-lg border-2 cursor-pointer transition-all ${schedule.enabledDays.includes(day.id)
                                    ? 'bg-gold-500/20 border-gold-400/50 text-white'
                                    : 'bg-white/5 border-white/10 text-gray-400 hover:bg-white/10'
                                }`}
                        >
                            <input
                                type="checkbox"
                                checked={schedule.enabledDays.includes(day.id)}
                                onChange={() => toggleDay(day.id)}
                                className="w-5 h-5 rounded border-white/30 text-gold-500 focus:ring-gold-400"
                            />
                            <span className="font-medium">{day.label}</span>
                        </label>
                    ))}
                </div>
            </div>

            {/* Saved Message */}
            {saved && (
                <div className="glass-effect rounded-xl p-4 bg-green-500/10 border border-green-500/50 text-green-300 flex items-center gap-3">
                    <CheckCircle className="w-5 h-5" />
                    <span>Configurações salvas com sucesso!</span>
                </div>
            )}

            {/* Save Button */}
            <button
                onClick={handleSave}
                className="w-full md:w-auto px-8 py-3 rounded-lg gold-gradient text-white hover:shadow-xl hover:scale-105 transition-all flex items-center justify-center gap-2"
            >
                <Save className="w-5 h-5" />
                Salvar Configurações
            </button>
        </div>
    );
}
