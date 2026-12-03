import { useRef, useState, type ClipboardEvent, type FormEvent, type KeyboardEvent } from 'react';
import { motion } from 'framer-motion';
import { birthdayConfig } from '../data/birthdayConfig';
import { fireRomanticBurst } from '../utils/confetti';

interface PinGateStepProps {
  onUnlock: () => void;
}

const PIN_LENGTH = 6;

export function PinGateStep({ onUnlock }: PinGateStepProps) {
  const [digits, setDigits] = useState<string[]>(Array(PIN_LENGTH).fill(''));
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [shakeKey, setShakeKey] = useState<number>(0);
  const [wrongAttempts, setWrongAttempts] = useState<number>(0);
  const [isUnlocked, setIsUnlocked] = useState<boolean>(false);
  const [stickerError, setStickerError] = useState<boolean>(false);

  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);
  const { step1, pinCode, assets } = birthdayConfig;

  const focusBox = (index: number) => {
    const clamped = Math.max(0, Math.min(PIN_LENGTH - 1, index));
    inputRefs.current[clamped]?.focus();
    inputRefs.current[clamped]?.select();
  };

  const validatePin = (candidateDigits: string[]) => {
    const joined = candidateDigits.join('');
    if (joined.length < PIN_LENGTH || candidateDigits.some((d) => d === '')) {
      setErrorMessage(step1.incompletePinMessage);
      setShakeKey((prev) => prev + 1);
      return;
    }

    if (joined === pinCode) {
      setErrorMessage('');
      setIsUnlocked(true);
      fireRomanticBurst();
      window.setTimeout(() => {
        onUnlock();
      }, 420);
      return;
    }

    const msgIndex = wrongAttempts % step1.wrongPinMessages.length;
    setWrongAttempts((prev) => prev + 1);
    setErrorMessage(step1.wrongPinMessages[msgIndex]);
    setShakeKey((prev) => prev + 1);
    setDigits(Array(PIN_LENGTH).fill(''));
    window.setTimeout(() => {
      inputRefs.current[0]?.focus();
    }, 180);
  };

  const handleChange = (index: number, rawValue: string) => {
    if (isUnlocked) return;
    const cleaned = rawValue.replace(/\D/g, '');

    if (!cleaned) {
      const next = [...digits];
      next[index] = '';
      setDigits(next);
      setErrorMessage('');
      return;
    }

    // Handle multi-digit input (e.g. mobile SMS/autofill or quick paste into input)
    if (cleaned.length > 1) {
      const pasted = cleaned.slice(0, PIN_LENGTH).split('');
      const next = Array(PIN_LENGTH).fill('');
      pasted.forEach((char, i) => {
        next[i] = char;
      });
      setDigits(next);
      setErrorMessage('');
      if (pasted.length === PIN_LENGTH) {
        validatePin(next);
      } else {
        focusBox(pasted.length);
      }
      return;
    }

    const next = [...digits];
    next[index] = cleaned;
    setDigits(next);
    setErrorMessage('');

    if (index < PIN_LENGTH - 1) {
      focusBox(index + 1);
    } else if (next.every((d) => d !== '')) {
      validatePin(next);
    }
  };

  const handleKeyDown = (index: number, event: KeyboardEvent<HTMLInputElement>) => {
    if (isUnlocked) return;

    if (event.key === 'Backspace') {
      event.preventDefault();
      const next = [...digits];
      if (next[index]) {
        next[index] = '';
        setDigits(next);
        setErrorMessage('');
      } else if (index > 0) {
        next[index - 1] = '';
        setDigits(next);
        setErrorMessage('');
        focusBox(index - 1);
      }
      return;
    }

    if (event.key === 'ArrowLeft' && index > 0) {
      event.preventDefault();
      focusBox(index - 1);
      return;
    }

    if (event.key === 'ArrowRight' && index < PIN_LENGTH - 1) {
      event.preventDefault();
      focusBox(index + 1);
    }
  };

  const handlePaste = (event: ClipboardEvent<HTMLInputElement>) => {
    if (isUnlocked) return;
    event.preventDefault();
    const pastedDigits = event.clipboardData.getData('text').replace(/\D/g, '').slice(0, PIN_LENGTH);
    if (!pastedDigits) return;

    const next = Array(PIN_LENGTH).fill('');
    pastedDigits.split('').forEach((char, i) => {
      next[i] = char;
    });
    setDigits(next);
    setErrorMessage('');

    if (pastedDigits.length === PIN_LENGTH) {
      validatePin(next);
    } else {
      focusBox(pastedDigits.length);
    }
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (isUnlocked) return;
    validatePin(digits);
  };

  const isComplete = digits.every((d) => d !== '');

  return (
    <div className="space-y-5">
      <section
        aria-labelledby="pin-step-title"
        className="rounded-3xl border border-[#E7D2CA] bg-white px-5 py-6 shadow-[0_12px_32px_-16px_rgba(59,35,34,0.12)] sm:px-7"
      >
        <div className="mb-4 flex items-center gap-3">
          {/* Heart wax-seal motif signifying an intimate sealed letter */}
          <span
            aria-hidden="true"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#F7E8E3] text-[#B83B52]"
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
            </svg>
          </span>
          <div>
            <h1
              id="pin-step-title"
              className="font-display text-[28px] font-semibold leading-tight text-[#3B2322] sm:text-3xl"
            >
              {step1.title}
            </h1>
          </div>
        </div>

        <p className="text-sm leading-relaxed text-[#6E4E4D] sm:text-base">{step1.subtitle}</p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
          <div className="rounded-2xl border border-[#E7D2CA] bg-[#FDF7F2] p-4 sm:p-5">
            <p className="text-sm font-semibold text-[#3B2322]">{step1.question}</p>
            <p className="mt-1 text-xs text-[#6E4E4D]">{step1.hint}</p>

            <motion.div
              key={shakeKey}
              animate={
                shakeKey > 0
                  ? { x: [0, -9, 9, -7, 7, -3, 3, 0] }
                  : { x: 0 }
              }
              transition={{ duration: 0.42, ease: 'easeInOut' }}
              className="mt-4 grid grid-cols-6 gap-2 sm:gap-2.5"
              role="group"
              aria-label="Input PIN 6 angka"
            >
              {digits.map((digit, index) => (
                <div key={index} className="relative h-12 w-full sm:h-13">
                  <input
                    ref={(el) => {
                      inputRefs.current[index] = el;
                    }}
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    autoComplete="off"
                    maxLength={6}
                    aria-label={`Angka ke-${index + 1} dari 6`}
                    value={digit}
                    disabled={isUnlocked}
                    onChange={(e) => handleChange(index, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(index, e)}
                    onPaste={handlePaste}
                    className={`h-full w-full rounded-xl border text-center text-base text-transparent selection:bg-transparent transition-colors ${
                      digit ? 'caret-transparent' : 'caret-[#B83B52]'
                    } ${
                      errorMessage
                        ? 'border-[#9E2A3B] bg-[#FBEAE8]'
                        : digit
                          ? 'border-[#B83B52] bg-white'
                          : 'border-[#9B6D6B] bg-white'
                    }`}
                  />
                  {digit && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 flex items-center justify-center"
                    >
                      <span className="h-3 w-3 rounded-full bg-[#1A1A1A]" />
                    </span>
                  )}
                </div>
              ))}
            </motion.div>

            {errorMessage && (
              <div
                role="alert"
                aria-live="polite"
                className="mt-3.5 flex items-start gap-2 rounded-xl bg-[#FBEAE8] px-3 py-2.5 text-xs font-medium text-[#9E2A3B] sm:text-sm"
              >
                <svg
                  aria-hidden="true"
                  className="mt-0.5 h-4 w-4 shrink-0"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                    clipRule="evenodd"
                  />
                </svg>
                <span>{errorMessage}</span>
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={!isComplete || isUnlocked}
            className={`min-h-[48px] w-full rounded-xl px-5 py-3 text-sm font-semibold transition-all sm:text-base ${
              isComplete && !isUnlocked
                ? 'cursor-pointer bg-[#B83B52] text-white shadow-sm hover:bg-[#9F2F45] active:scale-[0.99]'
                : 'cursor-not-allowed bg-[#EBDAD5] text-[#6E4E4D]'
            }`}
          >
            {isUnlocked ? 'Terbuka...' : step1.unlockButtonLabel}
          </button>
        </form>
      </section>

      {!stickerError && (
        <motion.div
          initial={{ opacity: 0, y: 10, rotate: -2 }}
          animate={{ opacity: 1, y: 0, rotate: -1 }}
          transition={{ duration: 0.4, delay: 0.1, ease: 'easeOut' }}
          className="flex justify-center pt-1"
        >
          <img
            src={assets.stickerUrl}
            alt={assets.stickerAlt}
            width={178}
            height={170}
            onError={() => setStickerError(true)}
            className="h-auto w-36 select-none drop-shadow-[0_10px_18px_rgba(59,35,34,0.14)] sm:w-40"
          />
        </motion.div>
      )}
    </div>
  );
}
