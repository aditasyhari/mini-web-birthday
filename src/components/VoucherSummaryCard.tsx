import { useState } from 'react';
import { motion } from 'framer-motion';
import { birthdayConfig } from '../data/birthdayConfig';

interface VoucherSummaryCardProps {
  selectedFood: string;
  claimedAt: string;
}

export function VoucherSummaryCard({ selectedFood, claimedAt }: VoucherSummaryCardProps) {
  const { step5 } = birthdayConfig;
  const { voucherCard } = step5;
  const [copied, setCopied] = useState<boolean>(false);

  const summaryText = [
    `*KLAIM VOUCHER ULANG TAHUN*`,
    ``,
    `• *Menu Pilihan:* ${selectedFood}`,
    `• *Status:* ${voucherCard.statusValue}`,
    `• *Berlaku untuk:* ${claimedAt}`,
    ``,
    `Voucher traktiran ulang tahun sudah diklaim. Terima kasih ya ❤️`,
  ].join('\n');

  const whatsappUrl = step5.whatsappNumber.trim()
    ? `https://wa.me/${step5.whatsappNumber.replace(/\D/g, '')}?text=${encodeURIComponent(summaryText)}`
    : `https://wa.me/?text=${encodeURIComponent(summaryText)}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(summaryText);
      setCopied(true);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = summaryText;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
    }

    window.setTimeout(() => {
      setCopied(false);
    }, 2500);
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 14, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      aria-labelledby="voucher-summary-title"
      className="overflow-hidden rounded-3xl border border-[#D4A5A2] bg-white shadow-[0_14px_34px_-16px_rgba(184,59,82,0.28)]"
    >
      {/* Ticket top header */}
      <div className="bg-[#B83B52] px-5 py-5 text-white sm:px-7">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#F7E8E3]">
            {voucherCard.headerTag}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-white px-2.5 py-1 text-xs font-bold text-[#3B2322]">
            <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[#2E7D32]" />
            {voucherCard.statusValue}
          </span>
        </div>

        <h2
          id="voucher-summary-title"
          className="mt-2 font-display text-3xl font-semibold leading-tight text-white"
        >
          {voucherCard.title}
        </h2>
        <p className="mt-1 text-xs text-[#FDF7F2] sm:text-sm">{voucherCard.subtitle}</p>
      </div>

      {/* Ticket divider */}
      <div className="relative border-b border-dashed border-[#E7D2CA] bg-[#FDF7F2] px-5 py-4 sm:px-7">
        <div className="flex items-baseline justify-between gap-4">
          <span className="text-xs font-semibold uppercase tracking-wide text-[#6E4E4D]">
            {voucherCard.foodLabel}
          </span>
          <span className="font-display text-2xl font-bold text-[#B83B52]">{selectedFood}</span>
        </div>
      </div>

      {/* Details */}
      <div className="space-y-4 px-5 py-5 sm:px-7">
        <dl className="grid grid-cols-2 gap-3 text-sm">
          <div className="rounded-xl border border-[#E7D2CA] bg-[#FDF7F2] p-3">
            <dt className="text-xs font-semibold text-[#6E4E4D]">{voucherCard.statusLabel}</dt>
            <dd className="mt-1 font-semibold text-[#3B2322]">{voucherCard.statusValue}</dd>
          </div>
          <div className="rounded-xl border border-[#E7D2CA] bg-[#FDF7F2] p-3">
            <dt className="text-xs font-semibold text-[#6E4E4D]">{voucherCard.issuedLabel}</dt>
            <dd className="mt-1 font-semibold text-[#3B2322]">{claimedAt}</dd>
          </div>
        </dl>

        <div className="space-y-2.5 pt-1">
          <button
            type="button"
            onClick={handleCopy}
            className="min-h-[48px] w-full cursor-pointer rounded-xl border border-[#B83B52] bg-white px-5 py-3 text-sm font-semibold text-[#B83B52] transition-colors hover:bg-[#FDF7F2] sm:text-base"
          >
            {copied ? voucherCard.copiedButtonLabel : voucherCard.copyButtonLabel}
          </button>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-[48px] w-full items-center justify-center rounded-xl bg-[#B83B52] px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#9F2F45] sm:text-base"
          >
            {voucherCard.whatsappButtonLabel}
          </a>
        </div>
      </div>
    </motion.section>
  );
}
