package com.braillemind.ai.data;

import com.braillemind.ai.model.BrailleLetter;

import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

public class TurkishBrailleDb {

    public static class CurriculumStage {
        public final int stageNumber;
        public final String id;
        public final String title;
        public final String subtitle;
        public final String description;
        public final String voiceScript;
        public final String type; // concept, numbering, letters, words, adaptive, assessment
        public final String[] items;

        public CurriculumStage(int stageNumber, String id, String title, String subtitle,
                               String description, String voiceScript, String type, String[] items) {
            this.stageNumber = stageNumber;
            this.id = id;
            this.title = title;
            this.subtitle = subtitle;
            this.description = description;
            this.voiceScript = voiceScript;
            this.type = type;
            this.items = items;
        }
    }

    private static final Locale TR_LOCALE = new Locale("tr", "TR");
    private static final List<BrailleLetter> ALPHABET = new ArrayList<>();
    private static final Map<String, BrailleLetter> LETTER_MAP = new HashMap<>();
    private static final Map<String, BrailleLetter> KEY_MAP = new HashMap<>();

    static {
        add("A", new int[]{1}, "latin", "A harfi yalnızca birinci noktadan oluşur. Sol sütunun en üstündeki kutuyu doldur.", "Sol sütun en üst nokta.");
        add("B", new int[]{1, 2}, "latin", "B harfi birinci ve ikinci noktalardan oluşur. Sol sütundaki ilk iki kutuyu doldur.", "Sol sütun üst ve orta.");
        add("C", new int[]{1, 4}, "latin", "C harfi birinci ve dördüncü noktalardan oluşur. En üst satırdaki iki kutuyu yan yana doldur.", "Üst satır sol ve sağ.");
        add("Ç", new int[]{1, 6}, "turkish", "Ç harfi birinci ve altıncı noktalardan oluşur. Sol üst ve sağ en alt kutuyu doldur.", "Sol üst (1) ve sağ en alt (6).");
        add("D", new int[]{1, 4, 5}, "latin", "D harfi birinci, dördüncü ve beşinci noktalardan oluşur.", "1, 4 ve 5 numaralı noktalar.");
        add("E", new int[]{1, 5}, "latin", "E harfi birinci ve beşinci noktalardan oluşur. Sol üst ve sağ orta kutuyu çapraz doldur.", "Sol üst (1) ve sağ orta (5).");
        add("F", new int[]{1, 2, 4}, "latin", "F harfi birinci, ikinci ve dördüncü noktalardan oluşur.", "Sol ilk iki (1, 2) ve sağ üst (4).");
        add("G", new int[]{1, 2, 4, 5}, "latin", "G harfi birinci, ikinci, dördüncü ve beşinci noktalardan oluşur.", "Üst dörtlü kare (1, 2, 4, 5).");
        add("Ğ", new int[]{1, 2, 6}, "turkish", "Yumuşak G harfi birinci, ikinci ve altıncı noktalardan oluşur.", "Sol ilk iki (1, 2) ve sağ en alt (6).");
        add("H", new int[]{1, 2, 5}, "latin", "H harfi birinci, ikinci ve beşinci noktalardan oluşur.", "Sol ilk iki (1, 2) ve sağ orta (5).");
        add("I", new int[]{3, 5}, "turkish", "Noktasız I harfi üçüncü ve beşinci noktalardan oluşur.", "Sol en alt (3) ve sağ orta (5).");
        add("İ", new int[]{2, 4}, "turkish", "Noktalı İ harfi ikinci ve dördüncü noktalardan oluşur.", "Sol orta (2) ve sağ üst (4).");
        add("J", new int[]{2, 4, 5}, "latin", "J harfi ikinci, dördüncü ve beşinci noktalardan oluşur.", "Sol orta (2) ve sağ üst ikili (4, 5).");
        add("K", new int[]{1, 3}, "latin", "K harfi birinci ve üçüncü noktalardan oluşur.", "Sol sütun üst ve alt (1, 3).");
        add("L", new int[]{1, 2, 3}, "latin", "L harfi birinci, ikinci ve üçüncü noktalardan oluşur. Sol sütunun tamamını doldur.", "Sol sütun tamamı (1, 2, 3).");
        add("M", new int[]{1, 3, 4}, "latin", "M harfi birinci, üçüncü ve dördüncü noktalardan oluşur.", "1, 3 ve 4 numaralı noktalar.");
        add("N", new int[]{1, 3, 4, 5}, "latin", "N harfi birinci, üçüncü, dördüncü ve beşinci noktalardan oluşur.", "1, 3, 4 ve 5 numaralı noktalar.");
        add("O", new int[]{1, 3, 5}, "latin", "O harfi birinci, üçüncü ve beşinci noktalardan oluşur.", "1, 3 ve 5 numaralı noktalar.");
        add("Ö", new int[]{2, 4, 6}, "turkish", "Ö harfi ikinci, dördüncü ve altıncı noktalardan oluşur.", "2, 4 ve 6 numaralı noktalar.");
        add("P", new int[]{1, 2, 3, 4}, "latin", "P harfi birinci, ikinci, üçüncü ve dördüncü noktalardan oluşur.", "Sol sütun tamamı ve sağ üst (4).");
        add("R", new int[]{1, 2, 3, 5}, "latin", "R harfi birinci, ikinci, üçüncü ve beşinci noktalardan oluşur.", "Sol sütun tamamı ve sağ orta (5).");
        add("S", new int[]{2, 3, 4}, "latin", "S harfi ikinci, üçüncü ve dördüncü noktalardan oluşur.", "2, 3 ve 4 numaralı noktalar.");
        add("Ş", new int[]{1, 4, 6}, "turkish", "Ş harfi birinci, dördüncü ve altıncı noktalardan oluşur.", "1, 4 ve 6 numaralı noktalar.");
        add("T", new int[]{2, 3, 4, 5}, "latin", "T harfi ikinci, üçüncü, dördüncü ve beşinci noktalardan oluşur.", "2, 3, 4 ve 5 numaralı noktalar.");
        add("U", new int[]{1, 3, 6}, "latin", "U harfi birinci, üçüncü ve altıncı noktalardan oluşur.", "1, 3 ve 6 numaralı noktalar.");
        add("Ü", new int[]{1, 2, 5, 6}, "turkish", "Ü harfi birinci, ikinci, beşinci ve altıncı noktalardan oluşur.", "1, 2, 5 ve 6 numaralı noktalar.");
        add("V", new int[]{1, 2, 3, 6}, "latin", "V harfi birinci, ikinci, üçüncü ve altıncı noktalardan oluşur.", "Sol sütun tamamı ve sağ en alt (6).");
        add("Y", new int[]{1, 3, 4, 5, 6}, "latin", "Y harfi yalnızca ikinci nokta hariç tüm noktalardan oluşur.", "2. nokta hariç tüm noktalar.");
        add("Z", new int[]{1, 3, 5, 6}, "latin", "Z harfi birinci, üçüncü, beşinci ve altıncı noktalardan oluşur.", "1, 3, 5 ve 6 numaralı noktalar.");
    }

    private static void add(String letter, int[] dots, String group, String hint, String tip) {
        BrailleLetter item = new BrailleLetter(letter, dots, group, hint, tip);
        ALPHABET.add(item);
        LETTER_MAP.put(letter.toUpperCase(TR_LOCALE), item);
        KEY_MAP.put(dotsKey(dots), item);
    }

    public static List<BrailleLetter> getAlphabet() {
        return Collections.unmodifiableList(ALPHABET);
    }

    public static BrailleLetter getByLetter(String letter) {
        if (letter == null) return null;
        return LETTER_MAP.get(letter.toUpperCase(TR_LOCALE));
    }

    public static BrailleLetter matchDots(List<Integer> dots) {
        List<Integer> sorted = new ArrayList<>(dots);
        Collections.sort(sorted);
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < sorted.size(); i++) {
            if (i > 0) sb.append(',');
            sb.append(sorted.get(i));
        }
        return KEY_MAP.get(sb.toString());
    }

    public static String dotsKey(int[] dots) {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < dots.length; i++) {
            if (i > 0) sb.append(',');
            sb.append(dots[i]);
        }
        return sb.toString();
    }

    public static String formatDotsTurkish(List<Integer> dots) {
        if (dots == null || dots.isEmpty()) return "Nokta seçilmedi";
        List<Integer> sorted = new ArrayList<>(dots);
        Collections.sort(sorted);
        if (sorted.size() == 1) return sorted.get(0) + ". nokta";
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < sorted.size() - 1; i++) {
            if (i > 0) sb.append(", ");
            sb.append(sorted.get(i));
        }
        sb.append(" ve ").append(sorted.get(sorted.size() - 1)).append(". noktalar");
        return sb.toString();
    }

    public static String formatDotsTurkish(int[] dots) {
        List<Integer> list = new ArrayList<>();
        for (int d : dots) list.add(d);
        return formatDotsTurkish(list);
    }

    public static String getDotOrdinal(int dot) {
        switch (dot) {
            case 1: return "birinci";
            case 2: return "ikinci";
            case 3: return "üçüncü";
            case 4: return "dördüncü";
            case 5: return "beşinci";
            case 6: return "altıncı";
            default: return dot + ".";
        }
    }

    public static String getDotPositionName(int dot) {
        switch (dot) {
            case 1: return "sol üst (1. nokta)";
            case 2: return "sol orta (2. nokta)";
            case 3: return "sol alt (3. nokta)";
            case 4: return "sağ üst (4. nokta)";
            case 5: return "sağ orta (5. nokta)";
            case 6: return "sağ alt (6. nokta)";
            default: return dot + ". nokta";
        }
    }

    public static List<CurriculumStage> getCurriculumStages() {
        List<CurriculumStage> stages = new ArrayList<>();
        stages.add(new CurriculumStage(
                1, "stage-1-intro", "1. Braille Alfabesi Nedir?",
                "Kabartma okuma yazma sisteminin temeli",
                "Braille alfabesi, görme engelli bireylerin parmak uçlarıyla okuyup yazabilmesi için geliştirilen altı noktalı kabartma yazı sistemidir. Kâğıt üzerindeki kareler görsel eğitim içindir; bağımsız öğrenim için gerçek dokunsal materyaller ve sesli eğitimle birlikte kullanılmalıdır.",
                "Birinci aşama: Braille alfabesi nedir? Braille altı noktadan oluşan evrensel bir kabartma yazı sistemidir.",
                "concept", new String[]{}
        ));
        stages.add(new CurriculumStage(
                2, "stage-2-system", "2. Altı Noktalı Sistem Nasıl Çalışır?",
                "İki sütun ve üç satırlı hücre düzeni",
                "Her Braille hücresi iki dikey sütun ve üç yatay satırdan oluşur. Siyah dolu kare aktif noktayı, içi boş kare ise pasif noktayı gösterir.",
                "İkinci aşama: Altı noktalı sistem iki sütun ve üç satırdan oluşur. Siyah dolu kare aktif noktayı, içi boş kare pasif noktayı gösterir.",
                "concept", new String[]{}
        ));
        stages.add(new CurriculumStage(
                3, "stage-3-numbering", "3. Nokta Numaraları Nasıl Belirlenir?",
                "Sol sütun 1-2-3, sağ sütun 4-5-6",
                "Sol sütun yukarıdan aşağıya 1, 2, 3; sağ sütun yukarıdan aşağıya 4, 5, 6 olarak numaralanır. Kutulara dokunarak numaraları öğrenin.",
                "Üçüncü aşama: Sol sütun yukarıdan aşağıya bir, iki, üç; sağ sütun dört, beş, altı numaradır.",
                "numbering", new String[]{"1", "2", "3", "4", "5", "6"}
        ));
        stages.add(new CurriculumStage(
                4, "stage-4-first", "4. İlk Harfler (A - E)",
                "Temel üst noktalarla ilk beş harf",
                "A (1), B (1-2), C (1-4), D (1-4-5) ve E (1-5) harflerini sesli anlatımla öğrenin ve altı kutuda oluşturun.",
                "Dördüncü aşama: İlk harfler. A, B, C, D ve E harflerini sırayla çalışalım.",
                "letters", new String[]{"A", "B", "C", "D", "E"}
        ));
        stages.add(new CurriculumStage(
                5, "stage-5-groups", "5. Harf Grupları (F - Z)",
                "3. ve 6. noktalarla türetilen harfler",
                "F'den Z'ye kadar tüm standart harf gruplarını sistematik nokta kurallarıyla çalışın.",
                "Beşinci aşama: Harf grupları. F harfinden Z harfine kadar temel harf gruplarını çalışıyoruz.",
                "letters", new String[]{"F", "G", "H", "J", "K", "L", "M", "N", "O", "P", "R", "S", "T", "U", "V", "Y", "Z"}
        ));
        stages.add(new CurriculumStage(
                6, "stage-6-turkish", "6. Türkçe Braille Harfleri",
                "Ç, Ğ, I, İ, Ö, Ş, Ü harfleri",
                "Türkçeye özgü Ç (1-6), Ğ (1-2-6), I (3-5), İ (2-4), Ö (2-4-6), Ş (1-4-6) ve Ü (1-2-5-6) harflerini öğrenin.",
                "Altıncı aşama: Türkçe Braille harfleri. Ç, Yumuşak G, I, İ, Ö, Ş ve Ü harflerini öğreniyoruz.",
                "letters", new String[]{"Ç", "Ğ", "I", "İ", "Ö", "Ş", "Ü"}
        ));
        stages.add(new CurriculumStage(
                7, "stage-7-words", "7. Kelimeler",
                "Kısa Türkçe kelimeleri harf harf kodlama",
                "Öğrenilen harfleri birleştirerek EL, AL, EV, AT, GÜL, ÇAY ve KUŞ kelimelerini oluşturun.",
                "Yedinci aşama: Kelimeler. Şimdi kısa Türkçe kelimeleri harf harf kodlayacağız.",
                "words", new String[]{"EL", "AL", "EV", "AT", "GÜL", "ÇAY", "KUŞ"}
        ));
        stages.add(new CurriculumStage(
                8, "stage-8-review", "8. Tekrar Çalışmaları (Hata DNA'sı)",
                "Zorlanılan noktalara göre kişisel tekrar",
                "Braille Hata DNA'sı algoritması en sık unuttuğunuz noktalar için özel tekrar soruları seçer.",
                "Sekizinci aşama: Hata DNA'sı destekli kişisel tekrar çalışmaları.",
                "adaptive", new String[]{"A", "B", "C", "Ç", "Ğ", "İ", "Ö", "Ş", "Ü"}
        ));
        stages.add(new CurriculumStage(
                9, "stage-9-assessment", "9. Değerlendirme Testi",
                "İpuçsuz kapsamlı değerlendirme",
                "Referans şema olmadan sorulan harfleri altı kutuda oluşturun. Sonuçlar Gelişim Analizine kaydedilir.",
                "Dokuzuncu aşama: Değerlendirme testi. Başarılar dileriz.",
                "assessment", new String[]{"A", "B", "C", "Ç", "E", "Ğ", "I", "İ", "K", "Ö", "Ş", "Ü"}
        ));
        return stages;
    }
}
