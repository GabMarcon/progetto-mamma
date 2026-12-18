import { useState, useEffect } from 'react';
import { CheckCircle2, Circle, Loader2 } from 'lucide-react';

interface LessonCompleteButtonProps {
  track: 'grammatica' | 'viaggio';
  lessonSlug: string;
  initialCompleted: boolean;
}

export default function LessonCompleteButton({
  track,
  lessonSlug,
  initialCompleted,
}: LessonCompleteButtonProps) {
  const [completed, setCompleted] = useState(initialCompleted);
  const [loading, setLoading] = useState(false);

  // Registra acesso à lição ("Continuar de onde parou")
  useEffect(() => {
    fetch('/api/progress/lesson', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ track, lessonSlug }),
    }).catch(() => {});
  }, [track, lessonSlug]);

  const handleToggle = async () => {
    if (loading) return;
    const nextState = !completed;
    setLoading(true);
    try {
      const res = await fetch('/api/progress/lesson', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ track, lessonSlug, completed: nextState }),
      });
      if (res.ok) {
        setCompleted(nextState);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      disabled={loading}
      className={`inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-bold text-sm border transition-all cursor-pointer ${
        completed
          ? 'bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100'
          : 'bg-white text-stone-800 border-stone-300 hover:border-bosco hover:text-bosco'
      }`}
    >
      {loading ? (
        <Loader2 className="w-4 h-4 animate-spin" />
      ) : completed ? (
        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
      ) : (
        <Circle className="w-4 h-4 text-stone-400" />
      )}
      <span>{completed ? 'Lição concluída ✓' : 'Marcar como concluída'}</span>
    </button>
  );
}
