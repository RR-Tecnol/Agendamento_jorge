'use client';

import { useState, useEffect } from 'react';
import { Users, Search, Download, Filter, Video, MapPin, Mail, ExternalLink, Copy, CheckCircle } from 'lucide-react';
import { Appointment, ApiResponse } from '@/lib/types';

export default function AppointmentsPage() {
    const [appointments, setAppointments] = useState<Appointment[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState<string>('all');
    const [modalityFilter, setModalityFilter] = useState<string>('all');
    const [copiedId, setCopiedId] = useState<string | null>(null);

    useEffect(() => {
        loadAppointments();
    }, []);

    const loadAppointments = async () => {
        try {
            const response = await fetch('/api/appointments');
            const data: ApiResponse<Appointment[]> = await response.json();

            if (data.success && data.data) {
                setAppointments(data.data);
            }
        } catch (error) {
            console.error('Error loading appointments:', error);
        } finally {
            setLoading(false);
        }
    };

    const filteredAppointments = appointments.filter(apt => {
        const matchesSearch = apt.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            apt.email.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStatus = statusFilter === 'all' || apt.status === statusFilter;
        const matchesModality = modalityFilter === 'all' || apt.modality === modalityFilter;
        return matchesSearch && matchesStatus && matchesModality;
    });

    const handleExport = () => {
        const csv = 'Nome,Email,Telefone,CPF,Data,Horário,Modalidade,Status,Email Status,Link/Local\n' +
            filteredAppointments.map(apt =>
                `${apt.name},${apt.email},${apt.phone},${apt.cpf},${apt.date},${apt.time},${apt.modality === 'video' ? 'Videoconferência' : 'Presencial'},${apt.status},${apt.emailStatus},${apt.meetLink || 'N/A'}`
            ).join('\n');

        const blob = new Blob([csv], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `agendamentos-${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
    };

    const copyToClipboard = (text: string, id: string) => {
        navigator.clipboard.writeText(text);
        setCopiedId(id);
        setTimeout(() => setCopiedId(null), 2000);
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

    const getEmailStatusColor = (status: string) => {
        switch (status) {
            case 'sent': return 'bg-green-500/20 text-green-300';
            case 'pending': return 'bg-yellow-500/20 text-yellow-300';
            case 'failed': return 'bg-red-500/20 text-red-300';
            default: return 'bg-gray-500/20 text-gray-300';
        }
    };

    const getEmailStatusLabel = (status: string) => {
        switch (status) {
            case 'sent': return '✓ Enviado';
            case 'pending': return '⏳ Pendente';
            case 'failed': return '✗ Falhou';
            default: return status;
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="text-white">Carregando agendamentos...</div>
            </div>
        );
    }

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

                    {/* Modality Filter */}
                    <div className="relative">
                        <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <select
                            value={modalityFilter}
                            onChange={(e) => setModalityFilter(e.target.value)}
                            className="pl-11 pr-8 py-3 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-gold-400 focus:border-transparent transition-all appearance-none"
                        >
                            <option value="all">Todas Modalidades</option>
                            <option value="video">Videoconferência</option>
                            <option value="presencial">Presencial</option>
                        </select>
                    </div>

                    {/* Status Filter */}
                    <div className="relative">
                        <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="pl-11 pr-8 py-3 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-gold-400 focus:border-transparent transition-all appearance-none"
                        >
                            <option value="all">Todos Status</option>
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
                                <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Data/Hora</th>
                                <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Modalidade</th>
                                <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Link/Local</th>
                                <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Email</th>
                                <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredAppointments.map((appointment) => (
                                <tr key={appointment.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                                    <td className="py-3 px-4">
                                        <div>
                                            <div className="text-white font-medium">{appointment.name}</div>
                                            <div className="text-gray-500 text-xs">{appointment.phone}</div>
                                        </div>
                                    </td>
                                    <td className="py-3 px-4 text-gray-400 text-sm">{appointment.email}</td>
                                    <td className="py-3 px-4">
                                        <div className="text-gray-400 text-sm">
                                            <div>{new Date(appointment.date).toLocaleDateString('pt-BR')}</div>
                                            <div className="text-xs text-gray-500">{appointment.time}</div>
                                        </div>
                                    </td>
                                    <td className="py-3 px-4">
                                        {appointment.modality === 'video' ? (
                                            <span className="flex items-center gap-1 text-blue-300 text-sm">
                                                <Video className="w-4 h-4" />
                                                Vídeo
                                            </span>
                                        ) : (
                                            <span className="flex items-center gap-1 text-green-300 text-sm">
                                                <MapPin className="w-4 h-4" />
                                                Presencial
                                            </span>
                                        )}
                                    </td>
                                    <td className="py-3 px-4">
                                        {appointment.modality === 'video' && appointment.meetLink ? (
                                            <div className="flex items-center gap-2">
                                                <a
                                                    href={appointment.meetLink}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="text-blue-400 hover:text-blue-300 text-sm flex items-center gap-1"
                                                >
                                                    <ExternalLink className="w-4 h-4" />
                                                    Abrir Meet
                                                </a>
                                                <button
                                                    onClick={() => copyToClipboard(appointment.meetLink!, appointment.id)}
                                                    className="text-gray-400 hover:text-white transition-colors"
                                                    title="Copiar link"
                                                >
                                                    {copiedId === appointment.id ? (
                                                        <CheckCircle className="w-4 h-4 text-green-400" />
                                                    ) : (
                                                        <Copy className="w-4 h-4" />
                                                    )}
                                                </button>
                                            </div>
                                        ) : (
                                            <span className="text-gray-500 text-xs">Endereço no email</span>
                                        )}
                                    </td>
                                    <td className="py-3 px-4">
                                        <span className={`px-2 py-1 rounded text-xs font-medium ${getEmailStatusColor(appointment.emailStatus)}`}>
                                            {getEmailStatusLabel(appointment.emailStatus)}
                                        </span>
                                    </td>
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
