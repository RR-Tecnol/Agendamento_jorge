'use client';

import { useState } from 'react';
import { Cloud, Key, Calendar, CheckCircle, AlertCircle } from 'lucide-react';

export default function GoogleAPIPage() {
    const [config, setConfig] = useState({
        clientId: '',
        clientSecret: '',
        apiKey: '',
        calendarId: '',
    });
    const [saved, setSaved] = useState(false);
    const [testing, setTesting] = useState(false);
    const [testResult, setTestResult] = useState<'success' | 'error' | null>(null);

    const handleSave = () => {
        // In production, save to environment variables or secure storage
        localStorage.setItem('google_api_config', JSON.stringify(config));
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
    };

    const handleTest = async () => {
        setTesting(true);
        setTestResult(null);

        // Simulate API test
        await new Promise(resolve => setTimeout(resolve, 2000));

        // Mock result (in production, actually test the connection)
        const hasAllFields = config.clientId && config.clientSecret && config.apiKey && config.calendarId;
        setTestResult(hasAllFields ? 'success' : 'error');
        setTesting(false);
    };

    return (
        <div className="max-w-4xl space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold text-white mb-2 font-serif">
                    Configuração Google API
                </h1>
                <p className="text-gray-400">
                    Configure as credenciais para integração com Google Calendar e Meet
                </p>
            </div>

            {/* Instructions */}
            <div className="glass-effect rounded-xl p-6 border-l-4 border-blue-500">
                <h3 className="text-lg font-bold text-white mb-3 flex items-center gap-2">
                    <Cloud className="w-5 h-5 text-blue-400" />
                    Como obter as credenciais
                </h3>
                <ol className="space-y-2 text-sm text-gray-300">
                    <li>1. Acesse o <a href="https://console.cloud.google.com" target="_blank" className="text-gold-400 hover:underline">Google Cloud Console</a></li>
                    <li>2. Crie um novo projeto ou selecione um existente</li>
                    <li>3. Ative a Google Calendar API</li>
                    <li>4. Crie credenciais OAuth 2.0 (Client ID e Client Secret)</li>
                    <li>5. Crie uma API Key</li>
                    <li>6. Copie o ID do seu Google Calendar</li>
                </ol>
            </div>

            {/* Configuration Form */}
            <div className="glass-effect rounded-xl p-6">
                <h2 className="text-xl font-bold text-white mb-6 font-serif">
                    Credenciais
                </h2>

                <div className="space-y-6">
                    {/* Client ID */}
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                            Client ID
                        </label>
                        <div className="relative">
                            <Key className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                            <input
                                type="text"
                                value={config.clientId}
                                onChange={(e) => setConfig({ ...config, clientId: e.target.value })}
                                className="w-full pl-11 pr-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-gold-400 focus:border-transparent transition-all"
                                placeholder="123456789-abc123.apps.googleusercontent.com"
                            />
                        </div>
                    </div>

                    {/* Client Secret */}
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                            Client Secret
                        </label>
                        <div className="relative">
                            <Key className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                            <input
                                type="password"
                                value={config.clientSecret}
                                onChange={(e) => setConfig({ ...config, clientSecret: e.target.value })}
                                className="w-full pl-11 pr-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-gold-400 focus:border-transparent transition-all"
                                placeholder="GOCSPX-••••••••••••••••••••"
                            />
                        </div>
                    </div>

                    {/* API Key */}
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                            API Key
                        </label>
                        <div className="relative">
                            <Key className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                            <input
                                type="text"
                                value={config.apiKey}
                                onChange={(e) => setConfig({ ...config, apiKey: e.target.value })}
                                className="w-full pl-11 pr-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-gold-400 focus:border-transparent transition-all"
                                placeholder="AIzaSy••••••••••••••••••••••••••"
                            />
                        </div>
                    </div>

                    {/* Calendar ID */}
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                            Calendar ID
                        </label>
                        <div className="relative">
                            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                            <input
                                type="text"
                                value={config.calendarId}
                                onChange={(e) => setConfig({ ...config, calendarId: e.target.value })}
                                className="w-full pl-11 pr-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-gold-400 focus:border-transparent transition-all"
                                placeholder="exemplo@group.calendar.google.com"
                            />
                        </div>
                    </div>
                </div>

                {/* Test Result */}
                {testResult && (
                    <div className={`mt-6 p-4 rounded-lg flex items-center gap-3 ${testResult === 'success'
                            ? 'bg-green-500/10 border border-green-500/50 text-green-300'
                            : 'bg-red-500/10 border border-red-500/50 text-red-300'
                        }`}>
                        {testResult === 'success' ? (
                            <>
                                <CheckCircle className="w-5 h-5" />
                                <span>Conexão testada com sucesso!</span>
                            </>
                        ) : (
                            <>
                                <AlertCircle className="w-5 h-5" />
                                <span>Erro ao testar conexão. Verifique as credenciais.</span>
                            </>
                        )}
                    </div>
                )}

                {/* Saved Message */}
                {saved && (
                    <div className="mt-6 p-4 rounded-lg bg-green-500/10 border border-green-500/50 text-green-300 flex items-center gap-3">
                        <CheckCircle className="w-5 h-5" />
                        <span>Configurações salvas com sucesso!</span>
                    </div>
                )}

                {/* Actions */}
                <div className="mt-6 flex gap-3">
                    <button
                        onClick={handleTest}
                        disabled={testing}
                        className="px-6 py-3 rounded-lg bg-blue-500/20 text-blue-300 border border-blue-500/50 hover:bg-blue-500/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {testing ? 'Testando...' : 'Testar Conexão'}
                    </button>
                    <button
                        onClick={handleSave}
                        className="px-6 py-3 rounded-lg gold-gradient text-white hover:shadow-xl hover:scale-105 transition-all"
                    >
                        Salvar Configurações
                    </button>
                </div>
            </div>
        </div>
    );
}
