'use client';

import { Scale, Calendar, Clock, CheckCircle2 } from 'lucide-react';
import SchedulingForm from '@/components/SchedulingForm';

export default function HomePage() {
    return (
        <div className="min-h-screen relative overflow-hidden flex flex-col">
            {/* Background Pattern */}
            <div className="absolute inset-0 opacity-5">
                <div className="absolute inset-0" style={{
                    backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
                }} />
            </div>

            {/* Header */}
            <header className="relative z-10 border-b border-white/10 glass-effect">
                <div className="container mx-auto px-4 py-2">
                    <div className="flex items-start justify-center gap-2">
                        <Scale className="w-6 h-6 text-gold-400 mt-0.5" />
                        <div className="text-center">
                            <h1 className="text-lg md:text-xl font-bold text-white">
                                José Jorge Figueiredo dos Anjos Júnior
                            </h1>
                            <p className="text-gold-300 text-xs font-serif">
                                Magistrado
                            </p>
                        </div>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="relative z-10 container mx-auto px-4 py-4 md:py-6 flex-1">
                <div className="max-w-3xl mx-auto">
                    {/* Welcome Section */}
                    <div className="text-center mb-4 md:mb-6">
                        <h2 className="text-xl md:text-2xl font-bold text-white mb-2 font-serif">
                            Agende sua Reunião
                        </h2>
                        <p className="text-xs md:text-sm text-gray-300 px-4">
                            Sistema de agendamento oficial para reuniões com o magistrado José Jorge Figueiredo dos Anjos Júnior
                        </p>
                    </div>

                    {/* Form Card with integrated progress bar */}
                    <SchedulingForm />


                    {/* Info Cards */}
                    <div className="grid md:grid-cols-3 gap-3 md:gap-4 mt-6 md:mt-8">
                        {[
                            {
                                icon: Calendar,
                                title: 'Agendamento Rápido',
                                desc: 'Escolha data e horário disponível em tempo real',
                            },
                            {
                                icon: Clock,
                                title: 'Confirmação Imediata',
                                desc: 'Receba confirmação por email instantaneamente',
                            },
                            {
                                icon: CheckCircle2,
                                title: 'Google Meet',
                                desc: 'Link da reunião virtual gerado automaticamente',
                            },
                        ].map((card, index) => {
                            const Icon = card.icon;
                            return (
                                <div
                                    key={index}
                                    className="glass-effect rounded-lg p-2 hover:bg-white/15 transition-all duration-300 group"
                                >
                                    <Icon className="w-5 h-5 md:w-6 md:h-6 text-gold-400 mb-1 group-hover:scale-110 transition-transform" />
                                    <h4 className="text-[11px] md:text-xs font-semibold text-white mb-0.5">{card.title}</h4>
                                    <p className="text-gray-300 text-[9px] md:text-[10px]">{card.desc}</p>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </main>

            {/* Footer */}
            <footer className="relative z-10 mt-8 md:mt-12 border-t border-white/10 glass-effect pb-0 mb-0">
                <div className="container mx-auto px-4 py-4 text-center">
                    <p className="text-gray-400 text-xs">
                        © 2026 Sistema de Agendamento - José Jorge Figueiredo dos Anjos Júnior | Todos os direitos reservados
                    </p>
                </div>
            </footer>
        </div>
    );
}
