'use client';

import { Video, MapPin } from 'lucide-react';
import { MeetingModality } from '@/lib/types';

interface MeetingModalitySelectorProps {
    selected: MeetingModality | null;
    onSelect: (modality: MeetingModality) => void;
    presencialEnabled: boolean;
    presencialAddress: string;
}

export default function MeetingModalitySelector({
    selected,
    onSelect,
    presencialEnabled,
    presencialAddress,
}: MeetingModalitySelectorProps) {
    return (
        <div className="space-y-4">
            <h3 className="text-lg font-bold text-white mb-4">
                Escolha a Modalidade
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Video Option */}
                <button
                    onClick={() => onSelect('video')}
                    className={`p-6 rounded-xl border-2 transition-all text-left ${selected === 'video'
                            ? 'bg-gold-500/20 border-gold-400 scale-105'
                            : 'bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20'
                        }`}
                >
                    <div className="flex items-start gap-4">
                        <div className={`p-3 rounded-lg ${selected === 'video' ? 'bg-gold-500' : 'bg-blue-500/20'
                            }`}>
                            <Video className={`w-6 h-6 ${selected === 'video' ? 'text-white' : 'text-blue-400'
                                }`} />
                        </div>
                        <div className="flex-1">
                            <h4 className="text-lg font-bold text-white mb-2">
                                Videoconferência
                            </h4>
                            <p className="text-sm text-gray-400 mb-3">
                                Reunião online via Google Meet
                            </p>
                            <div className="flex items-center gap-2 text-xs text-gray-500">
                                <span className="px-2 py-1 rounded bg-blue-500/10 text-blue-300">
                                    Link enviado por email
                                </span>
                            </div>
                        </div>
                    </div>
                </button>

                {/* Presencial Option */}
                <button
                    onClick={() => presencialEnabled && onSelect('presencial')}
                    disabled={!presencialEnabled}
                    className={`p-6 rounded-xl border-2 transition-all text-left ${!presencialEnabled
                            ? 'opacity-50 cursor-not-allowed bg-white/5 border-white/10'
                            : selected === 'presencial'
                                ? 'bg-gold-500/20 border-gold-400 scale-105'
                                : 'bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20'
                        }`}
                >
                    <div className="flex items-start gap-4">
                        <div className={`p-3 rounded-lg ${selected === 'presencial' ? 'bg-gold-500' : 'bg-green-500/20'
                            }`}>
                            <MapPin className={`w-6 h-6 ${selected === 'presencial' ? 'text-white' : 'text-green-400'
                                }`} />
                        </div>
                        <div className="flex-1">
                            <h4 className="text-lg font-bold text-white mb-2">
                                Presencial
                            </h4>
                            <p className="text-sm text-gray-400 mb-3">
                                Reunião no escritório
                            </p>
                            {presencialEnabled ? (
                                <div className="text-xs text-gray-500">
                                    <div className="flex items-start gap-1">
                                        <MapPin className="w-3 h-3 mt-0.5 flex-shrink-0" />
                                        <span>{presencialAddress}</span>
                                    </div>
                                </div>
                            ) : (
                                <div className="text-xs text-red-400">
                                    Temporariamente indisponível
                                </div>
                            )}
                        </div>
                    </div>
                </button>
            </div>

            {/* Selected modality info */}
            {selected && (
                <div className="mt-4 p-4 rounded-lg bg-blue-500/10 border border-blue-500/30">
                    <p className="text-sm text-blue-300">
                        {selected === 'video' ? (
                            <>
                                <strong>✓ Videoconferência selecionada:</strong> Você receberá o link do Google Meet por email após a confirmação.
                            </>
                        ) : (
                            <>
                                <strong>✓ Reunião presencial selecionada:</strong> O endereço será enviado por email após a confirmação.
                            </>
                        )}
                    </p>
                </div>
            )}
        </div>
    );
}
