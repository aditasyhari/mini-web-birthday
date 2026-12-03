import { useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { birthdayConfig } from './data/birthdayConfig';
import { PinGateStep } from './components/PinGateStep';
import { LetterPhotoStep } from './components/LetterPhotoStep';
import { LyricVideoStep } from './components/LyricVideoStep';
import { HandsomeChoiceStep } from './components/HandsomeChoiceStep';
import { FoodVoucherStep } from './components/FoodVoucherStep';

type StepNumber = 1 | 2 | 3 | 4 | 5;

export function App() {
  const [currentStep, setCurrentStep] = useState<StepNumber>(1);
  const { app } = birthdayConfig;

  const advanceToStep = (nextStep: StepNumber) => {
    setCurrentStep(nextStep);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#FDF7F2] text-[#3B2322]">
        <div className="mx-auto flex min-h-screen max-w-md flex-col px-4 py-5 sm:px-5 sm:py-7">
          {/* Header & sequential progress indicator */}
          <header className="mb-5">
            <span className="font-display text-lg font-semibold italic text-[#B83B52]">
              {app.eyebrowLabel}
            </span>

            <div
              className="mt-2.5 grid grid-cols-5 gap-1.5"
              role="progressbar"
              aria-valuemin={1}
              aria-valuemax={app.stepCount}
              aria-valuenow={currentStep}
              aria-label="Progres kejutan ulang tahun"
            >
              {Array.from({ length: app.stepCount }).map((_, idx) => {
                const isDoneOrActive = idx + 1 <= currentStep;
                return (
                  <div
                    key={idx}
                    className={`h-1.5 w-full rounded-full transition-colors duration-300 ${
                      isDoneOrActive ? 'bg-[#B83B52]' : 'bg-[#E7D2CA]'
                    }`}
                  />
                );
              })}
            </div>
          </header>

          {/* Active step */}
          <main className="flex-1">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentStep}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.28, ease: 'easeOut' }}
              >
                {currentStep === 1 && <PinGateStep onUnlock={() => advanceToStep(2)} />}
                {currentStep === 2 && <LetterPhotoStep onNext={() => advanceToStep(3)} />}
                {currentStep === 3 && <LyricVideoStep onNext={() => advanceToStep(4)} />}
                {currentStep === 4 && <HandsomeChoiceStep onNext={() => advanceToStep(5)} />}
                {currentStep === 5 && <FoodVoucherStep />}
              </motion.div>
            </AnimatePresence>
          </main>

          <footer className="mt-8 pt-2 text-center text-xs text-[#6E4E4D]">
            <p>{app.footerNote}</p>
          </footer>
        </div>
      </div>
    </MotionConfig>
  );
}

export default App;
