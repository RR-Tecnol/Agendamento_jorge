'use client';

import { useState } from 'react';
import { Users, Search, Download, Filter } from 'lucide-react';

interface Appointment {
    id: string;
    name: string;
    email: string;
    phone: string;
    date: string;
    time: string;
    status: 'confirmed' | 'pending' | 'cancelled';
    createdAt: string;
}

const mockAppointments: Appointment[] = [
    { id: '1', name: 'João Silva', email: 'joao@email.com', phone: '(11) 98765-4321', date: '2026-02-13', time: '14:00', status: 'confirmed', createdAt: '2026-02-10' },
    { id: '2', name: 'Maria Santos', email: 'maria@email.com', phone: '(11) 91234-5678', date: '2026-02-13', time: '15:00', status: 'confirmed', createdAt: '2026-02-10' },
    { id: '3', name: 'Pedro Costa', email: 'pedro@email.com', phone: '(11) 99876-5432', date: '2026-02-14', time: '10:00', status: 'pending', createdAt: '2026-02-11' },
    { id: '4', name: 'Ana Oliveira', email: 'ana@email.com', phone: '(11) 94567-8901', date: '2026-02-14', time: '11:00', status: 'confirmed', createdAt: '2026-02-11' },
    { id: '5', name: 'Carlos Mendes', email: 'carlos@email.com', phone: '(11) 93456-7890', date: '2026-02-15', time: '09:00', status: 'cancelled', createdAt: '2026-02-12' },
];

export default function AppointmentsPage() {
    const [appointments] = useState<Appointment[]>(mockAppointments);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState<string>('all');

    const filteredAppointments = appointments.filter(apt => {
        const matchesSearch = apt.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            apt.email.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStatus = statusFilter === 'all' || apt.status === statusFilter;
        return matchesSearch && matchesStatus;
    });

    const handleExport = () => {
        // In production, generate actual CSV
        const csv = 'Nome,Email,Telefone,Data,Horário,Status\n' +
            filteredAppointments.map(apt =>
                `${apt.name},${apt.email},${apt.phone},${apt.date},${apt.time},${apt.status}`
            ).join('\n');

        const blob = new Blob([csv], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'agendamentos.csv';
        a.click();
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'confirmed': return 'bg-green-500/20 text-green-300 border-green-500/50';
            case 'pending': return 'bg-yellow-500/20 text-yellow-300 border-yellow-500/50';
            case 'cancelled': return 'bg-red-500/20 text-red-300 border-red-500/50';
            default: return 'bg-gray-500/20 text-gray-300 border-gray-500/50';
        }
    };

    const getStatusLabel = (status: string) => {
        switch (status) {
            case 'confirmed': return 'Confirmado';
            case 'pending': return 'Pendente';
            case 'cancelled': return 'Cancelado';
            default: return status;
        }
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold text-white mb-2 font-serif">
                    Agendamentos
                </h1>
                <p className="text-gray-400">
                    Visualize e gerencie todos os agendamentos
                </p>
            </div>

            {/* Filters and Actions */}
            <div className="glass-effect rounded-xl p-6">
                <div className="flex flex-col md:flex-row gap-4">
                    {/* Search */}
                    <div className="flex-1 relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <input
                            type="text"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            placeholder="Buscar por nome ou email..."
                            className="w-full pl-11 pr-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-gold-400 focus:border-transparent transition-all"
                        />
                    </div>

                    {/* Status Filter */}
                    <div className="relative">
                        <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="pl-11 pr-8 py-3 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-gold-400 focus:border-transparent transition-all appearance-none"
                        >
                            <option value="all">Todos</option>
                            <option value="confirmed">Confirmados</option>
                            <option value="pending">Pendentes</option>
                            <option value="cancelled">Cancelados</option>
                        </select>
                    </div>

                    {/* Export Button */}
                    <button
                        onClick={handleExport}
                        className="px-6 py-3 rounded-lg bg-gold-500/20 text-gold-300 border border-gold-500/50 hover:bg-gold-500/30 transition-all flex items-center gap-2 whitespace-nowrap"
                    >
                        <Download className="w-5 h-5" />
                        Exportar CSV
                    </button>
                </div>
            </div>

            {/* Appointments Table */}
            <div className="glass-effect rounded-xl p-6">
                <div className="flex items-center gap-2 mb-6">
                    <Users className="w-6 h-6 text-gold-400" />
                    <h2 className="text-xl font-bold text-white font-serif">
                        Total: {filteredAppointments.length} agendamento(s)
                    </h2>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-white/10">
                                <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Nome</th>
                                <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Email</th>
                                <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Telefone</th>
                                <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Data</th>
                                <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Horário</th>
                                <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredAppointments.map((appointment) => (
                                <tr key={appointment.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                                    <td className="py-3 px-4 text-white font-medium">{appointment.name}</td>
                                    <td className="py-3 px-4 text-gray-400">{appointment.email}</td>
                                    <td className="py-3 px-4 text-gray-400">{appointment.phone}</td>
                                    <td className="py-3 px-4 text-gray-400">
                                        {new Date(appointment.date).toLocaleDateString('pt-BR')}
                                    </td>
                                    <td className="py-3 px-4 text-gray-400">{appointment.time}</td>
                                    <td className="py-3 px-4">
                                        <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(appointment.status)}`}>
                                            {getStatusLabel(appointment.status)}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    {filteredAppointments.length === 0 && (
                        <div className="text-center py-12 text-gray-400">
                            Nenhum agendamento encontrado
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
