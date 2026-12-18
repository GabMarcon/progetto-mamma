import type { ReactNode } from 'react';
import { Sparkles } from 'lucide-react';

interface GoldenTipProps {
  title?: string;
  children: ReactNode;
}

export default function GoldenTip({ title = 'Dica de Ouro para Adriana', children }: GoldenTipProps) {
  return (
    <aside className="my-6 rounded-2xl border border-amber-300/80 bg-oro-soft p-5 shadow-xs">
      <div className="flex items-center gap-2 text-oro font-bold text-sm uppercase tracking-wide mb-2">
        <Sparkles className="w-4 h-4 shrink-0" />
        <span>{title}</span>
      </div>
      <div className="text-stone-800 text-base leading-relaxed [&>p:last-child]:mb-0">
        {children}
      </div>
    </aside>
  );
}
