'use client';

import { useState, useEffect } from 'react';
import { MapPin, Save, ToggleLeft, ToggleRight } from 'lucide-react';

export default function LocationPage() {
    const [presencialEnabled, setPresencialEnabled] = useState(true);
    const [address, setAddress] = useState('Rua Exemplo, 123 - Centro, São Paulo - SP');
    const [saved, setSaved] = useState(false);

    const handleSave = () => {
        // In production, save to API
        console.log('Saving location config:', { presencialEnabled, address });
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold text-white mb-2 font-serif">
                    Gerenciar Localização
                </h1>
                <p className="text-gray-400">
                    Configure o endereço para reuniões presenciais e ative/desative esta opção
                </p>
            </div>

            {/* Enable/Disable Presencial */}
            <div className="glass-effect rounded-xl p-6">
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h2 className="text-xl font-bold text-white mb-2 font-serif">
                            Reuniões Presenciais
                        </h2>
                        <p className="text-gray-400 text-sm">
                            Ative ou desative a opção de agendamento presencial
                        </p>
                    </div>
                    <button
                        onClick={() => setPresencialEnabled(!presencialEnabled)}
                        className={`p-2 rounded-lg transition-all ${presencialEnabled
                                ? 'bg-green-500/20 text-green-300'
                                : 'bg-gray-500/20 text-gray-400'
                            }`}
                    >
                        {presencialEnabled ? (
                            <ToggleRight className="w-12 h-12" />
                        ) : (
                            <ToggleLeft className="w-12 h-12" />
                        )}
                    </button>
                </div>

                <div className={`p-4 rounded-lg border ${presencialEnabled
                        ? 'bg-green-500/10 border-green-500/30'
                        : 'bg-gray-500/10 border-gray-500/30'
                    }`}>
                    <p className={`text-sm ${presencialEnabled ? 'text-green-300' : 'text-gray-400'
                        }`}>
                        {presencialEnabled
                            ? '✓ Reuniões presenciais estão ATIVADAS. Os usuários podem escolher esta opção ao agendar.'
                            : '✗ Reuniões presenciais estão DESATIVADAS. Apenas videoconferências estão disponíveis.'
                        }
                    </p>
                </div>
            </div>

            {/* Address Configuration */}
            <div className="glass-effect rounded-xl p-6">
                <div className="flex items-center gap-2 mb-6">
                    <MapPin className="w-6 h-6 text-gold-400" />
                    <h2 className="text-xl font-bold text-white font-serif">
                        Endereço do Escritório
                    </h2>
                </div>

                <div className="space-y-4">
                    <div>
                        <label className="block text-white font-semibold mb-2 text-sm">
                            Endereço Completo
                        </label>
                        <textarea
                            value={address}
                            onChange={(e) => setAddress(e.target.value)}
                            rows={3}
                            className="w-full px-4 py-3 rounded-lg bg-white/10 border border-white/20 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-gold-400 resize-none"
                            placeholder="Rua, número, complemento, bairro, cidade - estado"
                        />
                        <p className="text-gray-400 text-xs mt-2">
                            Este endereço será enviado por email aos usuários que agendarem reuniões presenciais
                        </p>
                    </div>

                    {/* Preview */}
                    <div className="bg-white/5 rounded-lg p-4 border border-white/10">
                        <p className="text-gray-400 text-xs mb-2">Pré-visualização:</p>
                        <div className="flex items-start gap-2">
                            <MapPin className="w-5 h-5 text-gold-400 flex-shrink-0 mt-0.5" />
                            <p className="text-white">{address || 'Nenhum endereço configurado'}</p>
                        </div>
                    </div>

                    {/* Google Maps Link */}
                    {address && (
                        <div className="bg-blue-500/10 rounded-lg p-4 border border-blue-500/30">
                            <p className="text-blue-300 text-sm mb-2">
                                <strong>Link do Google Maps:</strong>
                            </p>
                            <a
                                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-blue-400 hover:text-blue-300 text-sm underline break-all"
                            >
                                {`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`}
                            </a>
                            <p className="text-gray-400 text-xs mt-2">
                                Este link será incluído automaticamente nos emails de confirmação
                            </p>
                        </div>
                    )}
                </div>
            </div>

            {/* Additional Settings */}
            <div className="glass-effect rounded-xl p-6">
                <h2 className="text-xl font-bold text-white mb-4 font-serif">
                    Configurações Adicionais
                </h2>

                <div className="space-y-4">
                    <div>
                        <label className="block text-white font-semibold mb-2 text-sm">
                            Instruções Especiais (Opcional)
                        </label>
                        <textarea
                            rows={3}
                            className="w-full px-4 py-3 rounded-lg bg-white/10 border border-white/20 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-gold-400 resize-none"
                            placeholder="Ex: Estacionamento disponível no subsolo. Favor chegar 10 minutos antes."
                        />
                        <p className="text-gray-400 text-xs mt-2">
                            Estas instruções serão incluídas no email de confirmação
                        </p>
                    </div>
                </div>
            </div>

            {/* Save Button */}
            <div className="flex justify-end">
                <button
                    onClick={handleSave}
                    className={`px-8 py-4 rounded-lg font-bold flex items-center gap-2 transition-all ${saved
                            ? 'bg-green-500/20 text-green-300 border-2 border-green-500/50'
                            : 'bg-gradient-to-r from-gold-500 to-gold-600 text-white hover:scale-105'
                        }`}
                >
                    {saved ? (
                        <>
                            <Save className="w-5 h-5" />
                            Salvo com Sucesso!
                        </>
                    ) : (
                        <>
                            <Save className="w-5 h-5" />
                            Salvar Configurações
                        </>
                    )}
                </button>
            </div>

            {/* Info Box */}
            <div className="bg-blue-500/10 rounded-xl p-6 border border-blue-500/30">
                <h3 className="text-white font-bold mb-2">💡 Dica</h3>
                <p className="text-blue-300 text-sm">
                    Quando você desativa as reuniões presenciais, os usuários só poderão agendar videoconferências.
                    Isso é útil quando você está viajando ou trabalhando remotamente.
                </p>
            </div>
        </div>
    );
}
