export interface ChoiceOption {
  id: string;
  label: string;
  isCorrect: boolean;
}

export type VideoAspectRatio = '9/16' | '16/9';

export interface BirthdayConfig {
  pinCode: string;
  assets: {
    photoUrl: string;
    photoAlt: string;
    videoUrl: string;
    videoAspectRatio: VideoAspectRatio;
    stickerUrl: string;
    stickerAlt: string;
  };
  app: {
    eyebrowLabel: string;
    stepCount: number;
    footerNote: string;
  };
  step1: {
    title: string;
    subtitle: string;
    question: string;
    hint: string;
    wrongPinMessages: string[];
    unlockButtonLabel: string;
    incompletePinMessage: string;
  };
  step2: {
    title: string;
    photoCaption: string;
    letterGreeting: string;
    letterParagraphs: string[];
    letterClosing: string;
    letterSignature: string;
    continueLabel: string;
  };
  step3: {
    title: string;
    subtitle: string;
    mysteryCoverTitle: string;
    mysteryCoverSubtitle: string;
    playFullscreenLabel: string;
    replayFullscreenLabel: string;
    pausedEarlyMessage: string;
    completedMessage: string;
    fullscreenHint: string;
    exitFullscreenLabel: string;
    continueLabel: string;
    videoErrorMessage: string;
  };
  step4: {
    title: string;
    subtitle: string;
    options: ChoiceOption[];
    teaseMessages: string[];
    successMessage: string;
    continueLabel: string;
  };
  step5: {
    title: string;
    subtitle: string;
    foodOptions: string[];
    rollButtonLabel: string;
    rollingButtonLabel: string;
    selectedResultLabel: string;
    claimButtonLabel: string;
    selectFoodError: string;
    whatsappNumber: string;
    voucherCard: {
      headerTag: string;
      title: string;
      subtitle: string;
      foodLabel: string;
      statusLabel: string;
      statusValue: string;
      issuedLabel: string;
      validDate: string;
      copyButtonLabel: string;
      copiedButtonLabel: string;
      whatsappButtonLabel: string;
    };
  };
}

export const birthdayConfig: BirthdayConfig = {
  // Tanggal lahir Sina: 29 April 2026 (DDMMYY)
  pinCode: '290426',
  assets: {
    photoUrl: '/foto.jpeg',
    photoAlt: 'Foto kenangan manis bersama istri tercinta',
    videoUrl: '/birthday-love.mp4',
    // Ubah ke '16/9' apabila video diganti menjadi horizontal
    videoAspectRatio: '9/16',
    stickerUrl: '/stiker.png',
    stickerAlt: 'Stiker manis istri tersayang',
  },
  app: {
    eyebrowLabel: 'Untuk Istriku Tercinta',
    stepCount: 5,
    footerNote: 'Dibuat khusus untuk istriku tercinta ❤️',
  },
  step1: {
    title: 'Selamat Ulang Tahun, Sayang',
    subtitle:
      'Sebelum kamu membuka surat kecil dan hadiah hari ini, masukkan kunci rahasia yang selalu jadi pengingat bahagia kita.',
    question: 'Masukkan 6 angka tanggal lahir anak kita, Sina.',
    hint: 'Format 6 angka (DDMMYY)',
    wrongPinMessages: [
      'Belum tepat, Sayang. Coba ingat lagi tanggal lahir Sina pelan-pelan ya.',
      'Masih kurang pas angkanya. Tarik napas sebentar lalu coba lagi ya, Cantik.',
      'Hampir benar sepertinya, tapi tanggal lahir Sina belum cocok. Coba sekali lagi ya.',
    ],
    unlockButtonLabel: 'Buka Ucapan',
    incompletePinMessage: 'Lengkapi dulu ke-6 kotak angkanya ya.',
  },
  step2: {
    title: 'Satu Foto, Banyak Rasa Syukur',
    photoCaption: 'Terima kasih sudah selalu menjadi rumah paling hangat untuk pulang.',
    letterGreeting: 'Untuk istriku tersayang,',
    letterParagraphs: [
      'Selamat ulang tahun ya, Sayang. Terima kasih sudah menemani hari-hariku dengan sabar, tawa kecil, dan perhatian yang sering kali kamu berikan tanpa pernah banyak meminta.',
      'Melihatmu menjadi istri sekaligus ibu untuk Sina selalu membuatku merasa sangat beruntung. Di setiap lelahmu mengurus rumah dan keluarga, aku ingin kamu tahu bahwa semua usahamu sangat berarti dan selalu kuhargai.',
      'Di usiamu yang baru ini, doaku sederhana: semoga kamu selalu sehat, hatimu selalu tenang, senyummu tetap hangat, dan kita terus tumbuh menua bersama dalam banyak cerita baik.',
    ],
    letterClosing: 'Dengan cinta yang selalu sama,',
    letterSignature: 'Suamimu',
    continueLabel: 'Lanjut',
  },
  step3: {
    title: 'Video Untukmu',
    subtitle:
      'Putar video ini dalam mode layar penuh dan tonton sampai selesai untuk membuka bagian berikutnya.',
    mysteryCoverTitle: 'Kejutan Spesial di Layar Penuh',
    mysteryCoverSubtitle: 'Ketuk ikon putar atau tombol di bawah untuk membuka videonya',
    playFullscreenLabel: 'Masuk Layar Penuh & Putar Video',
    replayFullscreenLabel: 'Putar Ulang di Layar Penuh',
    pausedEarlyMessage:
      'Video dijeda karena keluar dari layar penuh. Tekan tombol di bawah untuk menonton kembali sampai selesai ya.',
    completedMessage:
      'Terima kasih sudah menonton sampai akhir. Kejutan berikutnya sudah terbuka.',
    fullscreenHint: 'Tonton sampai selesai untuk membuka bagian selanjutnya',
    exitFullscreenLabel: 'Tutup Layar Penuh',
    continueLabel: 'Lanjut',
    videoErrorMessage:
      'Video tidak dapat dimuat otomatis. Pastikan berkas /birthday-love.mp4 tersedia dan coba putar lagi.',
  },
  step4: {
    title: 'Satu Pertanyaan Wajib Hari Ini',
    subtitle:
      'Pilih jawaban yang paling jujur di bawah ini sebelum melanjutkan ke hadiah spesialmu.',
    options: [
      { id: 'biasa', label: 'Biasa aja', isCorrect: false },
      { id: 'lumayan', label: 'Lumayan', isCorrect: false },
      { id: 'ngoding', label: 'Lagi sibuk ngoding', isCorrect: false },
      { id: 'ganteng', label: 'Suaminya ganteng banget', isCorrect: true },
    ],
    teaseMessages: [
      'Eits, tombol itu lagi malu-malu dan tidak mau diklik hari ini.',
      'Salah arah, Sayang. Masa jawabannya yang itu sih?',
      'Tombol ini otomatis menghindar kalau hatimu sebenarnya tahu jawaban yang benar.',
      'Coba pilih yang paling jujur dan bikin suamimu senyum seharian.',
    ],
    successMessage: 'Nah, ini baru jawaban paling jujur! Sekarang tekan tombol lanjut ya.',
    continueLabel: 'Lanjut',
  },
  step5: {
    title: 'Voucher Makanan Spesial',
    subtitle:
      'Semua menu favoritmu ada di bawah ini. Tekan tombol acak untuk memilih traktiran spesialmu hari ini.',
    foodOptions: [
      'Seblak',
      'Dimsum',
      'Mie Ayam',
      'Bakso',
      'Ayam Geprek',
      'Lalapan',
      'Telur Gulung',
      'Cilok',
      'Gorengan',
      'Ikan Bakar',
      'Ayam Bakar',
      'Nasi Goreng',
      'Kwetiau',
      'Sate',
      'Bebek Goreng',
      'Cimol',
      'Roti Bakar',
      'Martabak',
      'Pizza',
      'Soto',
    ],
    rollButtonLabel: 'Acak Pilihan Makanan',
    rollingButtonLabel: 'Sedang mengacak menu...',
    selectedResultLabel: 'Menu terpilih untukmu',
    claimButtonLabel: 'Klaim Voucher',
    selectFoodError: 'Tekan tombol acak dulu untuk menentukan menu makananmu ya.',
    // Isi dengan nomor WhatsApp tujuan (contoh: '6281234567890') atau kosongkan untuk pilih kontak manual
    whatsappNumber: '',
    voucherCard: {
      headerTag: 'Love Birthday Voucher',
      title: 'Kupon Traktiran Spesial Istri',
      subtitle: 'Berlaku penuh kasih sayang untuk hari ulang tahunmu',
      foodLabel: 'Menu Terpilih',
      statusLabel: 'Status Voucher',
      statusValue: 'Aktif',
      issuedLabel: 'Berlaku untuk',
      validDate: '4 Desember 2026',
      copyButtonLabel: 'Salin Ringkasan',
      copiedButtonLabel: 'Ringkasan Tersalin',
      whatsappButtonLabel: 'Kirim ke WhatsApp',
    },
  },
};
