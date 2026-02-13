'use client';

import { useState } from 'react';
import { Settings2, Mail, Globe, User, Lock, CheckCircle } from 'lucide-react';

export default function SettingsPage() {
    const [settings, setSettings] = useState({
        adminEmail: 'admin@agendamento.com',
        adminPassword: '',
        confirmPassword: '',
        systemEmail: 'noreply@agendamento.com',
        timezone: 'America/Sao_Paulo',
        enableEmailNotifications: true,
        enableSMSNotifications: false,
    });
    const [saved, setSaved] = useState(false);

    const handleSave = () => {
        if (settings.adminPassword && settings.adminPassword !== settings.confirmPassword) {
            alert('As senhas não coincidem');
            return;
        }

        localStorage.setItem('system_settings', JSON.stringify(settings));
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
    };

    return (
        <div className="max-w-4xl space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold text-white mb-2 font-serif">
                    Configurações do Sistema
                </h1>
                <p className="text-gray-400">
                    Gerencie as configurações gerais do sistema
                </p>
            </div>

            {/* Admin Credentials */}
            <div className="glass-effect rounded-xl p-6">
                <h2 className="text-xl font-bold text-white mb-6 font-serif flex items-center gap-2">
                    <User className="w-6 h-6 text-gold-400" />
                    Credenciais de Administrador
                </h2>

                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                            Email do Administrador
                        </label>
                        <div className="relative">
                            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                            <input
                                type="email"
                                value={settings.adminEmail}
                                onChange={(e) => setSettings({ ...settings, adminEmail: e.target.value })}
                                className="w-full pl-11 pr-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-gold-400 focus:border-transparent transition-all"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                            Nova Senha (deixe em branco para manter a atual)
                        </label>
                        <div className="relative">
                            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                            <input
                                type="password"
                                value={settings.adminPassword}
                                onChange={(e) => setSettings({ ...settings, adminPassword: e.target.value })}
                                placeholder="••••••••"
                                className="w-full pl-11 pr-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-gold-400 focus:border-transparent transition-all"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                            Confirmar Nova Senha
                        </label>
                        <div className="relative">
                            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                            <input
                                type="password"
                                value={settings.confirmPassword}
                                onChange={(e) => setSettings({ ...settings, confirmPassword: e.target.value })}
                                placeholder="••••••••"
                                className="w-full pl-11 pr-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-gold-400 focus:border-transparent transition-all"
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* Email Settings */}
            <div className="glass-effect rounded-xl p-6">
                <h2 className="text-xl font-bold text-white mb-6 font-serif flex items-center gap-2">
                    <Mail className="w-6 h-6 text-gold-400" />
                    Configurações de Email
                </h2>

                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                            Email do Sistema
                        </label>
                        <input
                            type="email"
                            value={settings.systemEmail}
                            onChange={(e) => setSettings({ ...settings, systemEmail: e.target.value })}
                            className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-gold-400 focus:border-transparent transition-all"
                        />
                        <p className="text-xs text-gray-500 mt-1">
                            Email usado para enviar notificações aos usuários
                        </p>
                    </div>

                    <label className="flex items-center gap-3 p-4 bg-white/5 border border-white/10 rounded-lg cursor-pointer hover:bg-white/10 transition-all">
                        <input
                            type="checkbox"
                            checked={settings.enableEmailNotifications}
                            onChange={(e) => setSettings({ ...settings, enableEmailNotifications: e.target.checked })}
                            className="w-5 h-5 rounded border-white/30 text-gold-500 focus:ring-gold-400"
                        />
                        <div>
                            <div className="text-white font-medium">Ativar Notificações por Email</div>
                            <div className="text-sm text-gray-400">Enviar emails de confirmação aos usuários</div>
                        </div>
                    </label>
                </div>
            </div>

            {/* System Settings */}
            <div className="glass-effect rounded-xl p-6">
                <h2 className="text-xl font-bold text-white mb-6 font-serif flex items-center gap-2">
                    <Globe className="w-6 h-6 text-gold-400" />
                    Configurações Gerais
                </h2>

                <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                        Fuso Horário
                    </label>
                    <select
                        value={settings.timezone}
                        onChange={(e) => setSettings({ ...settings, timezone: e.target.value })}
                        className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-gold-400 focus:border-transparent transition-all"
                    >
                        <option value="America/Sao_Paulo">São Paulo (GMT-3)</option>
                        <option value="America/New_York">Nova York (GMT-5)</option>
                        <option value="Europe/London">Londres (GMT+0)</option>
                        <option value="Asia/Tokyo">Tóquio (GMT+9)</option>
                    </select>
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
                <Settings2 className="w-5 h-5" />
                Salvar Configurações
            </button>
        </div>
    );
}
