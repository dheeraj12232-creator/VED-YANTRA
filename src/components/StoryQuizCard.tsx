import { useEffect, useState } from 'react';
import { Award, CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import { getQuizForStory } from '../data/storyQuizzes';
import { saveEarnedBadge } from '../lib/badges';
import { playStorySfx } from '../lib/audio';
import type { LanguageMode } from '../types/scripture';

interface StoryQuizCardProps {
  subjectId: string;
  title: string;
  accentHex: string;
  language: LanguageMode;
  soundEnabled: boolean;
}

export default function StoryQuizCard({
  subjectId,
  title,
  accentHex,
  language,
  soundEnabled,
}: StoryQuizCardProps) {
  const quiz = getQuizForStory(subjectId, title, accentHex, language);
  const [step, setStep] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    setStep(0);
    setSelected(null);
    setScore(0);
    setCompleted(false);
  }, [subjectId, language]);

  const current = quiz.questions[step];

  const handleChoose = (optIdx: number) => {
    if (selected !== null) return;
    setSelected(optIdx);
    const isCorrect = optIdx === current.answerIndex;
    const nextScore = isCorrect ? score + 1 : score;
    setScore(nextScore);
    playStorySfx(isCorrect ? 'correct' : 'wrong', soundEnabled);
  };

  const handleNext = () => {
    if (step + 1 < quiz.questions.length) {
      setStep(step + 1);
      setSelected(null);
      return;
    }
    setCompleted(true);
    playStorySfx('badge', soundEnabled);
    saveEarnedBadge({
      subjectId,
      bookTitle: title,
      badgeTitle: quiz.badgeTitle,
      moral: quiz.badgeMoral,
      accentHex: quiz.accentHex,
      score,
      total: quiz.questions.length,
      earnedAt: new Date().toISOString(),
    });
  };

  const handleRetry = () => {
    setStep(0);
    setSelected(null);
    setScore(0);
    setCompleted(false);
  };

  if (completed) {
    return (
      <div
        className="border bg-[#080e1b] p-4"
        style={{ borderColor: `${quiz.accentHex}80` }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <span
              className="flex h-10 w-10 shrink-0 items-center justify-center border bg-[#050a14]"
              style={{ borderColor: quiz.accentHex }}
            >
              <Award className="h-5 w-5" style={{ color: quiz.accentHex }} />
            </span>
            <div>
              <div className="text-[11px] uppercase tracking-wider text-amber-300">
                Badge Saved in Shelf
              </div>
              <div className="text-sm font-semibold text-white">
                {quiz.badgeTitle} · {score}/{quiz.questions.length}
              </div>
              <p className="mt-0.5 text-xs text-sky-200/90">{quiz.badgeMoral}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleRetry}
            className="inline-flex items-center gap-1.5 border border-slate-700 px-3 py-1.5 text-xs text-slate-200 hover:border-amber-400/70 hover:text-amber-200"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Play Again</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="border border-slate-800 bg-[#080e1b] p-4">
      <div className="flex items-center justify-between gap-2 text-[11px] text-slate-400">
        <span className="font-semibold text-amber-300">
          Quick Story Quiz · {step + 1}/{quiz.questions.length}
        </span>
        <span className="font-mono-tabular">Score: {score}</span>
      </div>
      <p className="mt-2 text-sm font-medium text-white">{current.question}</p>
      <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
        {current.options.map((opt, idx) => {
          const isPicked = selected === idx;
          const isRight = idx === current.answerIndex;
          const reveal = selected !== null;
          let cls =
            'border-slate-700/80 bg-[#050a14] text-slate-200 hover:border-amber-400/70';
          if (reveal && isRight) {
            cls = 'border-emerald-400/80 bg-emerald-950/35 text-emerald-100';
          } else if (reveal && isPicked && !isRight) {
            cls = 'border-rose-400/80 bg-rose-950/35 text-rose-100';
          }
          return (
            <button
              key={opt}
              type="button"
              onClick={() => handleChoose(idx)}
              disabled={reveal}
              className={`flex items-center justify-between gap-2 border px-3 py-2 text-left text-xs transition-colors ${cls}`}
            >
              <span>{opt}</span>
              {reveal && isRight && <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-300" />}
              {reveal && isPicked && !isRight && <XCircle className="h-3.5 w-3.5 shrink-0 text-rose-300" />}
            </button>
          );
        })}
      </div>
      {selected !== null && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 pt-2.5 text-xs">
          <span className="text-sky-200/90">{current.tip}</span>
          <button
            type="button"
            onClick={handleNext}
            className="bg-amber-400 px-3 py-1.5 font-semibold text-[#050811] hover:bg-amber-300"
          >
            {step + 1 < quiz.questions.length ? 'Next Question' : 'Claim Badge'}
          </button>
        </div>
      )}
    </div>
  );
}
