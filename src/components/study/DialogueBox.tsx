import AudioButton from './AudioButton';

export interface DialogueLine {
  speaker: string;
  role?: 'adriana' | 'local';
  it: string;
  pt: string;
}

interface DialogueBoxProps {
  title?: string;
  location?: string;
  lines: DialogueLine[];
}

export default function DialogueBox({ title = 'Diálogo na Prática', location, lines }: DialogueBoxProps) {
  return (
    <div className="my-6 rounded-2xl border border-stone-200 bg-white overflow-hidden shadow-xs">
      <div className="bg-stone-100/80 px-5 py-3 border-b border-stone-200 flex flex-wrap items-center justify-between gap-2">
        <span className="font-bold text-sm text-bosco uppercase tracking-wide">{title}</span>
        {location && (
          <span className="text-xs font-medium text-stone-600 bg-white px-2.5 py-1 rounded-full border border-stone-200">
            📍 {location}
          </span>
        )}
      </div>

      <div className="divide-y divide-stone-100 p-4 sm:p-5 space-y-3">
        {lines.map((line, index) => {
          const isAdriana = line.role === 'adriana' || line.speaker.toLowerCase().includes('adriana');
          return (
            <div
              key={index}
              className={`pt-3 first:pt-0 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 ${
                isAdriana ? 'bg-bosco-soft/40 -mx-2 px-3 py-2.5 rounded-xl' : ''
              }`}
            >
              <div className="space-y-1">
                <span
                  className={`inline-block text-xs font-bold uppercase tracking-wider ${
                    isAdriana ? 'text-bosco' : 'text-terracotta'
                  }`}
                >
                  {line.speaker}
                </span>
                <p className="font-serif text-base sm:text-lg font-semibold text-stone-900">
                  {line.it}
                </p>
                <p className="text-sm text-stone-600">{line.pt}</p>
              </div>
              <div className="shrink-0 pt-0.5">
                <AudioButton text={line.it} compact />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
