import { useState, useMemo } from 'react';
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Check,
  X,
  BookMarked,
  Loader2,
} from 'lucide-react';
import AudioButton from '@/components/study/AudioButton';

export interface NotebookNote {
  id: number;
  italian_text: string;
  portuguese_text: string;
  personal_note: string;
  tag: string;
  created_at: string;
}

interface PersonalNotebookProps {
  initialNotes: NotebookNote[];
}

const AVAILABLE_TAGS = [
  'Duolingo',
  'Para a Viagem',
  'Vocabulário',
  'Expressão',
  'Regra / Dica',
] as const;

const TAG_STYLES: Record<string, string> = {
  Duolingo: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  'Para a Viagem': 'bg-bosco-soft text-bosco border-emerald-300',
  Vocabulário: 'bg-amber-50 text-amber-800 border-amber-200',
  Expressão: 'bg-purple-50 text-purple-800 border-purple-200',
  'Regra / Dica': 'bg-sky-50 text-sky-800 border-sky-200',
};

export default function PersonalNotebook({ initialNotes }: PersonalNotebookProps) {
  const [notes, setNotes] = useState<NotebookNote[]>(initialNotes);
  const [italianText, setItalianText] = useState('');
  const [portugueseText, setPortugueseText] = useState('');
  const [personalNote, setPersonalNote] = useState('');
  const [tag, setTag] = useState<string>('Duolingo');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Busca e filtro
  const [query, setQuery] = useState('');
  const [activeTag, setActiveTag] = useState<string>('Todas');

  // Edição e confirmação de exclusão
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editIt, setEditIt] = useState('');
  const [editPt, setEditPt] = useState('');
  const [editNote, setEditNote] = useState('');
  const [editTag, setEditTag] = useState('Duolingo');
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  const handleAdd = async (e: { preventDefault: () => void }) => {
    e.preventDefault();
    if (!italianText.trim() || submitting) return;

    setSubmitting(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/progress/notebook', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          italianText,
          portugueseText,
          personalNote,
          tag,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setErrorMsg(json.error ?? 'Não foi possível salvar agora.');
        return;
      }
      setNotes((prev) => [json.note, ...prev]);
      setItalianText('');
      setPortugueseText('');
      setPersonalNote('');
    } catch {
      setErrorMsg('Sem conexão no momento. Tente novamente.');
    } finally {
      setSubmitting(false);
    }
  };

  const startEditing = (note: NotebookNote) => {
    setEditingId(note.id);
    setEditIt(note.italian_text);
    setEditPt(note.portuguese_text);
    setEditNote(note.personal_note);
    setEditTag(note.tag);
    setConfirmDeleteId(null);
  };

  const saveEdit = async (id: number) => {
    if (!editIt.trim()) return;
    const res = await fetch('/api/progress/notebook', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id,
        italianText: editIt,
        portugueseText: editPt,
        personalNote: editNote,
        tag: editTag,
      }),
    });
    if (res.ok) {
      const json = await res.json();
      setNotes((prev) => prev.map((n) => (n.id === id ? json.note : n)));
      setEditingId(null);
    }
  };

  const handleDelete = async (id: number) => {
    const res = await fetch('/api/progress/notebook', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    });
    if (res.ok) {
      setNotes((prev) => prev.filter((n) => n.id !== id));
      setConfirmDeleteId(null);
    }
  };

  const filteredNotes = useMemo(() => {
    const q = query.trim().toLowerCase();
    return notes.filter((n) => {
      if (activeTag !== 'Todas' && n.tag !== activeTag) return false;
      if (!q) return true;
      return (
        n.italian_text.toLowerCase().includes(q) ||
        n.portuguese_text.toLowerCase().includes(q) ||
        n.personal_note.toLowerCase().includes(q)
      );
    });
  }, [activeTag, notes, query]);

  return (
    <div className="space-y-8">
      {/* Formulário para Nova Anotação */}
      <form
        onSubmit={handleAdd}
        className="rounded-3xl bg-white border border-stone-200/90 p-5 sm:p-7 shadow-xs space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-serif text-xl font-bold text-stone-900">
            Guardar nova palavra ou frase
          </h2>
          {italianText.trim().length >= 2 && (
            <div className="flex items-center gap-2">
              <span className="text-xs text-stone-500">Testar som:</span>
              <AudioButton text={italianText} compact />
            </div>
          )}
        </div>

        {errorMsg && (
          <div className="rounded-xl bg-terracotta-soft border border-red-200 px-4 py-2.5 text-sm text-terracotta font-medium">
            {errorMsg}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="note-it" className="block text-sm font-bold text-stone-800 mb-1.5">
              Em Italiano *
            </label>
            <input
              id="note-it"
              type="text"
              required
              value={italianText}
              onChange={(e) => setItalianText(e.target.value)}
              placeholder="Ex.: Non vedo l'ora di partire!"
              className="w-full rounded-xl border border-stone-300 bg-crema/40 px-4 py-3 text-base text-stone-900 placeholder:text-stone-400 focus:border-bosco focus:bg-white focus:outline-none focus:ring-2 focus:ring-bosco/20"
            />
          </div>

          <div>
            <label htmlFor="note-pt" className="block text-sm font-bold text-stone-800 mb-1.5">
              Significado em Português
            </label>
            <input
              id="note-pt"
              type="text"
              value={portugueseText}
              onChange={(e) => setPortugueseText(e.target.value)}
              placeholder="Ex.: Mal posso esperar para viajar!"
              className="w-full rounded-xl border border-stone-300 bg-crema/40 px-4 py-3 text-base text-stone-900 placeholder:text-stone-400 focus:border-bosco focus:bg-white focus:outline-none focus:ring-2 focus:ring-bosco/20"
            />
          </div>
        </div>

        <div>
          <label htmlFor="note-obs" className="block text-sm font-bold text-stone-800 mb-1.5">
            Dica ou contexto pessoal (opcional)
          </label>
          <input
            id="note-obs"
            type="text"
            value={personalNote}
            onChange={(e) => setPersonalNote(e.target.value)}
            placeholder="Ex.: Apareceu hoje no Duolingo! Lembrar de usar no restaurante."
            className="w-full rounded-xl border border-stone-300 bg-crema/40 px-4 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-bosco focus:bg-white focus:outline-none focus:ring-2 focus:ring-bosco/20"
          />
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-bold text-stone-500 mr-1">Etiqueta:</span>
            {AVAILABLE_TAGS.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTag(t)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
                  tag === t
                    ? 'bg-bosco text-white border-bosco'
                    : 'bg-crema text-stone-700 border-stone-200 hover:border-bosco'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <button
            type="submit"
            disabled={submitting || !italianText.trim()}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-bosco hover:bg-bosco-hover disabled:opacity-50 text-white font-bold text-sm shadow-xs transition-all cursor-pointer shrink-0"
          >
            {submitting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Plus className="w-4 h-4" />
            )}
            <span>Salvar no Caderninho</span>
          </button>
        </div>
      </form>

      {/* Busca e Filtro das Anotações Salvas */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="font-serif text-xl font-bold text-stone-900">
            Minhas Anotações ({notes.length})
          </h2>

          {notes.length > 0 && (
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar nas minhas anotações..."
                className="w-full rounded-xl border border-stone-300 bg-white pl-10 pr-4 py-2 text-sm text-stone-900 placeholder:text-stone-400 focus:border-bosco focus:outline-none"
              />
            </div>
          )}
        </div>

        {notes.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {['Todas', ...AVAILABLE_TAGS].map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setActiveTag(t)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
                  activeTag === t
                    ? 'bg-stone-800 text-white border-stone-800'
                    : 'bg-white text-stone-600 border-stone-200 hover:border-stone-400'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        )}

        {notes.length === 0 ? (
          <div className="rounded-3xl bg-white border border-stone-200 p-8 sm:p-10 text-center">
            <div className="w-12 h-12 rounded-2xl bg-bosco-soft text-bosco flex items-center justify-center mx-auto mb-3">
              <BookMarked className="w-6 h-6" />
            </div>
            <h3 className="font-serif text-lg font-bold text-stone-900">
              Seu caderninho está pronto para a primeira anotação!
            </h3>
            <p className="text-sm text-stone-600 mt-1.5 max-w-md mx-auto">
              Viu uma palavra diferente hoje no Duolingo ou lembrou de algo que quer falar na Itália? Escreva acima e ela ganhará pronúncia em áudio automaticamente!
            </p>
          </div>
        ) : filteredNotes.length === 0 ? (
          <div className="rounded-2xl bg-white border border-stone-200 p-6 text-center text-sm text-stone-600">
            Nenhuma anotação encontrada para esse filtro.
          </div>
        ) : (
          <div className="space-y-3">
            {filteredNotes.map((note) => {
              const isEditing = editingId === note.id;
              const isConfirmingDelete = confirmDeleteId === note.id;
              const badgeClass =
                TAG_STYLES[note.tag] ?? 'bg-stone-100 text-stone-700 border-stone-200';

              if (isEditing) {
                return (
                  <div
                    key={note.id}
                    className="rounded-2xl bg-white border-2 border-bosco p-5 space-y-3 shadow-xs"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        value={editIt}
                        onChange={(e) => setEditIt(e.target.value)}
                        placeholder="Em italiano"
                        className="w-full rounded-xl border border-stone-300 px-3.5 py-2 text-base font-semibold"
                      />
                      <input
                        type="text"
                        value={editPt}
                        onChange={(e) => setEditPt(e.target.value)}
                        placeholder="Significado em português"
                        className="w-full rounded-xl border border-stone-300 px-3.5 py-2 text-sm"
                      />
                    </div>
                    <input
                      type="text"
                      value={editNote}
                      onChange={(e) => setEditNote(e.target.value)}
                      placeholder="Observação pessoal"
                      className="w-full rounded-xl border border-stone-300 px-3.5 py-2 text-sm"
                    />
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <div className="flex flex-wrap gap-1">
                        {AVAILABLE_TAGS.map((t) => (
                          <button
                            key={t}
                            type="button"
                            onClick={() => setEditTag(t)}
                            className={`px-2.5 py-1 rounded-full text-xs font-bold border cursor-pointer ${
                              editTag === t
                                ? 'bg-bosco text-white border-bosco'
                                : 'bg-stone-50 text-stone-600 border-stone-200'
                            }`}
                          >
                            {t}
                          </button>
                        ))}
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-stone-300 text-xs font-bold text-stone-600 cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                          Cancelar
                        </button>
                        <button
                          type="button"
                          onClick={() => saveEdit(note.id)}
                          className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg bg-bosco text-white text-xs font-bold cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                          Salvar
                        </button>
                      </div>
                    </div>
                  </div>
                );
              }

              return (
                <div
                  key={note.id}
                  className="rounded-2xl bg-white border border-stone-200 p-4 sm:p-5 shadow-xs hover:border-bosco/40 transition-colors"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span
                          className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${badgeClass}`}
                        >
                          {note.tag}
                        </span>
                        <span className="text-[11px] text-stone-400">
                          {new Date(note.created_at).toLocaleDateString('pt-BR')}
                        </span>
                      </div>

                      <p className="font-serif text-lg sm:text-xl font-bold text-bosco leading-snug">
                        {note.italian_text}
                      </p>

                      {note.portuguese_text && (
                        <p className="text-sm sm:text-base text-stone-700 font-medium">
                          {note.portuguese_text}
                        </p>
                      )}

                      {note.personal_note && (
                        <p className="text-xs text-stone-500 pt-1">
                          📝 {note.personal_note}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0 pt-1 sm:pt-0">
                      <AudioButton text={note.italian_text} compact />

                      <button
                        type="button"
                        onClick={() => startEditing(note)}
                        title="Editar anotação"
                        className="p-2 rounded-lg border border-stone-200 text-stone-500 hover:text-bosco hover:border-bosco transition-colors cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>

                      {isConfirmingDelete ? (
                        <div className="inline-flex items-center gap-1 bg-terracotta-soft border border-red-200 rounded-lg px-2 py-1">
                          <span className="text-xs font-bold text-terracotta mr-1">Apagar?</span>
                          <button
                            type="button"
                            onClick={() => handleDelete(note.id)}
                            className="px-2 py-0.5 rounded bg-terracotta text-white text-xs font-bold cursor-pointer"
                          >
                            Sim
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-2 py-0.5 rounded bg-white text-stone-600 text-xs font-bold border border-stone-200 cursor-pointer"
                          >
                            Não
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(note.id)}
                          title="Excluir anotação"
                          className="p-2 rounded-lg border border-stone-200 text-stone-400 hover:text-terracotta hover:border-red-300 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
