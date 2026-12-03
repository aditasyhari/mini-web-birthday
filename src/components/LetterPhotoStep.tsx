import { useState } from 'react';
import { motion } from 'framer-motion';
import { birthdayConfig } from '../data/birthdayConfig';

interface LetterPhotoStepProps {
  onNext: () => void;
}

export function LetterPhotoStep({ onNext }: LetterPhotoStepProps) {
  const { assets, step2 } = birthdayConfig;
  const [imageError, setImageError] = useState<boolean>(false);

  return (
    <section aria-labelledby="letter-step-title" className="space-y-5">
      {/* Single framed portrait photo */}
      <motion.figure
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: 'easeOut' }}
        className="rounded-3xl border border-[#E7D2CA] bg-white p-3.5 shadow-[0_12px_30px_-18px_rgba(59,35,34,0.16)]"
      >
        <div className="overflow-hidden rounded-2xl bg-[#F7E8E3]">
          {imageError ? (
            <div className="flex aspect-[2/3] w-full flex-col items-center justify-center p-6 text-center text-sm text-[#6E4E4D]">
              <p className="font-semibold text-[#3B2322]">Foto belum ditemukan</p>
              <p className="mt-1 text-xs">Pastikan berkas /foto.jpeg ada di folder public.</p>
            </div>
          ) : (
            <img
              src={assets.photoUrl}
              alt={assets.photoAlt}
              onError={() => setImageError(true)}
              className="aspect-[2/3] w-full object-cover"
            />
          )}
        </div>
        <figcaption className="px-1 pt-3 text-center font-display text-lg italic text-[#6E4E4D]">
          {step2.photoCaption}
        </figcaption>
      </motion.figure>

      {/* Warm birthday love letter */}
      <motion.article
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.12, ease: 'easeOut' }}
        className="rounded-3xl border border-[#E7D2CA] bg-white px-5 py-6 shadow-[0_12px_32px_-18px_rgba(59,35,34,0.12)] sm:px-7"
      >
        <h2
          id="letter-step-title"
          className="font-display text-3xl font-semibold text-[#3B2322]"
        >
          {step2.title}
        </h2>

        <div className="mt-4 space-y-3.5 border-t border-[#F2E2DC] pt-4 text-[15px] leading-relaxed text-[#3B2322]">
          <p className="font-medium text-[#B83B52]">{step2.letterGreeting}</p>
          {step2.letterParagraphs.map((paragraph, index) => (
            <p key={index} className="text-[#4B3130]">
              {paragraph}
            </p>
          ))}
          <div className="pt-2">
            <p className="text-sm text-[#6E4E4D]">{step2.letterClosing}</p>
            <p className="font-display text-2xl font-semibold italic text-[#3B2322]">
              {step2.letterSignature}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onNext}
          className="mt-6 min-h-[48px] w-full cursor-pointer rounded-xl bg-[#B83B52] px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#9F2F45] active:scale-[0.99] sm:text-base"
        >
          {step2.continueLabel}
        </button>
      </motion.article>
    </section>
  );
}
