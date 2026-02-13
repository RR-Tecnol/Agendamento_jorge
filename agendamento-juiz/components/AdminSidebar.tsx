'use client';

import { usePathname, useRouter } from 'next/navigation';
import { Scale, LayoutDashboard, Settings2, Calendar, CalendarX, Users, LogOut, Cloud, MapPin } from 'lucide-react';
import { clearAdminSession } from '@/lib/auth';

const menuItems = [
    { icon: LayoutDashboard, label: 'Dashboard', href: '/admin/dashboard' },
    { icon: Cloud, label: 'Google API', href: '/admin/google-api' },
    { icon: Calendar, label: 'Horários', href: '/admin/schedule' },
    { icon: CalendarX, label: 'Datas Bloqueadas', href: '/admin/blocked-dates' },
    { icon: Users, label: 'Agendamentos', href: '/admin/appointments' },
    { icon: MapPin, label: 'Localização', href: '/admin/location' },
    { icon: Settings2, label: 'Configurações', href: '/admin/settings' },
];

export default function AdminSidebar() {
    const pathname = usePathname();
    const router = useRouter();

    const handleLogout = () => {
        clearAdminSession();
        router.push('/admin');
    };

    return (
        <aside className="w-64 glass-effect border-r border-white/10 flex flex-col">
            {/* Logo/Header */}
            <div className="p-6 border-b border-white/10">
                <div className="flex items-center gap-3 mb-2">
                    <Scale className="w-8 h-8 text-gold-400" />
                    <div>
                        <h1 className="text-lg font-bold text-white font-serif">
                            Admin Panel
                        </h1>
                        <p className="text-xs text-gray-400">
                            José Jorge Figueiredo dos Anjos Júnior
                        </p>
                    </div>
                </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 p-4 space-y-1">
                {menuItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = pathname === item.href;

                    return (
                        <a
                            key={item.href}
                            href={item.href}
                            className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${isActive
                                ? 'bg-gold-500/20 text-gold-300 border border-gold-400/30'
                                : 'text-gray-400 hover:bg-white/5 hover:text-white'
                                }`}
                        >
                            <Icon className="w-5 h-5" />
                            <span className="font-medium text-sm">{item.label}</span>
                        </a>
                    );
                })}
            </nav>

            {/* Logout Button */}
            <div className="p-4 border-t border-white/10">
                <button
                    onClick={handleLogout}
                    className="flex items-center gap-3 px-4 py-3 rounded-lg text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-all w-full"
                >
                    <LogOut className="w-5 h-5" />
                    <span className="font-medium text-sm">Sair</span>
                </button>
            </div>
        </aside>
    );
}
