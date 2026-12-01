import type { BrailleLetter, DotNumber } from '../types/braille';

export const DOT_POSITION_NAMES: Record<DotNumber, string> = {
  1: 'sol üst (1. nokta)',
  2: 'sol orta (2. nokta)',
  3: 'sol alt (3. nokta)',
  4: 'sağ üst (4. nokta)',
  5: 'sağ orta (5. nokta)',
  6: 'sağ alt (6. nokta)',
};

export const DOT_ORDINAL_NAMES: Record<DotNumber, string> = {
  1: 'birinci',
  2: 'ikinci',
  3: 'üçüncü',
  4: 'dördüncü',
  5: 'beşinci',
  6: 'altıncı',
};

/**
 * Standart Türkçe Braille Alfabesi (29 Harf)
 * Kaynak: Millî Eğitim Bakanlığı (MEB) & UNESCO World Braille Usage (Turkish Braille)
 * Hücre düzeni:
 * 1  4
 * 2  5
 * 3  6
 */
export const TURKISH_BRAILLE_ALPHABET: BrailleLetter[] = [
  {
    letter: 'A',
    dots: [1],
    unicode: '⠁',
    group: 'latin',
    spokenHint: 'A harfi yalnızca birinci noktadan oluşur. Sol sütunun en üstündeki kutuyu doldur.',
    tactileTip: 'Sol sütun en üst nokta.',
  },
  {
    letter: 'B',
    dots: [1, 2],
    unicode: '⠃',
    group: 'latin',
    spokenHint: 'B harfi birinci ve ikinci noktalardan oluşur. Sol sütundaki ilk iki kutuyu doldur.',
    tactileTip: 'Sol sütun üst ve orta.',
  },
  {
    letter: 'C',
    dots: [1, 4],
    unicode: '⠉',
    group: 'latin',
    spokenHint: 'C harfi birinci ve dördüncü noktalardan oluşur. En üst satırdaki iki kutuyu yan yana doldur.',
    tactileTip: 'Üst satır sol ve sağ.',
  },
  {
    letter: 'Ç',
    dots: [1, 6],
    unicode: '⠡',
    group: 'turkish',
    spokenHint: 'Ç harfi birinci ve altıncı noktalardan oluşur. Sol üst ve sağ en alt kutuyu doldur.',
    tactileTip: 'Sol üst (1) ve sağ en alt (6).',
  },
  {
    letter: 'D',
    dots: [1, 4, 5],
    unicode: '⠙',
    group: 'latin',
    spokenHint: 'D harfi birinci, dördüncü ve beşinci noktalardan oluşur. Sol üst ile sağdaki ilk iki kutuyu doldur.',
    tactileTip: '1, 4 ve 5 numaralı noktalar.',
  },
  {
    letter: 'E',
    dots: [1, 5],
    unicode: '⠑',
    group: 'latin',
    spokenHint: 'E harfi birinci ve beşinci noktalardan oluşur. Sol üst ve sağ orta kutuyu çapraz doldur.',
    tactileTip: 'Sol üst (1) ve sağ orta (5).',
  },
  {
    letter: 'F',
    dots: [1, 2, 4],
    unicode: '⠋',
    group: 'latin',
    spokenHint: 'F harfi birinci, ikinci ve dördüncü noktalardan oluşur.',
    tactileTip: 'Sol ilk iki (1, 2) ve sağ üst (4).',
  },
  {
    letter: 'G',
    dots: [1, 2, 4, 5],
    unicode: '⠛',
    group: 'latin',
    spokenHint: 'G harfi birinci, ikinci, dördüncü ve beşinci noktalardan oluşur. Üstteki dört kutuyu kare şeklinde doldur.',
    tactileTip: 'Üst dörtlü kare (1, 2, 4, 5).',
  },
  {
    letter: 'Ğ',
    dots: [1, 2, 6],
    unicode: '⠣',
    group: 'turkish',
    spokenHint: 'Yumuşak G harfi birinci, ikinci ve altıncı noktalardan oluşur.',
    tactileTip: 'Sol üst-orta (1, 2) ve sağ en alt (6).',
  },
  {
    letter: 'H',
    dots: [1, 2, 5],
    unicode: '⠓',
    group: 'latin',
    spokenHint: 'H harfi birinci, ikinci ve beşinci noktalardan oluşur.',
    tactileTip: 'Sol ilk iki (1, 2) ve sağ orta (5).',
  },
  {
    letter: 'I',
    dots: [3, 5],
    unicode: '⠔',
    group: 'turkish',
    spokenHint: 'Noktasız I harfi üçüncü ve beşinci noktalardan oluşur. Sol en alt ve sağ orta kutuyu doldur.',
    tactileTip: 'İ harfinin bir sıra aşağı kaydırılmış hali: 3 ve 5.',
  },
  {
    letter: 'İ',
    dots: [2, 4],
    unicode: '⠊',
    group: 'turkish',
    spokenHint: 'Noktalı İ harfi ikinci ve dördüncü noktalardan oluşur. Sol orta ve sağ üst kutuyu doldur.',
    tactileTip: 'E harfinin simetriği: 2 ve 4.',
  },
  {
    letter: 'J',
    dots: [2, 4, 5],
    unicode: '⠚',
    group: 'latin',
    spokenHint: 'J harfi ikinci, dördüncü ve beşinci noktalardan oluşur.',
    tactileTip: 'Sol orta (2) ve sağ ilk iki (4, 5).',
  },
  {
    letter: 'K',
    dots: [1, 3],
    unicode: '⠅',
    group: 'latin',
    spokenHint: 'K harfi birinci ve üçüncü noktalardan oluşur. Sol sütunun en üst ve en alt kutusunu doldur.',
    tactileTip: 'Sol sütun üst ve alt (1, 3).',
  },
  {
    letter: 'L',
    dots: [1, 2, 3],
    unicode: '⠇',
    group: 'latin',
    spokenHint: 'L harfi birinci, ikinci ve üçüncü noktalardan oluşur. Sol sütunun tamamını doldur.',
    tactileTip: 'Sol sütun tamamı (1, 2, 3).',
  },
  {
    letter: 'M',
    dots: [1, 3, 4],
    unicode: '⠍',
    group: 'latin',
    spokenHint: 'M harfi birinci, üçüncü ve dördüncü noktalardan oluşur.',
    tactileTip: 'C harfine 3. nokta eklenmiş hali (1, 3, 4).',
  },
  {
    letter: 'N',
    dots: [1, 3, 4, 5],
    unicode: '⠝',
    group: 'latin',
    spokenHint: 'N harfi birinci, üçüncü, dördüncü ve beşinci noktalardan oluşur.',
    tactileTip: 'D harfine 3. nokta eklenmiş hali (1, 3, 4, 5).',
  },
  {
    letter: 'O',
    dots: [1, 3, 5],
    unicode: '⠕',
    group: 'latin',
    spokenHint: 'O harfi birinci, üçüncü ve beşinci noktalardan oluşur.',
    tactileTip: 'E harfine 3. nokta eklenmiş hali (1, 3, 5).',
  },
  {
    letter: 'Ö',
    dots: [2, 4, 6],
    unicode: '⠪',
    group: 'turkish',
    spokenHint: 'Ö harfi ikinci, dördüncü ve altıncı noktalardan oluşur.',
    tactileTip: 'İ harfine 6. nokta eklenmiş hali (2, 4, 6).',
  },
  {
    letter: 'P',
    dots: [1, 2, 3, 4],
    unicode: '⠏',
    group: 'latin',
    spokenHint: 'P harfi birinci, ikinci, üçüncü ve dördüncü noktalardan oluşur.',
    tactileTip: 'Sol sütun tamamı ve sağ üst (1, 2, 3, 4).',
  },
  {
    letter: 'R',
    dots: [1, 2, 3, 5],
    unicode: '⠗',
    group: 'latin',
    spokenHint: 'R harfi birinci, ikinci, üçüncü ve beşinci noktalardan oluşur.',
    tactileTip: 'Sol sütun tamamı ve sağ orta (1, 2, 3, 5).',
  },
  {
    letter: 'S',
    dots: [2, 3, 4],
    unicode: '⠎',
    group: 'latin',
    spokenHint: 'S harfi ikinci, üçüncü ve dördüncü noktalardan oluşur.',
    tactileTip: 'Sol alt ikili (2, 3) ve sağ üst (4).',
  },
  {
    letter: 'Ş',
    dots: [1, 4, 6],
    unicode: '⠩',
    group: 'turkish',
    spokenHint: 'Ş harfi birinci, dördüncü ve altıncı noktalardan oluşur.',
    tactileTip: 'C harfine 6. nokta eklenmiş hali (1, 4, 6).',
  },
  {
    letter: 'T',
    dots: [2, 3, 4, 5],
    unicode: '⠞',
    group: 'latin',
    spokenHint: 'T harfi ikinci, üçüncü, dördüncü ve beşinci noktalardan oluşur.',
    tactileTip: 'Sol alt ikili (2, 3) ve sağ üst ikili (4, 5).',
  },
  {
    letter: 'U',
    dots: [1, 3, 6],
    unicode: '⠥',
    group: 'latin',
    spokenHint: 'U harfi birinci, üçüncü ve altıncı noktalardan oluşur.',
    tactileTip: 'K harfine 6. nokta eklenmiş hali (1, 3, 6).',
  },
  {
    letter: 'Ü',
    dots: [1, 2, 5, 6],
    unicode: '⠳',
    group: 'turkish',
    spokenHint: 'Ü harfi birinci, ikinci, beşinci ve altıncı noktalardan oluşur.',
    tactileTip: 'H harfine 6. nokta eklenmiş hali (1, 2, 5, 6).',
  },
  {
    letter: 'V',
    dots: [1, 2, 3, 6],
    unicode: '⠧',
    group: 'latin',
    spokenHint: 'V harfi birinci, ikinci, üçüncü ve altıncı noktalardan oluşur.',
    tactileTip: 'L harfine 6. nokta eklenmiş hali (1, 2, 3, 6).',
  },
  {
    letter: 'Y',
    dots: [1, 3, 4, 5, 6],
    unicode: '⠽',
    group: 'latin',
    spokenHint: 'Y harfi birinci, üçüncü, dördüncü, beşinci ve altıncı noktalardan oluşur. Sadece ikinci nokta boştur.',
    tactileTip: '2. nokta hariç tüm noktalar (1, 3, 4, 5, 6).',
  },
  {
    letter: 'Z',
    dots: [1, 3, 5, 6],
    unicode: '⠵',
    group: 'latin',
    spokenHint: 'Z harfi birinci, üçüncü, beşinci ve altıncı noktalardan oluşur.',
    tactileTip: 'O harfine 6. nokta eklenmiş hali (1, 3, 5, 6).',
  },
];

/**
 * Standart Türkçe Braille Sayı Sistemi (Sayı İşareti + 0-9)
 * MEB Braille Kabartma Yazı Kılavuzu standardına göredir.
 */
export const TURKISH_BRAILLE_NUMBERS: BrailleLetter[] = [
  {
    letter: '#',
    dots: [3, 4, 5, 6],
    unicode: '⠼',
    group: 'number',
    displayLabel: 'Sayı İşareti (#)',
    spokenHint: 'Sayı işareti üçüncü, dördüncü, beşinci ve altıncı noktalardan oluşur. Rakamlardan önce gelir.',
    tactileTip: 'Ters L şekli: 3, 4, 5, 6.',
  },
  {
    letter: '1',
    dots: [1],
    unicode: '⠁',
    group: 'number',
    displayLabel: '1 Rakamı (Sayı işareti + A)',
    spokenHint: 'Sayı işaretinden sonra 1 rakamı A harfiyle aynıdır: yalnızca birinci nokta.',
    tactileTip: 'A harfi dizilimi: 1. nokta.',
  },
  {
    letter: '2',
    dots: [1, 2],
    unicode: '⠃',
    group: 'number',
    displayLabel: '2 Rakamı (Sayı işareti + B)',
    spokenHint: 'Sayı işaretinden sonra 2 rakamı B harfiyle aynıdır: birinci ve ikinci noktalar.',
    tactileTip: 'B harfi dizilimi: 1 ve 2.',
  },
  {
    letter: '3',
    dots: [1, 4],
    unicode: '⠉',
    group: 'number',
    displayLabel: '3 Rakamı (Sayı işareti + C)',
    spokenHint: '3 rakamı C harfiyle aynıdır: birinci ve dördüncü noktalar.',
    tactileTip: 'C harfi dizilimi: 1 ve 4.',
  },
  {
    letter: '4',
    dots: [1, 4, 5],
    unicode: '⠙',
    group: 'number',
    displayLabel: '4 Rakamı (Sayı işareti + D)',
    spokenHint: '4 rakamı D harfiyle aynıdır: birinci, dördüncü ve beşinci noktalar.',
    tactileTip: 'D harfi dizilimi: 1, 4, 5.',
  },
  {
    letter: '5',
    dots: [1, 5],
    unicode: '⠑',
    group: 'number',
    displayLabel: '5 Rakamı (Sayı işareti + E)',
    spokenHint: '5 rakamı E harfiyle aynıdır: birinci ve beşinci noktalar.',
    tactileTip: 'E harfi dizilimi: 1 ve 5.',
  },
  {
    letter: '6',
    dots: [1, 2, 4],
    unicode: '⠋',
    group: 'number',
    displayLabel: '6 Rakamı (Sayı işareti + F)',
    spokenHint: '6 rakamı F harfiyle aynıdır: birinci, ikinci ve dördüncü noktalar.',
    tactileTip: 'F harfi dizilimi: 1, 2, 4.',
  },
  {
    letter: '7',
    dots: [1, 2, 4, 5],
    unicode: '⠛',
    group: 'number',
    displayLabel: '7 Rakamı (Sayı işareti + G)',
    spokenHint: '7 rakamı G harfiyle aynıdır: üstteki dört nokta (1, 2, 4, 5).',
    tactileTip: 'G harfi dizilimi: 1, 2, 4, 5.',
  },
  {
    letter: '8',
    dots: [1, 2, 5],
    unicode: '⠓',
    group: 'number',
    displayLabel: '8 Rakamı (Sayı işareti + H)',
    spokenHint: '8 rakamı H harfiyle aynıdır: birinci, ikinci ve beşinci noktalar.',
    tactileTip: 'H harfi dizilimi: 1, 2, 5.',
  },
  {
    letter: '9',
    dots: [2, 4],
    unicode: '⠊',
    group: 'number',
    displayLabel: '9 Rakamı (Sayı işareti + İ)',
    spokenHint: '9 rakamı ikinci ve dördüncü noktalardan oluşur.',
    tactileTip: '2 ve 4 numaralı noktalar.',
  },
  {
    letter: '0',
    dots: [2, 4, 5],
    unicode: '⠚',
    group: 'number',
    displayLabel: '0 Rakamı (Sayı işareti + J)',
    spokenHint: '0 rakamı J harfiyle aynıdır: ikinci, dördüncü ve beşinci noktalar.',
    tactileTip: 'J harfi dizilimi: 2, 4, 5.',
  },
];

/**
 * Standart Türkçe Braille Noktalama İşaretleri
 */
export const TURKISH_BRAILLE_PUNCTUATION: BrailleLetter[] = [
  {
    letter: '.',
    dots: [2, 5, 6],
    unicode: '⠲',
    group: 'punctuation',
    displayLabel: 'Nokta (.)',
    spokenHint: 'Nokta işareti ikinci, beşinci ve altıncı noktalardan oluşur.',
    tactileTip: '2, 5 ve 6 numaralı noktalar.',
  },
  {
    letter: ',',
    dots: [2],
    unicode: '⠂',
    group: 'punctuation',
    displayLabel: 'Virgül (,)',
    spokenHint: 'Virgül işareti yalnızca ikinci noktadan oluşur.',
    tactileTip: 'Sol orta (2. nokta).',
  },
  {
    letter: '?',
    dots: [2, 3, 6],
    unicode: '⠦',
    group: 'punctuation',
    displayLabel: 'Soru İşareti (?)',
    spokenHint: 'Soru işareti ikinci, üçüncü ve altıncı noktalardan oluşur.',
    tactileTip: 'Sol alt ikili ve sağ alt (2, 3, 6).',
  },
  {
    letter: '!',
    dots: [2, 3, 5],
    unicode: '⠖',
    group: 'punctuation',
    displayLabel: 'Ünlem İşareti (!)',
    spokenHint: 'Ünlem işareti ikinci, üçüncü ve beşinci noktalardan oluşur.',
    tactileTip: '2, 3 ve 5 numaralı noktalar.',
  },
  {
    letter: ':',
    dots: [2, 5],
    unicode: '⠒',
    group: 'punctuation',
    displayLabel: 'İki Nokta (:)',
    spokenHint: 'İki nokta işareti ikinci ve beşinci noktalardan oluşur.',
    tactileTip: 'Orta satır: 2 ve 5.',
  },
  {
    letter: '-',
    dots: [3, 6],
    unicode: '⠤',
    group: 'punctuation',
    displayLabel: 'Kısa Çizgi (-)',
    spokenHint: 'Kısa çizgi üçüncü ve altıncı noktalardan oluşur.',
    tactileTip: 'En alt satır: 3 ve 6.',
  },
];

/**
 * MEB Türkçe Braille Bir Harfli Temel Kısaltmalar (Örnek Set)
 */
export interface TurkishBrailleAbbreviation {
  code: string;
  word: string;
  dots: DotNumber[];
  unicode: string;
  hint: string;
}

export const TURKISH_BRAILLE_ABBREVIATIONS: TurkishBrailleAbbreviation[] = [
  { code: 'B', word: 'Büyük', dots: [1, 2], unicode: '⠃', hint: 'Tek başına B hücresi "Büyük" anlamına gelir.' },
  { code: 'Ç', word: 'Çok / Çünkü', dots: [1, 6], unicode: '⠡', hint: 'Tek başına Ç hücresi "Çok" kelimesini kısaltır.' },
  { code: 'D', word: 'Daha / Devlet', dots: [1, 4, 5], unicode: '⠙', hint: 'Tek başına D hücresi "Daha" kelimesini kısaltır.' },
  { code: 'E', word: 'Evet', dots: [1, 5], unicode: '⠑', hint: 'Tek başına E hücresi "Evet" anlamına gelir.' },
  { code: 'F', word: 'Fakat', dots: [1, 2, 4], unicode: '⠋', hint: 'Tek başına F hücresi "Fakat" anlamına gelir.' },
  { code: 'H', word: 'Her / Hepsi', dots: [1, 2, 5], unicode: '⠓', hint: 'Tek başına H hücresi "Her" kelimesini kısaltır.' },
  { code: 'İ', word: 'İçin / İki', dots: [2, 4], unicode: '⠊', hint: 'Tek başına İ hücresi "İçin" anlamına gelir.' },
  { code: 'N', word: 'Nasıl / Neden', dots: [1, 3, 4, 5], unicode: '⠝', hint: 'Tek başına N hücresi "Nasıl" kelimesini kısaltır.' },
  { code: 'S', word: 'Sonra', dots: [2, 3, 4], unicode: '⠎', hint: 'Tek başına S hücresi "Sonra" anlamına gelir.' },
  { code: 'V', word: 'Var', dots: [1, 2, 3, 6], unicode: '⠧', hint: 'Tek başına V hücresi "Var" anlamına gelir.' },
  { code: 'Y', word: 'Yok / Yarın', dots: [1, 3, 4, 5, 6], unicode: '⠽', hint: 'Tek başına Y hücresi "Yok" anlamına gelir.' },
  { code: 'Z', word: 'Zaman', dots: [1, 3, 5, 6], unicode: '⠵', hint: 'Tek başına Z hücresi "Zaman" anlamına gelir.' },
];

export const ALL_BRAILLE_PRACTICE_SYMBOLS: BrailleLetter[] = [
  ...TURKISH_BRAILLE_ALPHABET,
  ...TURKISH_BRAILLE_NUMBERS,
  ...TURKISH_BRAILLE_PUNCTUATION,
];

export const BRAILLE_MAP: Record<string, BrailleLetter> = Object.fromEntries(
  TURKISH_BRAILLE_ALPHABET.map((item) => [item.letter, item])
);

export const ALL_SYMBOLS_MAP: Record<string, BrailleLetter> = Object.fromEntries(
  ALL_BRAILLE_PRACTICE_SYMBOLS.map((item) => [item.letter, item])
);

export function normalizeDots(dots: DotNumber[]): DotNumber[] {
  return Array.from(new Set(dots)).sort((a, b) => a - b) as DotNumber[];
}

export function dotsKey(dots: DotNumber[]): string {
  return normalizeDots(dots).join(',');
}

const KEY_TO_LETTER: Record<string, BrailleLetter> = Object.fromEntries(
  TURKISH_BRAILLE_ALPHABET.map((item) => [dotsKey(item.dots), item])
);

export function matchDotsToLetter(dots: DotNumber[]): BrailleLetter | null {
  return KEY_TO_LETTER[dotsKey(dots)] ?? null;
}

export function getBrailleLetter(letter: string): BrailleLetter | undefined {
  const upper = letter.toLocaleUpperCase('tr-TR');
  return BRAILLE_MAP[upper] ?? ALL_SYMBOLS_MAP[upper] ?? ALL_SYMBOLS_MAP[letter];
}

export function formatDotsTurkish(dots: DotNumber[]): string {
  const sorted = normalizeDots(dots);
  if (sorted.length === 0) return 'Nokta seçilmedi';
  if (sorted.length === 1) return `${sorted[0]}. nokta`;
  return `${sorted.slice(0, -1).join(', ')} ve ${sorted[sorted.length - 1]}. noktalar`;
}

export function compareDotPatterns(expected: DotNumber[], actual: DotNumber[]): {
  isExactMatch: boolean;
  missingDots: DotNumber[];
  extraDots: DotNumber[];
} {
  const expSet = new Set(expected);
  const actSet = new Set(actual);
  const missingDots = normalizeDots(expected.filter((d) => !actSet.has(d)));
  const extraDots = normalizeDots(actual.filter((d) => !expSet.has(d)));
  return {
    isExactMatch: missingDots.length === 0 && extraDots.length === 0,
    missingDots,
    extraDots,
  };
}
