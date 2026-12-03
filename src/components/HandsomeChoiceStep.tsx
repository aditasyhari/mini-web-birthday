import { useState } from 'react';
import { motion } from 'framer-motion';
import { birthdayConfig } from '../data/birthdayConfig';
import { fireRomanticBurst } from '../utils/confetti';

interface HandsomeChoiceStepProps {
  onNext: () => void;
}

interface Offset {
  x: number;
  y: number;
}

const DODGE_PRESETS: Offset[] = [
  { x: 48, y: -6 },
  { x: -50, y: 6 },
  { x: 42, y: 8 },
  { x: -44, y: -8 },
  { x: 56, y: 2 },
  { x: -56, y: -2 },
];

export function HandsomeChoiceStep({ onNext }: HandsomeChoiceStepProps) {
  const { step4 } = birthdayConfig;
  const [offsets, setOffsets] = useState<Record<string, Offset>>({});
  const [dodgeCounts, setDodgeCounts] = useState<Record<string, number>>({});
  const [teaseText, setTeaseText] = useState<string>('');
  const [totalDodges, setTotalDodges] = useState<number>(0);
  const [selectedCorrectId, setSelectedCorrectId] = useState<string>('');

  const triggerDodge = (id: string) => {
    const currentCount = dodgeCounts[id] ?? 0;
    const nextPreset = DODGE_PRESETS[(currentCount + totalDodges) % DODGE_PRESETS.length];

    setOffsets((prev) => ({
      ...prev,
      [id]: nextPreset,
    }));
    setDodgeCounts((prev) => ({
      ...prev,
      [id]: currentCount + 1,
    }));
    setTotalDodges((prev) => prev + 1);

    const msg = step4.teaseMessages[totalDodges % step4.teaseMessages.length];
    setTeaseText(msg);
  };

  const handleSelectCorrect = (id: string) => {
    if (selectedCorrectId === id) return;
    setSelectedCorrectId(id);
    setTeaseText('');
    fireRomanticBurst();
  };

  const isContinueEnabled = selectedCorrectId !== '';

  return (
    <section
      aria-labelledby="handsome-step-title"
      className="rounded-3xl border border-[#E7D2CA] bg-white px-5 py-6 shadow-[0_12px_32px_-16px_rgba(59,35,34,0.12)] sm:px-7"
    >
      <h2
        id="handsome-step-title"
        className="font-display text-3xl font-semibold text-[#3B2322]"
      >
        {step4.title}
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-[#6E4E4D] sm:text-base">{step4.subtitle}</p>

      {/* Unified single section containing all choices */}
      <div
        role="group"
        aria-label="Pilihan jawaban"
        className="mt-5 space-y-3 overflow-hidden rounded-2xl border border-[#E7D2CA] bg-[#FDF7F2] p-4"
      >
        <div className="flex flex-col gap-3 py-1">
          {step4.options.map((option) => {
            if (option.isCorrect) {
              const isSelected = selectedCorrectId === option.id;
              return (
                <motion.button
                  key={option.id}
                  type="button"
                  whileTap={{ scale: 0.98 }}
                  aria-pressed={isSelected}
                  onClick={() => handleSelectCorrect(option.id)}
                  className={`mx-auto flex min-h-[48px] w-full max-w-[260px] cursor-pointer items-center justify-between gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition-colors ${
                    isSelected
                      ? 'border-[#B83B52] bg-[#F7E8E3] text-[#3B2322] shadow-xs'
                      : 'border-[#9B6D6B] bg-white text-[#3B2322] hover:border-[#B83B52]'
                  }`}
                >
                  <span>{option.label}</span>
                  {isSelected && (
                    <svg
                      aria-hidden="true"
                      className="h-4 w-4 shrink-0 text-[#B83B52]"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                    >
                      <path
                        fillRule="evenodd"
                        d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                        clipRule="evenodd"
                      />
                    </svg>
                  )}
                </motion.button>
              );
            }

            const offset = offsets[option.id] ?? { x: 0, y: 0 };
            return (
              <motion.button
                key={option.id}
                type="button"
                animate={{ x: offset.x, y: offset.y }}
                transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                onMouseEnter={() => triggerDodge(option.id)}
                onPointerDown={(e) => {
                  e.preventDefault();
                  triggerDodge(option.id);
                }}
                onTouchStart={(e) => {
                  e.preventDefault();
                  triggerDodge(option.id);
                }}
                onClick={(e) => {
                  e.preventDefault();
                  triggerDodge(option.id);
                }}
                className="mx-auto min-h-[46px] w-full max-w-[260px] cursor-pointer select-none rounded-xl border border-[#9B6D6B] bg-white px-4 py-2.5 text-sm font-medium text-[#3B2322] shadow-xs"
              >
                {option.label}
              </motion.button>
            );
          })}
        </div>

        <div className="min-h-[44px]" aria-live="polite">
          {teaseText && !isContinueEnabled && (
            <motion.p
              key={totalDodges}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-xl bg-[#F7E8E3] px-3.5 py-2 text-center text-xs font-medium text-[#B83B52] sm:text-sm"
            >
              {teaseText}
            </motion.p>
          )}
          {isContinueEnabled && (
            <motion.p
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              className="rounded-xl bg-[#F7E8E3] px-3.5 py-2 text-center text-xs font-semibold text-[#3B2322] sm:text-sm"
            >
              {step4.successMessage}
            </motion.p>
          )}
        </div>
      </div>

      <button
        type="button"
        disabled={!isContinueEnabled}
        onClick={onNext}
        className={`mt-5 min-h-[48px] w-full rounded-xl px-5 py-3 text-sm font-semibold transition-all sm:text-base ${
          isContinueEnabled
            ? 'cursor-pointer bg-[#B83B52] text-white shadow-sm hover:bg-[#9F2F45] active:scale-[0.99]'
            : 'cursor-not-allowed bg-[#EBDAD5] text-[#6E4E4D]'
        }`}
      >
        {step4.continueLabel}
      </button>
    </section>
  );
}
