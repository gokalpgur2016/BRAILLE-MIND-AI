package com.braillemind.ai.engine;

import com.braillemind.ai.data.TurkishBrailleDb;
import com.braillemind.ai.model.AttemptRecord;
import com.braillemind.ai.model.BrailleLetter;

import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

public class ErrorDnaEngine {

    public static class Feedback {
        public final boolean exactMatch;
        public final List<Integer> missingDots;
        public final List<Integer> extraDots;
        public final String headline;
        public final String spokenMessage;

        public Feedback(boolean exactMatch, List<Integer> missingDots, List<Integer> extraDots,
                        String headline, String spokenMessage) {
            this.exactMatch = exactMatch;
            this.missingDots = missingDots;
            this.extraDots = extraDots;
            this.headline = headline;
            this.spokenMessage = spokenMessage;
        }
    }

    public static class Profile {
        public int totalAttempts;
        public int totalCorrect;
        public int overallAccuracy;
        public long totalStudyMs;
        public final int[] dotMissing = new int[7]; // 1..6
        public final int[] dotExtra = new int[7];   // 1..6
        public final int[] dotTotal = new int[7];   // 1..6
        public final List<Integer> weakestDots = new ArrayList<>();
        public final List<String> learnedLetters = new ArrayList<>();
        public final List<String> confusedSummary = new ArrayList<>();
        public final Map<String, Integer> letterRecentAcc = new HashMap<>();
    }

    public static class Recommendation {
        public final String title;
        public final String message;
        public final String reason;
        public final String focusLetter;

        public Recommendation(String title, String message, String reason, String focusLetter) {
            this.title = title;
            this.message = message;
            this.reason = reason;
            this.focusLetter = focusLetter;
        }
    }

    public static class LearnerSummary {
        public int levelNumber;
        public String levelTitle;
        public int dailyGoalTarget = 15;
        public int dailyAttemptsToday;
        public int dailyGoalPercent;
        public int overallProgressPercent;
        public String lastPracticedLetter;
    }

    public static Feedback evaluate(String targetLetter, List<Integer> actualDots) {
        BrailleLetter entry = TurkishBrailleDb.getByLetter(targetLetter);
        if (entry == null) {
            return new Feedback(false, Collections.emptyList(), Collections.emptyList(),
                    "Bilinmeyen harf", "Hedef harf bulunamadı.");
        }

        Set<Integer> expSet = new HashSet<>();
        for (int d : entry.dots) expSet.add(d);
        Set<Integer> actSet = new HashSet<>(actualDots);

        List<Integer> missing = new ArrayList<>();
        for (int d : entry.dots) {
            if (!actSet.contains(d)) missing.add(d);
        }
        List<Integer> extra = new ArrayList<>();
        for (int d : actSet) {
            if (!expSet.contains(d)) extra.add(d);
        }
        Collections.sort(missing);
        Collections.sort(extra);

        if (missing.isEmpty() && extra.isEmpty()) {
            return new Feedback(true, missing, extra,
                    "Harika! " + entry.letter + " harfini doğru oluşturdun.",
                    "Harika! " + entry.letter + " harfini doğru oluşturdun.");
        }

        if (actualDots.isEmpty()) {
            return new Feedback(false, missing, extra,
                    entry.letter + " harfi için henüz nokta seçmedin.",
                    entry.letter + " harfini oluşturmak için kutulara dokun. " + entry.spokenHint);
        }

        if (missing.size() == 1 && extra.isEmpty()) {
            int d = missing.get(0);
            String ord = capitalize(TurkishBrailleDb.getDotOrdinal(d));
            return new Feedback(false, missing, extra,
                    entry.letter + " harfine çok yaklaştın.",
                    entry.letter + " harfine çok yaklaştın. " + ord + " noktayı doldurman gerekiyor.");
        }

        if (extra.size() == 1 && missing.isEmpty()) {
            int d = extra.get(0);
            String ord = capitalize(TurkishBrailleDb.getDotOrdinal(d));
            return new Feedback(false, missing, extra,
                    entry.letter + " harfine çok yaklaştın.",
                    entry.letter + " harfine çok yaklaştın. " + ord + " noktayı boş bırakman gerekiyor.");
        }

        StringBuilder msg = new StringBuilder();
        msg.append(entry.letter).append(" harfine yaklaşıyorsun.");
        if (!missing.isEmpty()) {
            msg.append(" Eksik noktalar: ").append(joinDots(missing)).append('.');
        }
        if (!extra.isEmpty()) {
            msg.append(" Fazla noktalar: ").append(joinDots(extra)).append('.');
        }
        return new Feedback(false, missing, extra,
                entry.letter + " harfini biraz daha düzenleyelim.",
                msg.toString());
    }

    public static Profile computeProfile(List<AttemptRecord> attempts) {
        Profile p = new Profile();
        p.totalAttempts = attempts.size();

        Map<String, List<AttemptRecord>> byLetter = new HashMap<>();
        for (AttemptRecord r : attempts) {
            if (r.success) p.totalCorrect++;
            p.totalStudyMs += Math.min(r.durationMs, 120_000L);
            for (int d : r.missingDots) {
                if (d >= 1 && d <= 6) {
                    p.dotMissing[d]++;
                    p.dotTotal[d]++;
                }
            }
            for (int d : r.extraDots) {
                if (d >= 1 && d <= 6) {
                    p.dotExtra[d]++;
                    p.dotTotal[d]++;
                }
            }
            List<AttemptRecord> bucket = byLetter.get(r.targetLetter);
            if (bucket == null) {
                bucket = new ArrayList<>();
                byLetter.put(r.targetLetter, bucket);
            }
            bucket.add(r);
        }

        p.overallAccuracy = p.totalAttempts > 0
                ? Math.round((p.totalCorrect * 100f) / p.totalAttempts) : 0;

        List<Integer> dotsOrder = new ArrayList<>();
        for (int d = 1; d <= 6; d++) {
            if (p.dotTotal[d] > 0) dotsOrder.add(d);
        }
        Collections.sort(dotsOrder, new Comparator<Integer>() {
            @Override
            public int compare(Integer a, Integer b) {
                return Integer.compare(p.dotTotal[b], p.dotTotal[a]);
            }
        });
        p.weakestDots.addAll(dotsOrder);

        final Map<String, Integer> errCounts = new HashMap<>();
        for (BrailleLetter item : TurkishBrailleDb.getAlphabet()) {
            List<AttemptRecord> list = byLetter.get(item.letter);
            if (list == null || list.isEmpty()) {
                p.letterRecentAcc.put(item.letter, 0);
                continue;
            }
            int recentStart = Math.max(0, list.size() - 5);
            int recentOk = 0;
            int totalOk = 0;
            for (int i = 0; i < list.size(); i++) {
                if (list.get(i).success) {
                    totalOk++;
                    if (i >= recentStart) recentOk++;
                }
            }
            int recentCount = list.size() - recentStart;
            int recentAcc = Math.round((recentOk * 100f) / recentCount);
            p.letterRecentAcc.put(item.letter, recentAcc);
            if (list.size() >= 2 && recentAcc >= 80) {
                p.learnedLetters.add(item.letter);
            }
            int errs = list.size() - totalOk;
            if (errs > 0) {
                errCounts.put(item.letter, errs);
            }
        }

        List<String> confusedKeys = new ArrayList<>(errCounts.keySet());
        Collections.sort(confusedKeys, new Comparator<String>() {
            @Override
            public int compare(String a, String b) {
                return Integer.compare(errCounts.get(b), errCounts.get(a));
            }
        });
        for (int i = 0; i < Math.min(5, confusedKeys.size()); i++) {
            String k = confusedKeys.get(i);
            p.confusedSummary.add(k + " harfi (" + errCounts.get(k) + " hata)");
        }

        return p;
    }

    public static List<String> selectAdaptiveLetters(List<AttemptRecord> attempts, int count, String excludeLetter) {
        final Profile profile = computeProfile(attempts);
        final long now = System.currentTimeMillis();

        Map<String, Integer> attemptCounts = new HashMap<>();
        Map<String, Long> lastSeen = new HashMap<>();
        for (AttemptRecord r : attempts) {
            Integer prev = attemptCounts.get(r.targetLetter);
            attemptCounts.put(r.targetLetter, prev == null ? 1 : prev + 1);
            Long prevTime = lastSeen.get(r.targetLetter);
            if (prevTime == null || r.timestamp > prevTime) {
                lastSeen.put(r.targetLetter, r.timestamp);
            }
        }

        class Scored {
            final String letter;
            final double score;
            Scored(String l, double s) { letter = l; score = s; }
        }

        List<Scored> scored = new ArrayList<>();
        for (BrailleLetter item : TurkishBrailleDb.getAlphabet()) {
            if (item.letter.equals(excludeLetter)) continue;
            double score = 0;
            for (int d : item.dots) {
                score += profile.dotTotal[d] * 3.5;
            }
            int tries = attemptCounts.containsKey(item.letter) ? attemptCounts.get(item.letter) : 0;
            if (tries == 0) {
                score += 12.0;
            } else {
                int acc = profile.letterRecentAcc.containsKey(item.letter) ? profile.letterRecentAcc.get(item.letter) : 0;
                score += (100 - acc) * 0.45;
            }
            if (profile.learnedLetters.contains(item.letter) && lastSeen.containsKey(item.letter)) {
                double mins = (now - lastSeen.get(item.letter)) / 60000.0;
                score += Math.min(28.0, mins * 0.6);
                if (mins < 2.0) score -= 15.0;
            }
            scored.add(new Scored(item.letter, score));
        }

        Collections.sort(scored, new Comparator<Scored>() {
            @Override
            public int compare(Scored a, Scored b) {
                return Double.compare(b.score, a.score);
            }
        });

        List<String> out = new ArrayList<>();
        for (int i = 0; i < Math.min(count, scored.size()); i++) {
            out.add(scored.get(i).letter);
        }
        return out;
    }

    public static LearnerSummary computeLearnerSummary(List<AttemptRecord> attempts, int completedStagesCount, int totalStagesCount) {
        LearnerSummary s = new LearnerSummary();
        Profile p = computeProfile(attempts);
        int learnedCount = p.learnedLetters.size();

        if (learnedCount >= 24) {
            s.levelNumber = 5;
            s.levelTitle = "Türkçe Braille Ustası";
        } else if (learnedCount >= 16) {
            s.levelNumber = 4;
            s.levelTitle = "Akıcı Okuyucu";
        } else if (learnedCount >= 9) {
            s.levelNumber = 3;
            s.levelTitle = "Harf Kaşifi";
        } else if (learnedCount >= 3 || p.totalAttempts >= 10) {
            s.levelNumber = 2;
            s.levelTitle = "Temel Öğrenci";
        } else {
            s.levelNumber = 1;
            s.levelTitle = "Yeni Başlayan";
        }

        java.util.Calendar cal = java.util.Calendar.getInstance();
        cal.set(java.util.Calendar.HOUR_OF_DAY, 0);
        cal.set(java.util.Calendar.MINUTE, 0);
        cal.set(java.util.Calendar.SECOND, 0);
        cal.set(java.util.Calendar.MILLISECOND, 0);
        long startOfDayMs = cal.getTimeInMillis();

        int todayCount = 0;
        long latestTs = -1;
        String latestLetter = null;
        for (AttemptRecord r : attempts) {
            if (r.timestamp >= startOfDayMs) todayCount++;
            if (r.timestamp > latestTs) {
                latestTs = r.timestamp;
                latestLetter = r.targetLetter;
            }
        }
        s.dailyAttemptsToday = todayCount;
        s.dailyGoalPercent = Math.min(100, Math.round((todayCount * 100f) / s.dailyGoalTarget));
        s.lastPracticedLetter = latestLetter;

        int stageRatio = totalStagesCount > 0 ? Math.round((completedStagesCount * 100f) / totalStagesCount) : 0;
        int letterRatio = Math.round((learnedCount * 100f) / 29f);
        s.overallProgressPercent = Math.min(100, Math.round(stageRatio * 0.5f + letterRatio * 0.5f));
        return s;
    }

    public static List<Recommendation> buildRecommendations(List<AttemptRecord> attempts) {
        List<Recommendation> list = new ArrayList<>();
        if (attempts.isEmpty()) {
            list.add(new Recommendation(
                    "İlk Adımı Atmaya Hazırsın",
                    "Henüz kayıtlı alıştırma verin yok. A, B ve C harfleriyle başlayarak kendi Braille Hata DNA profilini oluşturabilirsin.",
                    "Sistem henüz hata kaydı görmediği için Türkçe Braille müfredatının 1. grup temel sesli harflerinden başlamayı önerir.",
                    "A"));
            return list;
        }

        Profile profile = computeProfile(attempts);
        if (profile.weakestDots.size() >= 2) {
            int d1 = profile.weakestDots.get(0);
            int d2 = profile.weakestDots.get(1);
            int sumErr = profile.dotTotal[d1] + profile.dotTotal[d2];
            String focus = "B";
            for (BrailleLetter b : TurkishBrailleDb.getAlphabet()) {
                if (b.hasDot(d1) && b.hasDot(d2)) {
                    focus = b.letter;
                    break;
                }
            }
            list.add(new Recommendation(
                    d1 + ". ve " + d2 + ". Nokta Odaklı Tekrar",
                    capitalize(TurkishBrailleDb.getDotOrdinal(d1)) + " ve " +
                            TurkishBrailleDb.getDotOrdinal(d2) + " noktaları sık karıştırıyorsun. Bunları birlikte tekrar edelim.",
                    "Hata DNA analizine göre son denemelerinde en fazla toplam " + sumErr + " hata bu iki nokta konumunda kaydedildi.",
                    focus));
        } else if (profile.weakestDots.size() == 1) {
            int d1 = profile.weakestDots.get(0);
            String focus = "B";
            for (BrailleLetter b : TurkishBrailleDb.getAlphabet()) {
                if (b.hasDot(d1)) { focus = b.letter; break; }
            }
            list.add(new Recommendation(
                    d1 + ". Nokta Pekiştirme",
                    capitalize(TurkishBrailleDb.getDotOrdinal(d1)) + " noktayı içeren harflerle kısa bir tekrar yapalım.",
                    "Şimdiye kadar yalnızca " + d1 + ". nokta konumunda " + profile.dotTotal[d1] + " hata tespit edildi.",
                    focus));
        }

        if (!profile.confusedSummary.isEmpty()) {
            String first = profile.confusedSummary.get(0);
            String letter = first.substring(0, 1);
            Integer acc = profile.letterRecentAcc.get(letter);
            int accVal = acc == null ? 0 : acc;
            list.add(new Recommendation(
                    letter + " Harfi Desteği",
                    "Bugün " + letter + " harfini biraz daha çalışalım. Adım adım pekiştirmek başarını artıracaktır.",
                    "Kayıtlarında " + first + " gözlendi; son deneme başarısı %" + accVal + " düzeyinde.",
                    letter));
        }

        if (!profile.learnedLetters.isEmpty()) {
            String sample = profile.learnedLetters.get(0);
            list.add(new Recommendation(
                    "Aralıklı Hatırlama",
                    "Öğrendiğin " + sample + " harfini unutmamak için kısa bir tazeleme çalışması yapabilirsin.",
                    sample + " harfi öğrenilmiş görünse de aralıklı tekrar kalıcı bellek pekiştirmesi sağlar.",
                    sample));
        }
        return list;
    }

    private static String joinDots(List<Integer> dots) {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < dots.size(); i++) {
            if (i > 0) sb.append(", ");
            sb.append(dots.get(i)).append('.');
        }
        return sb.toString();
    }

    private static String capitalize(String s) {
        if (s == null || s.isEmpty()) return "";
        return s.substring(0, 1).toUpperCase(new java.util.Locale("tr", "TR")) + s.substring(1);
    }
}
