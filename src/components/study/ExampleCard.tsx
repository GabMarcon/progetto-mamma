import AudioButton from './AudioButton';

interface ExampleCardProps {
  it: string;
  pt: string;
  note?: string;
}

export default function ExampleCard({ it, pt, note }: ExampleCardProps) {
  return (
    <div className="my-4 rounded-xl border border-stone-200/90 bg-white p-4 sm:p-5 shadow-xs transition-colors hover:border-bosco/30">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="space-y-1">
          <p className="font-serif text-lg sm:text-xl font-semibold text-bosco leading-snug">
            “{it}”
          </p>
          <p className="text-sm sm:text-base text-stone-600">{pt}</p>
          {note && (
            <p className="text-xs font-medium text-amber-800 bg-amber-50 inline-block px-2.5 py-0.5 rounded-md mt-1">
              {note}
            </p>
          )}
        </div>
        <div className="shrink-0">
          <AudioButton text={it} />
        </div>
      </div>
    </div>
  );
}
