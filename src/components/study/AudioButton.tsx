import React, { useState, useEffect } from 'react';
import { Volume2, Turtle } from 'lucide-react';
import { speakItalian, isSpeechSupported, type SpeechSpeed } from '@/lib/speech';

interface AudioButtonProps {
  text: string;
  compact?: boolean;
  className?: string;
}

export default function AudioButton({ text, compact = false, className = '' }: AudioButtonProps) {
  const [supported, setSupported] = useState(true);
  const [activeSpeed, setActiveSpeed] = useState<SpeechSpeed | null>(null);

  useEffect(() => {
    setSupported(isSpeechSupported());
    if (isSpeechSupported()) {
      // Pré-carrega lista de vozes no Chrome/Windows
      window.speechSynthesis.getVoices();
    }
  }, []);

  if (!supported) return null;

  const handlePlay = (speed: SpeechSpeed, e: React.MouseEvent) => {
    e.stopPropagation();
    speakItalian(text, speed, {
      onStart: () => setActiveSpeed(speed),
      onEnd: () => setActiveSpeed(null),
      onError: () => setActiveSpeed(null),
    });
  };

  return (
    <span className={`inline-flex items-center gap-1.5 ${className}`}>
      <button
        type="button"
        onClick={(e) => handlePlay('normal', e)}
        title="Ouvir pronúncia em italiano (velocidade normal)"
        aria-label={`Ouvir em italiano: ${text}`}
        className={`inline-flex items-center gap-1.5 rounded-full border font-medium transition-all cursor-pointer ${
          compact ? 'px-2.5 py-1 text-xs' : 'px-3 py-1.5 text-xs sm:text-sm'
        } ${
          activeSpeed === 'normal'
            ? 'bg-bosco text-white border-bosco shadow-sm scale-[0.98]'
            : 'bg-white text-bosco border-stone-200 hover:border-bosco hover:bg-bosco-soft'
        }`}
      >
        <Volume2 className={compact ? 'w-3.5 h-3.5' : 'w-4 h-4'} />
        <span>{compact ? 'Ouvir' : 'Ouvir'}</span>
      </button>

      <button
        type="button"
        onClick={(e) => handlePlay('slow', e)}
        title="Ouvir devagar para captar cada sílaba"
        aria-label={`Ouvir devagar em italiano: ${text}`}
        className={`inline-flex items-center gap-1 rounded-full border font-medium transition-all cursor-pointer ${
          compact ? 'px-2 py-1 text-xs' : 'px-2.5 py-1.5 text-xs sm:text-sm'
        } ${
          activeSpeed === 'slow'
            ? 'bg-amber-700 text-white border-amber-700 shadow-sm scale-[0.98]'
            : 'bg-white text-stone-600 border-stone-200 hover:border-amber-600 hover:text-amber-800 hover:bg-amber-50'
        }`}
      >
        <Turtle className={compact ? 'w-3.5 h-3.5' : 'w-4 h-4'} />
        {!compact && <span className="hidden sm:inline">Lento</span>}
      </button>
    </span>
  );
}
