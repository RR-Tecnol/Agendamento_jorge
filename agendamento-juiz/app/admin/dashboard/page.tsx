'use client';

import { Calendar, Users, Clock, TrendingUp } from 'lucide-react';

const stats = [
    { icon: Users, label: 'Total de Agendamentos', value: '48', change: '+12%', color: 'text-blue-400' },
    { icon: Calendar, label: 'Agendamentos Hoje', value: '3', change: '+2', color: 'text-green-400' },
    { icon: Clock, label: 'Próximos 7 Dias', value: '15', change: '+5', color: 'text-purple-400' },
    { icon: TrendingUp, label: 'Taxa de Ocupação', value: '78%', change: '+8%', color: 'text-gold-400' },
];

const recentAppointments = [
    { name: 'João Silva', email: 'joao@email.com', date: '2026-02-13', time: '14:00', status: 'confirmed' },
    { name: 'Maria Santos', email: 'maria@email.com', date: '2026-02-13', time: '15:00', status: 'confirmed' },
    { name: 'Pedro Costa', email: 'pedro@email.com', date: '2026-02-14', time: '10:00', status: 'pending' },
];

export default function AdminDashboard() {
    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold text-white mb-2 font-serif">
                    Dashboard
                </h1>
                <p className="text-gray-400">
                    Visão geral do sistema de agendamentos
                </p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {stats.map((stat, index) => {
                    const Icon = stat.icon;
                    return (
                        <div
                            key={index}
                            className="glass-effect rounded-xl p-6 hover:bg-white/10 transition-all group"
                        >
                            <div className="flex items-start justify-between mb-4">
                                <Icon className={`w-8 h-8 ${stat.color} group-hover:scale-110 transition-transform`} />
                                <span className="text-xs text-green-400 bg-green-400/10 px-2 py-1 rounded-full">
                                    {stat.change}
                                </span>
                            </div>
                            <div className="text-3xl font-bold text-white mb-1">
                                {stat.value}
                            </div>
                            <div className="text-sm text-gray-400">
                                {stat.label}
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Recent Appointments */}
            <div className="glass-effect rounded-xl p-6">
                <h2 className="text-xl font-bold text-white mb-4 font-serif">
                    Agendamentos Recentes
                </h2>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-white/10">
                                <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Nome</th>
                                <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Email</th>
                                <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Data</th>
                                <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Horário</th>
                                <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {recentAppointments.map((appointment, index) => (
                                <tr key={index} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                                    <td className="py-3 px-4 text-white">{appointment.name}</td>
                                    <td className="py-3 px-4 text-gray-400">{appointment.email}</td>
                                    <td className="py-3 px-4 text-gray-400">
                                        {new Date(appointment.date).toLocaleDateString('pt-BR')}
                                    </td>
                                    <td className="py-3 px-4 text-gray-400">{appointment.time}</td>
                                    <td className="py-3 px-4">
                                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${appointment.status === 'confirmed'
                                                ? 'bg-green-500/20 text-green-300'
                                                : 'bg-yellow-500/20 text-yellow-300'
                                            }`}>
                                            {appointment.status === 'confirmed' ? 'Confirmado' : 'Pendente'}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <div className="mt-4 text-center">
                    <a href="/admin/appointments" className="text-gold-400 hover:text-gold-300 text-sm font-medium">
                        Ver todos os agendamentos →
                    </a>
                </div>
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <a
                    href="/admin/google-api"
                    className="glass-effect rounded-xl p-6 hover:bg-white/10 transition-all group"
                >
                    <h3 className="text-lg font-bold text-white mb-2">Configurar Google API</h3>
                    <p className="text-sm text-gray-400">Configure as credenciais do Google Calendar</p>
                </a>
                <a
                    href="/admin/schedule"
                    className="glass-effect rounded-xl p-6 hover:bg-white/10 transition-all group"
                >
                    <h3 className="text-lg font-bold text-white mb-2">Gerenciar Horários</h3>
                    <p className="text-sm text-gray-400">Defina os horários disponíveis para agendamento</p>
                </a>
                <a
                    href="/admin/blocked-dates"
                    className="glass-effect rounded-xl p-6 hover:bg-white/10 transition-all group"
                >
                    <h3 className="text-lg font-bold text-white mb-2">Bloquear Datas</h3>
                    <p className="text-sm text-gray-400">Bloqueie datas específicas para agendamentos</p>
                </a>
            </div>
        </div>
    );
}
