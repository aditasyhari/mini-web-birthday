import { useEffect, useRef, useState, type FormEvent } from 'react';
import { motion } from 'framer-motion';
import { birthdayConfig } from '../data/birthdayConfig';
import { fireGrandCelebration, fireRomanticBurst } from '../utils/confetti';
import { VoucherSummaryCard } from './VoucherSummaryCard';

export function FoodVoucherStep() {
  const { step5 } = birthdayConfig;
  const [selectedFood, setSelectedFood] = useState<string>('');
  const [highlightedIndex, setHighlightedIndex] = useState<number | null>(null);
  const [isRolling, setIsRolling] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [claimedAt, setClaimedAt] = useState<string>('');
  const [isClaimed, setIsClaimed] = useState<boolean>(false);

  const rollTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (rollTimeoutRef.current !== null) {
        window.clearTimeout(rollTimeoutRef.current);
      }
    };
  }, []);

  const handleRollRandomFood = () => {
    if (isRolling || selectedFood || step5.foodOptions.length === 0) return;

    setErrorMessage('');
    const totalOptions = step5.foodOptions.length;
    const targetIndex = Math.floor(Math.random() * totalOptions);

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reducedMotion) {
      setHighlightedIndex(targetIndex);
      setSelectedFood(step5.foodOptions[targetIndex]);
      return;
    }

    setIsRolling(true);

    const totalTicks = 16;
    let tick = 0;

    const runTick = () => {
      tick += 1;
      if (tick >= totalTicks) {
        setHighlightedIndex(targetIndex);
        setSelectedFood(step5.foodOptions[targetIndex]);
        setIsRolling(false);
        fireRomanticBurst();
        return;
      }

      setHighlightedIndex((prev) => {
        if (prev === null) return Math.floor(Math.random() * totalOptions);
        const stepJump = 1 + Math.floor(Math.random() * 3);
        return (prev + stepJump) % totalOptions;
      });

      const delay = 55 + tick * 12;
      rollTimeoutRef.current = window.setTimeout(runTick, delay);
    };

    runTick();
  };

  const handleClaim = (event: FormEvent) => {
    event.preventDefault();
    if (isRolling) return;

    if (!selectedFood) {
      setErrorMessage(step5.selectFoodError);
      return;
    }

    const formattedDate = new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(new Date());

    setClaimedAt(formattedDate);
    setIsClaimed(true);
    setErrorMessage('');
    fireGrandCelebration();
  };

  if (isClaimed) {
    return <VoucherSummaryCard selectedFood={selectedFood} claimedAt={claimedAt} />;
  }

  return (
    <section
      aria-labelledby="voucher-step-title"
      className="rounded-3xl border border-[#E7D2CA] bg-white px-5 py-6 shadow-[0_12px_32px_-16px_rgba(59,35,34,0.12)] sm:px-7"
    >
      <h2
        id="voucher-step-title"
        className="font-display text-3xl font-semibold text-[#3B2322]"
      >
        {step5.title}
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-[#6E4E4D] sm:text-base">{step5.subtitle}</p>

      <form onSubmit={handleClaim} className="mt-5 space-y-5" noValidate>
        <div>
          <p
            id="food-grid-label"
            className="mb-2.5 text-xs font-semibold uppercase tracking-wide text-[#6E4E4D]"
          >
            Daftar Menu ({step5.foodOptions.length} pilihan)
          </p>
          <ul aria-labelledby="food-grid-label" className="grid grid-cols-2 gap-2.5">
            {step5.foodOptions.map((food, index) => {
              const isHighlighted = highlightedIndex === index;
              const isWinner = !isRolling && selectedFood === food;

              return (
                <li
                  key={food}
                  className={`flex min-h-[44px] items-center justify-between gap-2 rounded-xl border px-3.5 py-2 text-sm transition-all ${
                    isWinner
                      ? 'border-[#B83B52] bg-[#F7E8E3] font-semibold text-[#3B2322] shadow-xs'
                      : isHighlighted
                        ? 'border-[#B83B52] bg-[#FBEAE8] font-medium text-[#3B2322]'
                        : 'border-[#E7D2CA] bg-[#FDF7F2] font-medium text-[#6E4E4D]'
                  }`}
                >
                  <span>{food}</span>
                  {isWinner && (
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
                </li>
              );
            })}
          </ul>
        </div>

        {!selectedFood && (
          <button
            type="button"
            disabled={isRolling}
            onClick={handleRollRandomFood}
            className={`min-h-[48px] w-full cursor-pointer rounded-xl bg-[#B83B52] px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#9F2F45] sm:text-base ${
              isRolling ? 'cursor-wait opacity-80' : ''
            }`}
          >
            {isRolling ? step5.rollingButtonLabel : step5.rollButtonLabel}
          </button>
        )}

        {selectedFood && !isRolling && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            role="status"
            aria-live="polite"
            className="rounded-2xl border border-[#D4A5A2] bg-[#F7E8E3] px-4 py-3 text-center"
          >
            <p className="text-xs font-semibold uppercase tracking-wide text-[#6E4E4D]">
              {step5.selectedResultLabel}
            </p>
            <p className="mt-0.5 font-display text-2xl font-bold text-[#B83B52]">
              {selectedFood}
            </p>
          </motion.div>
        )}

        {errorMessage && (
          <div
            role="alert"
            aria-live="polite"
            className="rounded-xl bg-[#FBEAE8] px-3.5 py-2.5 text-xs font-medium text-[#9E2A3B] sm:text-sm"
          >
            {errorMessage}
          </div>
        )}

        <button
          type="submit"
          disabled={!selectedFood || isRolling}
          className={`min-h-[48px] w-full rounded-xl px-5 py-3 text-sm font-semibold transition-all sm:text-base ${
            selectedFood && !isRolling
              ? 'cursor-pointer bg-[#B83B52] text-white shadow-sm hover:bg-[#9F2F45] active:scale-[0.99]'
              : 'cursor-not-allowed bg-[#EBDAD5] text-[#6E4E4D]'
          }`}
        >
          {step5.claimButtonLabel}
        </button>
      </form>
    </section>
  );
}
