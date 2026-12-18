import { useState, useMemo } from 'react';
import { Search, Star, X, MessageSquareText, Compass } from 'lucide-react';
import AudioButton from '@/components/study/AudioButton';
import ItalyCheatSheet from './ItalyCheatSheet';

export interface GuidePhrase {
  id: string;
  it: string;
  pt: string;
  context?: string;
}

export interface GuideCategory {
  slug: string;
  title: string;
  description: string;
  phrases: GuidePhrase[];
}

interface PocketGuideProps {
  categories: GuideCategory[];
  initialSavedIds: string[];
  initialTab?: 'frases' | 'cola';
}

export default function PocketGuide({
  categories,
  initialSavedIds,
  initialTab = 'frases',
}: PocketGuideProps) {
  const [activeTab, setActiveTab] = useState<'frases' | 'cola'>(initialTab);
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [savedIds, setSavedIds] = useState<Set<string>>(() => new Set(initialSavedIds));
  const [pendingIds, setPendingIds] = useState<Set<string>>(() => new Set());

  const toggleFavorite = async (phrase: GuidePhrase, categoryTitle: string) => {
    if (pendingIds.has(phrase.id)) return;

    const wasSaved = savedIds.has(phrase.id);
    setSavedIds((prev) => {
      const next = new Set(prev);
      if (wasSaved) next.delete(phrase.id);
      else next.add(phrase.id);
      return next;
    });
    setPendingIds((prev) => new Set(prev).add(phrase.id));

    try {
      const res = await fetch('/api/progress/phrases', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phraseId: phrase.id,
          italianText: phrase.it,
          portugueseText: phrase.pt,
          category: categoryTitle,
        }),
      });
      if (!res.ok) {
        // Reverte caso falhe
        setSavedIds((prev) => {
          const next = new Set(prev);
          if (wasSaved) next.add(phrase.id);
          else next.delete(phrase.id);
          return next;
        });
      }
    } catch {
      // Ignora erro de rede temporário
    } finally {
      setPendingIds((prev) => {
        const next = new Set(prev);
        next.delete(phrase.id);
        return next;
      });
    }
  };

  const filteredCategories = useMemo(() => {
    const q = query.trim().toLowerCase();

    return categories
      .filter((cat) => {
        if (selectedCategory === 'all' || selectedCategory === 'favorites') return true;
        return cat.slug === selectedCategory;
      })
      .map((cat) => {
        const matchingPhrases = cat.phrases.filter((p) => {
          if (selectedCategory === 'favorites' && !savedIds.has(p.id)) {
            return false;
          }
          if (!q) return true;
          return (
            p.it.toLowerCase().includes(q) ||
            p.pt.toLowerCase().includes(q) ||
            (p.context?.toLowerCase().includes(q) ?? false)
          );
        });
        return { ...cat, phrases: matchingPhrases };
      })
      .filter((cat) => cat.phrases.length > 0);
  }, [categories, query, savedIds, selectedCategory]);

  return (
    <div className="space-y-6">
      {/* Seletor Principal: Frases Rápidas vs. Cola Prática da Itália */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 bg-stone-200/70 p-1.5 rounded-2xl">
        <button
          type="button"
          onClick={() => setActiveTab('frases')}
          className={`flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-bold text-sm transition-all cursor-pointer ${
            activeTab === 'frases'
              ? 'bg-white text-bosco shadow-xs'
              : 'text-stone-600 hover:text-stone-900'
          }`}
        >
          <MessageSquareText className="w-4 h-4" />
          <span>Frases Rápidas com Áudio</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('cola')}
          className={`flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-bold text-sm transition-all cursor-pointer ${
            activeTab === 'cola'
              ? 'bg-white text-bosco shadow-xs'
              : 'text-stone-600 hover:text-stone-900'
          }`}
        >
          <Compass className="w-4 h-4" />
          <span>Cola Prática da Itália 🇮🇹</span>
        </button>
      </div>

      {activeTab === 'cola' ? (
        <ItalyCheatSheet />
      ) : (
        <>
          {/* Busca Instantânea */}
      <div className="relative">
        <Search className="w-5 h-5 text-stone-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar em português ou italiano (ex.: conta, banheiro, trem, água...)"
          className="w-full rounded-2xl border border-stone-300 bg-white pl-12 pr-11 py-3.5 text-base text-stone-900 placeholder:text-stone-400 shadow-xs focus:border-bosco focus:outline-none focus:ring-2 focus:ring-bosco/20 transition-all"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="Limpar busca"
            className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 rounded-full text-stone-400 hover:text-stone-700 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Pílulas de Filtro e Favoritas */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setSelectedCategory('all')}
          className={`px-3.5 py-2 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
            selectedCategory === 'all'
              ? 'bg-bosco text-white border-bosco'
              : 'bg-white text-stone-700 border-stone-200 hover:border-bosco'
          }`}
        >
          Todas
        </button>

        <button
          type="button"
          onClick={() => setSelectedCategory('favorites')}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
            selectedCategory === 'favorites'
              ? 'bg-amber-600 text-white border-amber-600'
              : 'bg-oro-soft text-amber-900 border-amber-200 hover:border-amber-500'
          }`}
        >
          <Star className="w-3.5 h-3.5 fill-current" />
          <span>Minhas Favoritas ({savedIds.size})</span>
        </button>

        {categories.map((cat) => (
          <button
            key={cat.slug}
            type="button"
            onClick={() => setSelectedCategory(cat.slug)}
            className={`px-3.5 py-2 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
              selectedCategory === cat.slug
                ? 'bg-bosco text-white border-bosco'
                : 'bg-white text-stone-700 border-stone-200 hover:border-bosco'
            }`}
          >
            {cat.title}
          </button>
        ))}
      </div>

      {/* Lista de Frases */}
      {filteredCategories.length === 0 ? (
        <div className="rounded-2xl bg-white border border-stone-200 p-8 text-center">
          <p className="font-serif text-lg font-bold text-stone-800">
            {selectedCategory === 'favorites'
              ? 'Você ainda não marcou nenhuma frase favorita ⭐'
              : 'Nenhuma frase encontrada para essa busca'}
          </p>
          <p className="text-sm text-stone-500 mt-1">
            {selectedCategory === 'favorites'
              ? 'Toque na estrelinha ao lado das frases que você mais quiser usar na Itália para fixá-las aqui!'
              : 'Tente buscar por outra palavra em português ou italiano.'}
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {filteredCategories.map((cat) => (
            <section
              key={cat.slug}
              className="rounded-2xl bg-white border border-stone-200 overflow-hidden shadow-xs"
            >
              <div className="bg-stone-50 px-5 py-3.5 border-b border-stone-200">
                <h2 className="font-serif text-lg font-bold text-stone-900">{cat.title}</h2>
                <p className="text-xs text-stone-500 mt-0.5">{cat.description}</p>
              </div>

              <div className="divide-y divide-stone-100">
                {cat.phrases.map((phrase) => {
                  const isFav = savedIds.has(phrase.id);
                  return (
                    <div
                      key={phrase.id}
                      className="p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 hover:bg-crema/40 transition-colors"
                    >
                      <div className="flex items-start gap-3">
                        <button
                          type="button"
                          onClick={() => toggleFavorite(phrase, cat.title)}
                          title={
                            isFav ? 'Remover das favoritas' : 'Salvar nas frases favoritas'
                          }
                          aria-label={
                            isFav ? 'Remover das favoritas' : 'Salvar nas frases favoritas'
                          }
                          className={`mt-1 p-1.5 rounded-lg border transition-colors cursor-pointer shrink-0 ${
                            isFav
                              ? 'bg-amber-50 border-amber-300 text-amber-600'
                              : 'bg-white border-stone-200 text-stone-400 hover:text-amber-500 hover:border-amber-300'
                          }`}
                        >
                          <Star className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
                        </button>

                        <div>
                          <p className="font-serif text-base sm:text-lg font-semibold text-bosco leading-snug">
                            {phrase.it}
                          </p>
                          <p className="text-sm text-stone-700 mt-0.5">{phrase.pt}</p>
                          {phrase.context && (
                            <span className="inline-block text-[11px] text-stone-500 mt-1">
                              💡 {phrase.context}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="shrink-0 pl-10 sm:pl-0">
                        <AudioButton text={phrase.it} compact />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
        </>
      )}
    </div>
  );
}
