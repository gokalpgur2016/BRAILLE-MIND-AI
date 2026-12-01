import type { CurriculumStage } from '../types/braille';

export const CURRICULUM_STAGES: CurriculumStage[] = [
  {
    id: 'stage-1-intro',
    stageNumber: 1,
    title: 'Braille Alfabesi Nedir?',
    subtitle: 'Dokunsal okuma yazma sisteminin temeli',
    group: 'intro',
    description:
      'Braille alfabesi, görme engelli bireylerin parmak uçlarıyla okuyup yazabilmesi için 1824 yılında Louis Braille tarafından geliştirilen kabartma nokta sistemidir. Bu uygulama sesli anlatım ve görsel kartlarla Braille mantığını öğretir; gerçek dokunsal okuma için kabartma materyallerle birlikte kullanılmalıdır.',
    voiceScript:
      'Braille Mind öğretim sistemine hoş geldiniz. Birinci aşamada Braille alfabesinin temelini öğreniyoruz. Braille, altı noktadan oluşan evrensel bir kabartma yazı sistemidir. Hazırsanız sonraki aşamaya geçelim.',
    letters: [],
    interactiveType: 'concept',
  },
  {
    id: 'stage-2-system',
    stageNumber: 2,
    title: 'Altı Noktalı Sistem Nasıl Çalışır?',
    subtitle: 'İki sütun ve üç satırlı hücre yapısı',
    group: 'system',
    description:
      'Her Braille karakteri, iki dikey sütun ve üç yatay satırdan oluşan altı noktalı bir hücre içinde yer alır. Sol sütunda 1, 2, 3 numaralı noktalar; sağ sütunda 4, 5, 6 numaralı noktalar bulunur. Siyah dolu kareler aktif noktayı, içi boş kareler ise pasif noktayı temsil eder.',
    voiceScript:
      'İkinci aşama: Altı noktalı sistem nasıl çalışır? Her harf, iki sütun ve üç satırdan oluşan altı kutuluk bir hücrede gösterilir. Siyah dolu kare aktif noktayı, içi boş kare ise pasif noktayı ifade eder.',
    letters: [],
    interactiveType: 'concept',
  },
  {
    id: 'stage-3-numbering',
    stageNumber: 3,
    title: 'Nokta Numaraları Nasıl Belirlenir?',
    subtitle: '1-2-3 sol sütun, 4-5-6 sağ sütun alıştırması',
    group: 'numbering',
    description:
      'Sol sütun yukarıdan aşağıya 1, 2, 3 olarak numaralanır. Sağ sütun yukarıdan aşağıya 4, 5, 6 olarak numaralanır. Aşağıdaki kutulara dokunarak her nokta numarasının yerini sesli olarak keşfedin ve istenen noktayı bulun.',
    voiceScript:
      'Üçüncü aşamada nokta numaralarını tanıyoruz. Sol sütun yukarıdan aşağıya bir, iki, üç; sağ sütun yukarıdan aşağıya dört, beş, altı numaradır. Şimdi kutulara dokunarak noktaları test edin.',
    letters: [],
    interactiveType: 'numbering',
  },
  {
    id: 'stage-4-first-letters',
    stageNumber: 4,
    title: 'İlk Harfler (A - E)',
    subtitle: 'Üst dört noktayı kullanan ilk beş harf',
    group: 'first-letters',
    description:
      'İlk olarak sadece 1, 2, 4 ve 5 numaralı noktaları kullanan A, B, C, D ve E harflerini öğreniyoruz. Bu beş harf tüm Braille alfabesinin temel taşını oluşturur.',
    voiceScript:
      'Dördüncü aşama: İlk harfler. Şimdi A, B, C, D ve E harflerini sırayla öğreneceğiz. Her harfi dinleyin ve altı kutuda oluşturun.',
    letters: ['A', 'B', 'C', 'D', 'E'],
    interactiveType: 'letters',
  },
  {
    id: 'stage-5-letter-groups',
    stageNumber: 5,
    title: 'Harf Grupları (F - Z)',
    subtitle: '3. noktanın eklenmesiyle türetilen düzenli harfler',
    group: 'groups',
    description:
      'Braille alfabesi sistematik bir yapıya sahiptir. İlk satırdaki harflere 3. nokta eklenerek K, L, M, N, O harfleri; 3. ve 6. noktalar eklenerek U, V, Y, Z grubu oluşur.',
    voiceScript:
      'Beşinci aşama: Harf grupları. Bu bölümde F harfinden Z harfine kadar temel harf gruplarını öğreneceksiniz.',
    letters: ['F', 'G', 'H', 'J', 'K', 'L', 'M', 'N', 'O', 'P', 'R', 'S', 'T', 'U', 'V', 'Y', 'Z'],
    interactiveType: 'letters',
  },
  {
    id: 'stage-6-turkish-letters',
    stageNumber: 6,
    title: 'Türkçe Braille Harfleri',
    subtitle: 'Ç, Ğ, I, İ, Ö, Ş, Ü harflerinin nokta dizilimleri',
    group: 'turkish-special',
    description:
      'Türkçeye özgü Ç (1-6), Ğ (1-2-6), noktasız I (3-5), noktalı İ (2-4), Ö (2-4-6), Ş (1-4-6) ve Ü (1-2-5-6) harflerini uluslararası Türk Braille standardına göre öğrenin.',
    voiceScript:
      'Altıncı aşama: Türkçe Braille harfleri. Ç, Yumuşak G, noktasız I, noktalı İ, Ö, Ş ve Ü harflerinin standart altı noktalı dizilimlerini çalışacağız.',
    letters: ['Ç', 'Ğ', 'I', 'İ', 'Ö', 'Ş', 'Ü'],
    interactiveType: 'letters',
  },
  {
    id: 'stage-7-words',
    stageNumber: 7,
    title: 'Kelimeler',
    subtitle: 'Öğrenilen harfleri birleştirerek kelime oluşturma',
    group: 'words',
    description:
      'Tek tek harflerin ardından kısa Türkçe kelimeleri hücre hücre kodlayın: EL, AL, EV, AT, GÜL, ÇAY, KUŞ.',
    voiceScript:
      'Yedinci aşama: Kelimeler. Şimdi öğrendiğiniz harfleri birleştirerek anlamlı Türkçe kelimeler oluşturacaksınız.',
    letters: [],
    words: ['EL', 'AL', 'EV', 'AT', 'GÜL', 'ÇAY', 'KUŞ'],
    interactiveType: 'words',
  },
  {
    id: 'stage-8-review',
    stageNumber: 8,
    title: 'Tekrar Çalışmaları (Hata DNA\'sı)',
    subtitle: 'Kişisel hata profilinize göre uyarlanmış tekrarlar',
    group: 'review',
    description:
      'Braille Hata DNA\'sı algoritması şimdiye kadar zorlandığınız noktaları ve karıştırdığınız harfleri tespit ederek size özel tekrar sırası oluşturur. Başardığınız harfler de aralıklı tekrar için zaman zaman sorulur.',
    voiceScript:
      'Sekizinci aşama: Kişiselleştirilmiş tekrar çalışmaları. Hata DNA analizi en çok karıştırdığınız noktalar için size özel sorular hazırladı.',
    letters: ['A', 'B', 'C', 'Ç', 'Ğ', 'İ', 'Ö', 'Ş', 'Ü'],
    interactiveType: 'adaptive-review',
  },
  {
    id: 'stage-9-assessment',
    stageNumber: 9,
    title: 'Değerlendirme Testi',
    subtitle: 'İpuçsuz kapsamlı Türkçe Braille değerlendirmesi',
    group: 'assessment',
    description:
      'Öğretim sürecinin değerlendirme aşamasında farklı gruplardan seçilen harfleri ipucu kullanmadan yanıtlayın. Sonuçlarınız Gelişim Analizi bölümüne işlenir.',
    voiceScript:
      'Dokuzuncu aşama: Değerlendirme testi. Bu testte ipucu olmadan sorulan harfleri altı kutuda oluşturacaksınız. Başarılar dileriz.',
    letters: ['A', 'B', 'C', 'Ç', 'E', 'Ğ', 'I', 'İ', 'K', 'Ö', 'Ş', 'Ü'],
    interactiveType: 'assessment',
  },
  {
    id: 'stage-10-numbers-punctuation',
    stageNumber: 10,
    title: 'Sayılar ve Noktalama İşaretleri',
    subtitle: 'Sayı işareti (3-4-5-6), 0–9 rakamlar ve temel noktalama',
    group: 'numbers-punctuation',
    description:
      'Türkçe Braille sisteminde rakamlar önüne Sayı İşareti (3-4-5-6) getirilerek A–J dizilimleriyle yazılır. Bu aşamada Sayı İşareti, 0–9 rakamları ve nokta, virgül, soru ile ünlem işaretlerini öğrenin.',
    voiceScript:
      'Onuncu aşama: Sayılar ve noktalama işaretleri. Önce sayı işaretini, ardından sıfırdan dokuza rakamları ve temel noktalama işaretlerini çalışacağız.',
    letters: ['#', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '.', ',', '?', '!', ':', '-'],
    interactiveType: 'symbols',
  },
  {
    id: 'stage-11-abbreviations-sentences',
    stageNumber: 11,
    title: 'Kısaltmalar ve Cümle Kurma',
    subtitle: 'MEB bir harfli kısaltmalar ve çok hücreli cümle pratiği',
    group: 'abbreviations-sentences',
    description:
      'MEB Türkçe Braille tek harfli kısaltmalarını tanıyın ve harf, rakam ile noktalama işaretlerini birleştirerek tam cümleleri hücre hücre oluşturun.',
    voiceScript:
      'On birinci aşama: Kısaltmalar ve cümle kurma. Hem temel Türkçe Braille kısaltmalarını görecek hem de tam cümleleri hücre hücre yazacaksınız.',
    letters: [],
    sentences: ['ALİ EVDE.', 'EVET, İYİ!', 'BUGÜN 2 ELMA.', 'NASILSIN?'],
    interactiveType: 'sentences',
  },
];
