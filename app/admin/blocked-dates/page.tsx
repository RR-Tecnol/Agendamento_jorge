'use client';

import { useState } from 'react';
import { CalendarX, Plus, Trash2, CheckCircle } from 'lucide-react';

interface BlockedDate {
    date: string;
    reason: string;
}

export default function BlockedDatesPage() {
    const [blockedDates, setBlockedDates] = useState<BlockedDate[]>([
        { date: '2026-02-20', reason: 'Feriado' },
        { date: '2026-02-25', reason: 'Compromisso pessoal' },
    ]);
    const [newDate, setNewDate] = useState('');
    const [newReason, setNewReason] = useState('');
    const [saved, setSaved] = useState(false);

    const handleAdd = () => {
        if (newDate) {
            setBlockedDates([...blockedDates, { date: newDate, reason: newReason }]);
            setNewDate('');
            setNewReason('');
        }
    };

    const handleRemove = (date: string) => {
        setBlockedDates(blockedDates.filter(d => d.date !== date));
    };

    const handleSave = () => {
        localStorage.setItem('blocked_dates', JSON.stringify(blockedDates));
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
    };

    return (
        <div className="max-w-4xl space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold text-white mb-2 font-serif">
                    Datas Bloqueadas
                </h1>
                <p className="text-gray-400">
                    Bloqueie datas específicas para impedir agendamentos
                </p>
            </div>

            {/* Add New Blocked Date */}
            <div className="glass-effect rounded-xl p-6">
                <h2 className="text-xl font-bold text-white mb-6 font-serif flex items-center gap-2">
                    <Plus className="w-6 h-6 text-gold-400" />
                    Adicionar Data Bloqueada
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                            Data
                        </label>
                        <input
                            type="date"
                            value={newDate}
                            onChange={(e) => setNewDate(e.target.value)}
                            className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-gold-400 focus:border-transparent transition-all"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                            Motivo (opcional)
                        </label>
                        <input
                            type="text"
                            value={newReason}
                            onChange={(e) => setNewReason(e.target.value)}
                            placeholder="Ex: Feriado, Compromisso pessoal"
                            className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-gold-400 focus:border-transparent transition-all"
                        />
                    </div>
                </div>

                <button
                    onClick={handleAdd}
                    disabled={!newDate}
                    className="mt-4 px-6 py-3 rounded-lg bg-gold-500/20 text-gold-300 border border-gold-500/50 hover:bg-gold-500/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                    <Plus className="w-5 h-5" />
                    Adicionar Data
                </button>
            </div>

            {/* Blocked Dates List */}
            <div className="glass-effect rounded-xl p-6">
                <h2 className="text-xl font-bold text-white mb-6 font-serif flex items-center gap-2">
                    <CalendarX className="w-6 h-6 text-red-400" />
                    Datas Bloqueadas ({blockedDates.length})
                </h2>

                {blockedDates.length === 0 ? (
                    <p className="text-gray-400 text-center py-8">
                        Nenhuma data bloqueada
                    </p>
                ) : (
                    <div className="space-y-3">
                        {blockedDates.sort((a, b) => a.date.localeCompare(b.date)).map((blocked) => (
                            <div
                                key={blocked.date}
                                className="flex items-center justify-between p-4 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 transition-all"
                            >
                                <div>
                                    <div className="text-white font-medium">
                                        {new Date(blocked.date + 'T00:00:00').toLocaleDateString('pt-BR', {
                                            weekday: 'long',
                                            year: 'numeric',
                                            month: 'long',
                                            day: 'numeric'
                                        })}
                                    </div>
                                    {blocked.reason && (
                                        <div className="text-sm text-gray-400 mt-1">
                                            {blocked.reason}
                                        </div>
                                    )}
                                </div>
                                <button
                                    onClick={() => handleRemove(blocked.date)}
                                    className="p-2 rounded-lg bg-red-500/20 text-red-300 border border-red-500/50 hover:bg-red-500/30 transition-all"
                                >
                                    <Trash2 className="w-5 h-5" />
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Saved Message */}
            {saved && (
                <div className="glass-effect rounded-xl p-4 bg-green-500/10 border border-green-500/50 text-green-300 flex items-center gap-3">
                    <CheckCircle className="w-5 h-5" />
                    <span>Datas bloqueadas salvas com sucesso!</span>
                </div>
            )}

            {/* Save Button */}
            <button
                onClick={handleSave}
                className="w-full md:w-auto px-8 py-3 rounded-lg gold-gradient text-white hover:shadow-xl hover:scale-105 transition-all"
            >
                Salvar Alterações
            </button>
        </div>
    );
}
