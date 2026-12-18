import { useState, useEffect, useMemo, useCallback } from 'react';
import confetti from 'canvas-confetti';
import {
  CheckCircle2,
  XCircle,
  ArrowRight,
  RotateCcw,
  Headphones,
  Lightbulb,
  Trophy,
  Eraser,
} from 'lucide-react';
import AudioButton from '@/components/study/AudioButton';
import { speakItalian, stopItalianSpeech } from '@/lib/speech';

export type EngineQuestion =
  | {
      id: string;
      quizSlug?: string;
      quizTitle?: string;
      consecutiveCorrect?: number;
      type: 'multiple_choice';
      prompt: string;
      italianAudio?: string;
      options: string[];
      answer: string;
      explanation: string;
    }
  | {
      id: string;
      quizSlug?: string;
      quizTitle?: string;
      consecutiveCorrect?: number;
      type: 'word_order';
      promptPt: string;
      words: string[];
      answerIt: string;
      explanation: string;
    }
  | {
      id: string;
      quizSlug?: string;
      quizTitle?: string;
      consecutiveCorrect?: number;
      type: 'dialogue';
      context: string;
      speakerName: string;
      speakerLineIt: string;
      speakerLinePt: string;
      options: string[];
      answer: string;
      explanation: string;
    }
  | {
      id: string;
      quizSlug?: string;
      quizTitle?: string;
      consecutiveCorrect?: number;
      type: 'listening';
      prompt: string;
      audioTextIt: string;
      transcriptPt: string;
      options: string[];
      answer: string;
      explanation: string;
    };

interface ExerciseEngineProps {
  mode: 'quiz' | 'review';
  quizSlug: string;
  title: string;
  backHref: string;
  backLabel: string;
  lessonHref?: string;
  nextStepHref?: string;
  nextStepLabel?: string;
  initialSeed?: number;
  questions: EngineQuestion[];
}

function seededShuffle<T>(items: T[], seedStr: string, avoidExactOrder = false): { item: T; idx: number }[] {
  const indexed = items.map((item, idx) => ({ item, idx }));
  let seed = 2166136261;
  for (let i = 0; i < seedStr.length; i++) {
    seed ^= seedStr.charCodeAt(i);
    seed = Math.imul(seed, 16777619) >>> 0;
  }
  for (let i = indexed.length - 1; i > 0; i--) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const j = seed % (i + 1);
    const tmp = indexed[i];
    indexed[i] = indexed[j];
    indexed[j] = tmp;
  }
  if (avoidExactOrder && indexed.length > 1 && indexed.every((entry, i) => entry.idx === i)) {
    const tmp = indexed[0];
    indexed[0] = indexed[1];
    indexed[1] = tmp;
  }
  return indexed;
}

export default function ExerciseEngine({
  mode,
  quizSlug,
  title,
  backHref,
  backLabel,
  lessonHref,
  nextStepHref,
  nextStepLabel,
  initialSeed = 1,
  questions,
}: ExerciseEngineProps) {
  const [attemptSeed, setAttemptSeed] = useState(initialSeed);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [statuses, setStatuses] = useState<('pending' | 'correct' | 'incorrect')[]>(() =>
    questions.map(() => 'pending')
  );
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [pickedWordIndices, setPickedWordIndices] = useState<number[]>([]);
  const [answered, setAnswered] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [finished, setFinished] = useState(false);
  const [displayScore, setDisplayScore] = useState(0);
  const [saving, setSaving] = useState(false);
  const [masteredInSession, setMasteredInSession] = useState(0);

  const currentQuestion = questions[currentIndex];

  const displayedOptions = useMemo(() => {
    if (!currentQuestion || currentQuestion.type === 'word_order') return [];
    return seededShuffle(
      currentQuestion.options,
      `${currentQuestion.id}::opt::${attemptSeed}`
    ).map((entry) => entry.item);
  }, [attemptSeed, currentQuestion]);

  const shuffledWordPool = useMemo(() => {
    if (!currentQuestion || currentQuestion.type !== 'word_order') return [];
    return seededShuffle(
      currentQuestion.words,
      `${currentQuestion.id}::words::${attemptSeed}`,
      true
    ).map((entry) => ({ word: entry.item, idx: entry.idx }));
  }, [attemptSeed, currentQuestion]);

  const currentAudioText = useMemo(() => {
    if (!currentQuestion) return '';
    if (currentQuestion.type === 'listening') return currentQuestion.audioTextIt;
    if (currentQuestion.type === 'dialogue') return currentQuestion.speakerLineIt;
    if (currentQuestion.type === 'word_order') return currentQuestion.answerIt;
    return currentQuestion.italianAudio ?? '';
  }, [currentQuestion]);

  const recordAnswer = useCallback(
    async (correct: boolean) => {
      setAnswered(true);
      setIsCorrect(correct);
      setStatuses((prev) => {
        const copy = [...prev];
        copy[currentIndex] = correct ? 'correct' : 'incorrect';
        return copy;
      });

      if (mode === 'review' && currentQuestion) {
        const originSlug = currentQuestion.quizSlug ?? quizSlug;
        if (correct && (currentQuestion.consecutiveCorrect ?? 0) + 1 >= 2) {
          setMasteredInSession((m) => m + 1);
        }
        fetch('/api/progress/review', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            quizSlug: originSlug,
            questionId: currentQuestion.id,
            correct,
          }),
        }).catch(() => {});
      }
    },
    [currentIndex, currentQuestion, mode, quizSlug]
  );

  const handleSelectOption = useCallback(
    (option: string) => {
      if (answered || !currentQuestion || currentQuestion.type === 'word_order') return;
      setSelectedOption(option);
      recordAnswer(option === currentQuestion.answer);
    },
    [answered, currentQuestion, recordAnswer]
  );

  const handleVerifyWordOrder = useCallback(() => {
    if (answered || !currentQuestion || currentQuestion.type !== 'word_order') return;
    if (pickedWordIndices.length === 0) return;

    const assembled = pickedWordIndices
      .map((poolIdx) => shuffledWordPool[poolIdx]?.word ?? '')
      .join(' ')
      .trim();

    const normalize = (s: string) => s.replace(/\s+/g, ' ').trim().toLowerCase();
    const correct = normalize(assembled) === normalize(currentQuestion.answerIt);
    recordAnswer(correct);
  }, [answered, currentQuestion, pickedWordIndices, recordAnswer, shuffledWordPool]);

  const finishSession = useCallback(
    async (finalStatuses: ('pending' | 'correct' | 'incorrect')[]) => {
      stopItalianSpeech();
      const finalScore = finalStatuses.filter((s) => s === 'correct').length;
      setFinished(true);

      // Animação suave do contador de pontos
      if (finalScore === 0) {
        setDisplayScore(0);
      } else {
        let count = 0;
        const timer = window.setInterval(() => {
          count += 1;
          setDisplayScore(count);
          if (count >= finalScore) {
            window.clearInterval(timer);
          }
        }, 70);
      }

      if (finalScore / questions.length >= 0.8) {
        window.setTimeout(() => {
          confetti({ particleCount: 140, spread: 85, origin: { y: 0.6 } });
        }, 200);
      }

      if (mode === 'quiz') {
        setSaving(true);
        try {
          const results = questions.map((q, idx) => ({
            questionId: q.id,
            quizSlug: q.quizSlug ?? quizSlug,
            correct: finalStatuses[idx] === 'correct',
          }));
          await fetch('/api/progress/quiz', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              quizSlug,
              score: finalScore,
              totalQuestions: questions.length,
              results,
            }),
          });
        } catch {
          // Falha silenciosa offline
        } finally {
          setSaving(false);
        }
      }
    },
    [mode, questions, quizSlug]
  );

  const handleNext = useCallback(() => {
    stopItalianSpeech();
    if (currentIndex + 1 < questions.length) {
      setCurrentIndex((i) => i + 1);
      setSelectedOption(null);
      setPickedWordIndices([]);
      setAnswered(false);
      setIsCorrect(false);
    } else {
      finishSession(statuses);
    }
  }, [currentIndex, finishSession, questions.length, statuses]);

  // Atalhos de teclado confortáveis para uso no Notebook
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (finished || !currentQuestion) return;
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      if (!answered && currentQuestion.type !== 'word_order') {
        const num = Number.parseInt(e.key, 10);
        if (num >= 1 && num <= displayedOptions.length) {
          e.preventDefault();
          handleSelectOption(displayedOptions[num - 1]);
          return;
        }
      }

      if (e.key === 'Enter') {
        if (answered) {
          e.preventDefault();
          handleNext();
        } else if (
          currentQuestion.type === 'word_order' &&
          pickedWordIndices.length > 0
        ) {
          e.preventDefault();
          handleVerifyWordOrder();
        }
      }

      if ((e.key === 'r' || e.key === 'R') && currentAudioText) {
        if (
          currentQuestion.type === 'listening' ||
          currentQuestion.type === 'dialogue' ||
          answered
        ) {
          e.preventDefault();
          speakItalian(currentAudioText, 'normal');
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    answered,
    currentAudioText,
    currentQuestion,
    displayedOptions,
    finished,
    handleNext,
    handleSelectOption,
    handleVerifyWordOrder,
    pickedWordIndices.length,
  ]);

  const handleRestart = () => {
    setAttemptSeed(Math.floor(Math.random() * 1_000_000) + 1);
    setCurrentIndex(0);
    setStatuses(questions.map(() => 'pending'));
    setSelectedOption(null);
    setPickedWordIndices([]);
    setAnswered(false);
    setIsCorrect(false);
    setFinished(false);
    setDisplayScore(0);
    setMasteredInSession(0);
  };

  if (finished) {
    const finalScore = statuses.filter((s) => s === 'correct').length;
    const ratio = finalScore / questions.length;
    const wrongCount = questions.length - finalScore;

    return (
      <div className="rounded-3xl bg-white border border-stone-200/90 p-7 sm:p-10 shadow-sm text-center animate-fade-in">
        <div className="w-16 h-16 rounded-2xl bg-bosco-soft text-bosco flex items-center justify-center mx-auto mb-5">
          <Trophy className="w-8 h-8" />
        </div>

        <span className="text-xs font-bold uppercase tracking-widest text-bosco">
          {mode === 'review' ? 'Sessão de Revisão Concluída' : 'Prática Finalizada'}
        </span>
        <h2 className="font-serif text-3xl font-bold text-stone-900 mt-1">
          {ratio >= 0.8
            ? 'Bravissima, Adriana! 🎉'
            : ratio >= 0.5
            ? 'Ottimo lavoro, Adriana!'
            : 'Buon allenamento! Cada passo conta.'}
        </h2>

        <p className="text-lg text-stone-700 font-semibold mt-4">
          Você acertou{' '}
          <span className="text-bosco font-extrabold text-2xl">{displayScore}</span> de{' '}
          <span className="font-bold">{questions.length}</span> questões.
        </p>

        {mode === 'quiz' && wrongCount > 0 && (
          <p className="text-sm text-stone-600 bg-oro-soft border border-amber-200 rounded-xl px-4 py-3 max-w-md mx-auto mt-4">
            💡 {wrongCount === 1 ? 'A questão que você errou foi salva' : `As ${wrongCount} questões que você errou foram salvas`}{' '}
            no seu <strong>Caderno de Revisão</strong> para praticar depois!
          </p>
        )}

        {mode === 'review' && masteredInSession > 0 && (
          <p className="text-sm text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3 max-w-md mx-auto mt-4">
            ✨ Você dominou <strong>{masteredInSession}</strong>{' '}
            {masteredInSession === 1 ? 'item' : 'itens'} (2 acertos seguidos) e {masteredInSession === 1 ? 'ele saiu' : 'eles saíram'} da fila pendente!
          </p>
        )}

        {saving && (
          <p className="text-xs text-stone-400 mt-3">Salvando progresso na nuvem...</p>
        )}

        <div className="mt-8 flex flex-col items-center justify-center gap-3">
          {nextStepHref && nextStepLabel && mode === 'quiz' && (
            <a
              href={nextStepHref}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-4 rounded-2xl bg-bosco text-white font-bold text-base hover:bg-bosco-hover shadow-sm transition-all"
            >
              <span>{nextStepLabel}</span>
              <ArrowRight className="w-5 h-5" />
            </a>
          )}

          <div className="flex flex-col sm:flex-row flex-wrap items-center justify-center gap-2.5 w-full">
            {mode === 'quiz' ? (
              <button
                type="button"
                onClick={handleRestart}
                className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-bold text-sm transition-colors cursor-pointer ${
                  nextStepHref
                    ? 'border border-stone-300 text-stone-700 hover:border-bosco hover:text-bosco bg-white'
                    : 'bg-bosco text-white hover:bg-bosco-hover'
                }`}
              >
                <RotateCcw className="w-4 h-4" />
                <span>Refazer este Quiz</span>
              </button>
            ) : (
              <a
                href="/praticare/revisao"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-bosco text-white font-bold text-sm hover:bg-bosco-hover transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Atualizar Caderno de Revisão</span>
              </a>
            )}

            {wrongCount > 0 && mode === 'quiz' && (
              <a
                href="/praticare/revisao"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-terracotta-soft text-terracotta font-bold text-sm hover:bg-red-100 transition-colors"
              >
                <span>Ir ao Caderno de Revisão</span>
              </a>
            )}

            {lessonHref && (
              <a
                href={lessonHref}
                className="w-full sm:w-auto inline-flex items-center justify-center px-5 py-3 rounded-xl border border-stone-300 text-stone-700 font-bold text-sm hover:border-bosco hover:text-bosco transition-colors"
              >
                Rever Lição Teórica
              </a>
            )}

            <a
              href={backHref}
              className="w-full sm:w-auto inline-flex items-center justify-center px-4 py-3 rounded-xl text-stone-600 font-semibold text-sm hover:text-bosco transition-colors"
            >
              {backLabel}
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-3xl bg-white border border-stone-200/90 p-5 sm:p-8 shadow-sm">
      {/* Cabeçalho e Barra de Progresso Segmentada */}
      <div className="mb-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-bosco block">
              {currentQuestion.quizTitle ?? title}
            </span>
            <span className="text-xs text-stone-500 font-medium">
              Questão {currentIndex + 1} de {questions.length}
            </span>
          </div>

          <span className="hidden lg:inline-block text-[11px] text-stone-400 font-medium">
            Dica no notebook: teclas 1–4 escolhem • Enter avança
          </span>
        </div>

        <div className="flex w-full h-2.5 gap-1.5 rounded-full overflow-hidden">
          {statuses.map((st, idx) => (
            <div
              key={idx}
              className={`flex-1 rounded-full transition-colors duration-300 ${
                st === 'correct'
                  ? 'bg-emerald-500'
                  : st === 'incorrect'
                  ? 'bg-red-500'
                  : idx === currentIndex
                  ? 'bg-bosco/40'
                  : 'bg-stone-200'
              }`}
            />
          ))}
        </div>
      </div>

      {/* CORPO DA QUESTÃO POR FORMATO */}
      {currentQuestion.type === 'dialogue' && (
        <div className="mb-6 space-y-4">
          <div className="rounded-2xl bg-crema border border-stone-200 p-4 sm:p-5">
            <span className="inline-block text-xs font-bold text-stone-600 bg-white px-2.5 py-1 rounded-full border border-stone-200 mb-3">
              📍 {currentQuestion.context}
            </span>
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-terracotta block">
                  {currentQuestion.speakerName} diz:
                </span>
                <p className="font-serif text-lg sm:text-xl font-bold text-stone-900 mt-1">
                  “{currentQuestion.speakerLineIt}”
                </p>
                <p className="text-sm text-stone-600 mt-1">{currentQuestion.speakerLinePt}</p>
              </div>
              <AudioButton text={currentQuestion.speakerLineIt} />
            </div>
          </div>
          <h2 className="text-base sm:text-lg font-bold text-stone-900">
            Qual é a melhor resposta da Adriana nesta situação?
          </h2>
        </div>
      )}

      {currentQuestion.type === 'listening' && (
        <div className="mb-6 space-y-4">
          <h2 className="text-lg sm:text-xl font-bold text-stone-900">{currentQuestion.prompt}</h2>
          <div className="rounded-2xl bg-bosco-soft/60 border border-emerald-200 p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-bosco text-white flex items-center justify-center shrink-0">
                <Headphones className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-bosco">Treino de Ouvido</p>
                <p className="text-xs text-stone-600">
                  Ouça o áudio em italiano quantas vezes quiser antes de responder.
                </p>
              </div>
            </div>
            <AudioButton text={currentQuestion.audioTextIt} />
          </div>

          {answered && (
            <div className="rounded-xl bg-stone-50 border border-stone-200 px-4 py-3 text-sm">
              <p className="font-serif font-bold text-bosco">
                Transcrição: “{currentQuestion.audioTextIt}”
              </p>
              <p className="text-stone-600 mt-0.5">Tradução: {currentQuestion.transcriptPt}</p>
            </div>
          )}
        </div>
      )}

      {currentQuestion.type === 'multiple_choice' && (
        <div className="mb-6">
          <h2 className="font-serif text-xl sm:text-2xl font-bold text-stone-900 leading-snug">
            {currentQuestion.prompt}
          </h2>
        </div>
      )}

      {/* OPÇÕES PARA MULTIPLE_CHOICE, DIALOGUE E LISTENING */}
      {currentQuestion.type !== 'word_order' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {displayedOptions.map((option, idx) => {
            const isThisCorrect = option === currentQuestion.answer;
            const isThisSelected = option === selectedOption;

            let btnStyle =
              'bg-white border-stone-200 text-stone-800 hover:border-bosco hover:bg-bosco-soft/30';
            if (answered) {
              if (isThisCorrect) {
                btnStyle = 'bg-emerald-50 border-emerald-500 text-emerald-900';
              } else if (isThisSelected) {
                btnStyle = 'bg-red-50 border-red-400 text-red-900';
              } else {
                btnStyle = 'bg-stone-50/60 border-stone-200 text-stone-400';
              }
            }

            return (
              <button
                key={idx}
                type="button"
                disabled={answered}
                onClick={() => handleSelectOption(option)}
                className={`w-full text-left rounded-2xl border-2 p-4 font-semibold text-base transition-all flex items-center justify-between gap-3 ${
                  answered ? 'cursor-default' : 'cursor-pointer active:scale-[0.99]'
                } ${btnStyle}`}
              >
                <span className="flex items-center gap-3">
                  <span className="w-7 h-7 rounded-lg bg-stone-100 text-stone-600 text-xs font-bold flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <span>{option}</span>
                </span>

                {answered && isThisCorrect && (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                )}
                {answered && isThisSelected && !isThisCorrect && (
                  <XCircle className="w-5 h-5 text-red-500 shrink-0" />
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* INTERFACE DE MONTAR FRASE (WORD_ORDER) */}
      {currentQuestion.type === 'word_order' && (
        <div className="space-y-5">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-stone-500">
              Monte esta frase em italiano:
            </span>
            <h2 className="font-serif text-xl sm:text-2xl font-bold text-stone-900 mt-1">
              “{currentQuestion.promptPt}”
            </h2>
          </div>

          {/* Área da frase montada */}
          <div
            className={`min-h-16 rounded-2xl border-2 border-dashed p-4 flex flex-wrap items-center gap-2 transition-colors ${
              answered
                ? isCorrect
                  ? 'border-emerald-500 bg-emerald-50/60'
                  : 'border-red-400 bg-red-50/60'
                : 'border-stone-300 bg-crema/70'
            }`}
          >
            {pickedWordIndices.length === 0 ? (
              <span className="text-sm text-stone-400 italic">
                Toque nas palavras abaixo na ordem correta...
              </span>
            ) : (
              pickedWordIndices.map((poolIdx, pos) => (
                <button
                  key={`${poolIdx}-${pos}`}
                  type="button"
                  disabled={answered}
                  onClick={() =>
                    setPickedWordIndices((prev) => prev.filter((_, i) => i !== pos))
                  }
                  className="px-3.5 py-2 rounded-xl bg-bosco text-white font-semibold text-base shadow-xs hover:bg-bosco-hover transition-all cursor-pointer disabled:cursor-default"
                >
                  {shuffledWordPool[poolIdx]?.word}
                </button>
              ))
            )}
          </div>

          {/* Banco de palavras disponíveis */}
          <div className="flex flex-wrap gap-2">
            {shuffledWordPool.map((item, poolIdx) => {
              const alreadyPicked = pickedWordIndices.includes(poolIdx);
              return (
                <button
                  key={poolIdx}
                  type="button"
                  disabled={answered || alreadyPicked}
                  onClick={() => setPickedWordIndices((prev) => [...prev, poolIdx])}
                  className={`px-3.5 py-2 rounded-xl border-2 font-semibold text-base transition-all ${
                    alreadyPicked
                      ? 'border-stone-200 bg-stone-100 text-transparent select-none cursor-default'
                      : 'border-stone-200 bg-white text-stone-800 hover:border-bosco hover:text-bosco cursor-pointer'
                  }`}
                >
                  {item.word}
                </button>
              );
            })}
          </div>

          {!answered && (
            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                disabled={pickedWordIndices.length === 0}
                onClick={() => setPickedWordIndices([])}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-stone-500 hover:text-terracotta disabled:opacity-40 cursor-pointer"
              >
                <Eraser className="w-4 h-4" />
                <span>Limpar palavras</span>
              </button>

              <button
                type="button"
                disabled={pickedWordIndices.length === 0}
                onClick={handleVerifyWordOrder}
                className="px-6 py-3 rounded-xl bg-bosco text-white font-bold text-sm hover:bg-bosco-hover disabled:opacity-40 transition-colors cursor-pointer"
              >
                Verificar Frase
              </button>
            </div>
          )}

          {answered && !isCorrect && (
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm">
              <span className="font-bold text-emerald-900 block">Frase correta:</span>
              <span className="font-serif text-base font-bold text-bosco">
                {currentQuestion.answerIt}
              </span>
            </div>
          )}
        </div>
      )}

      {/* FEEDBACK + EXPLICAÇÃO + ÁUDIO DA FRASE COMPLETA */}
      {answered && (
        <div className="mt-6 space-y-4 animate-fade-in">
          <div
            className={`rounded-2xl p-4 sm:p-5 border ${
              isCorrect
                ? 'bg-emerald-50/70 border-emerald-200'
                : 'bg-amber-50/80 border-amber-200'
            }`}
          >
            <div className="flex items-start gap-3">
              <Lightbulb
                className={`w-5 h-5 shrink-0 mt-0.5 ${
                  isCorrect ? 'text-emerald-700' : 'text-amber-700'
                }`}
              />
              <div className="space-y-2 flex-1">
                <p
                  className={`text-sm font-bold ${
                    isCorrect ? 'text-emerald-900' : 'text-amber-900'
                  }`}
                >
                  {isCorrect
                    ? mode === 'review' && (currentQuestion.consecutiveCorrect ?? 0) + 1 >= 2
                      ? 'Esatto! 2 acertos seguidos — você dominou esta questão! 🎉'
                      : 'Esatto! Muito bem!'
                    : 'Quase lá! Veja a explicação:'}
                </p>
                <p
                  className="text-sm text-stone-800 leading-relaxed"
                  dangerouslySetInnerHTML={{ __html: currentQuestion.explanation }}
                />
              </div>
            </div>

            {currentAudioText && (
              <div className="mt-4 pt-3 border-t border-stone-200/70 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
                <p className="font-serif text-sm sm:text-base font-semibold text-bosco">
                  🔊 “{currentAudioText}”
                </p>
                <AudioButton text={currentAudioText} compact />
              </div>
            )}
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleNext}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-terracotta hover:bg-terracotta-hover text-white font-bold text-sm shadow-xs transition-all cursor-pointer"
            >
              <span>
                {currentIndex + 1 < questions.length ? 'Próxima Questão' : 'Ver Resultado Final'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
