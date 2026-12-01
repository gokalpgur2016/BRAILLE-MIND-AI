package com.braillemind.ai;

import android.content.Intent;
import android.graphics.Typeface;
import android.os.Bundle;
import android.view.View;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.TextView;

import com.braillemind.ai.data.TurkishBrailleDb;
import com.braillemind.ai.engine.ErrorDnaEngine;
import com.braillemind.ai.engine.TurkishTtsHelper;
import com.braillemind.ai.model.AttemptRecord;

import java.util.List;

public class TeacherAnalyticsActivity extends BaseBrailleActivity {

    private TurkishTtsHelper tts;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_teacher_analytics);
        applyInitialAccessibilityScaling();
        setupBottomNav("analytics");

        tts = new TurkishTtsHelper(this);

        findViewById(R.id.btnBackAnalytics).setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) { finish(); }
        });

        List<AttemptRecord> attempts = storage.getAttempts();
        ErrorDnaEngine.Profile profile = ErrorDnaEngine.computeProfile(attempts);
        final List<ErrorDnaEngine.Recommendation> recs = ErrorDnaEngine.buildRecommendations(attempts);

        TextView txtKpis = findViewById(R.id.txtAnalyticsKpis);
        if (attempts.isEmpty()) {
            txtKpis.setText("Henüz kayıtlı alıştırma verisi yok. İlk derslerinizi tamamladığınızda gerçek başarı oranınız ve 6 nokta Hata DNA matrisiniz burada görünecektir.");
        } else {
            int mins = Math.max(1, Math.round(profile.totalStudyMs / 60000f));
            txtKpis.setText(
                    "Öğrenilen Harf: " + profile.learnedLetters.size() + " / 29\n" +
                    "Tamamlanan Aşama: " + storage.getCompletedStages().size() + " / " + TurkishBrailleDb.getCurriculumStages().size() + "\n" +
                    "Doğru Cevap Oranı: %" + profile.overallAccuracy + " (" + profile.totalCorrect + "/" + profile.totalAttempts + ")\n" +
                    "Toplam Çalışma Süresi: " + mins + " dakika"
            );
        }

        // 6-Dot Error DNA Matrix cards (2x3)
        int[] dotViewIds = {
                R.id.txtDotHeat1, R.id.txtDotHeat2, R.id.txtDotHeat3,
                R.id.txtDotHeat4, R.id.txtDotHeat5, R.id.txtDotHeat6
        };
        for (int d = 1; d <= 6; d++) {
            TextView tv = findViewById(dotViewIds[d - 1]);
            boolean highlight = !profile.weakestDots.isEmpty() &&
                    (profile.weakestDots.get(0) == d || (profile.weakestDots.size() > 1 && profile.weakestDots.get(1) == d));
            boolean warn = highlight && profile.dotTotal[d] > 0;
            String badge = warn ? " · Sık Hata" : "";
            tv.setText(d + ". Nokta" + badge + "\n" + profile.dotTotal[d] + " hata\nEksik: " + profile.dotMissing[d] + " · Fazla: " + profile.dotExtra[d]);
            if (warn) {
                tv.setBackgroundResource(R.drawable.bg_heat_warn);
                tv.setTextColor(getResources().getColor(R.color.bm_warn_text));
            } else {
                tv.setBackgroundResource(R.drawable.bg_heat_normal);
                tv.setTextColor(getResources().getColor(R.color.bm_text_primary));
            }
        }

        TextView txtConfused = findViewById(R.id.txtConfusedLetters);
        if (profile.confusedSummary.isEmpty()) {
            txtConfused.setText("Henüz karıştırılan harf kaydı yok.");
        } else {
            StringBuilder sb = new StringBuilder();
            for (String item : profile.confusedSummary) {
                if (sb.length() > 0) sb.append("  ·  ");
                sb.append(item);
            }
            txtConfused.setText(sb.toString());
        }

        final float density = getResources().getDisplayMetrics().density;
        int pad = Math.round(14 * density);
        int gap = Math.round(10 * density);

        LinearLayout recsContainer = findViewById(R.id.teacherRecommendationsList);
        for (final ErrorDnaEngine.Recommendation r : recs) {
            LinearLayout card = new LinearLayout(this);
            card.setOrientation(LinearLayout.VERTICAL);
            card.setBackgroundResource(R.drawable.bg_card_surface);
            card.setPadding(pad, pad, pad, pad);
            LinearLayout.LayoutParams cardLp = new LinearLayout.LayoutParams(
                    LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT);
            cardLp.bottomMargin = gap;
            card.setLayoutParams(cardLp);

            TextView title = new TextView(this);
            title.setText(r.title);
            title.setTextSize(16f);
            title.setTypeface(null, Typeface.BOLD);
            title.setTextColor(getResources().getColor(R.color.bm_text_primary));

            TextView msg = new TextView(this);
            msg.setText(r.message);
            msg.setTextSize(14f);
            msg.setTextColor(getResources().getColor(R.color.bm_text_secondary));
            msg.setPadding(0, Math.round(4 * density), 0, Math.round(8 * density));

            // "Neden bu ders?" açıklama bloğu
            LinearLayout reasonBox = new LinearLayout(this);
            reasonBox.setOrientation(LinearLayout.VERTICAL);
            reasonBox.setBackgroundResource(R.drawable.bg_card_elevated);
            reasonBox.setPadding(Math.round(10 * density), Math.round(8 * density), Math.round(10 * density), Math.round(8 * density));

            TextView reasonLabel = new TextView(this);
            reasonLabel.setText("NEDEN BU DERS?");
            reasonLabel.setTextSize(11f);
            reasonLabel.setTypeface(null, Typeface.BOLD);
            reasonLabel.setTextColor(getResources().getColor(R.color.bm_teal));

            TextView reasonBody = new TextView(this);
            reasonBody.setText(r.reason);
            reasonBody.setTextSize(13f);
            reasonBody.setTextColor(getResources().getColor(R.color.bm_text_primary));
            reasonBody.setPadding(0, Math.round(2 * density), 0, 0);

            reasonBox.addView(reasonLabel);
            reasonBox.addView(reasonBody);

            LinearLayout btnRow = new LinearLayout(this);
            btnRow.setOrientation(LinearLayout.HORIZONTAL);
            LinearLayout.LayoutParams rowLp = new LinearLayout.LayoutParams(
                    LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT);
            rowLp.topMargin = Math.round(10 * density);
            btnRow.setLayoutParams(rowLp);

            Button btnPractice = new Button(this);
            btnPractice.setText(r.focusLetter + " Harfini Çalış");
            btnPractice.setBackgroundTintList(android.content.res.ColorStateList.valueOf(getResources().getColor(R.color.bm_teal)));
            btnPractice.setTextColor(getResources().getColor(R.color.bm_on_teal));
            btnPractice.setTypeface(null, Typeface.BOLD);
            LinearLayout.LayoutParams pLp = new LinearLayout.LayoutParams(0, Math.round(48 * density), 1f);
            pLp.rightMargin = Math.round(8 * density);
            btnPractice.setLayoutParams(pLp);
            btnPractice.setOnClickListener(new View.OnClickListener() {
                @Override
                public void onClick(View v) {
                    Intent i = new Intent(TeacherAnalyticsActivity.this, PracticeActivity.class);
                    i.putExtra("focusLetter", r.focusLetter);
                    startActivityRespectingMotion(i);
                }
            });

            Button btnVoice = new Button(this);
            btnVoice.setText("Dinle");
            btnVoice.setBackgroundTintList(android.content.res.ColorStateList.valueOf(getResources().getColor(R.color.bm_surface_alt)));
            btnVoice.setTextColor(getResources().getColor(R.color.bm_text_primary));
            btnVoice.setLayoutParams(new LinearLayout.LayoutParams(
                    LinearLayout.LayoutParams.WRAP_CONTENT, Math.round(48 * density)));
            btnVoice.setOnClickListener(new View.OnClickListener() {
                @Override
                public void onClick(View v) {
                    tts.speak(r.title + ". " + r.message + " Neden bu ders: " + r.reason, true);
                }
            });

            btnRow.addView(btnPractice);
            btnRow.addView(btnVoice);

            card.addView(title);
            card.addView(msg);
            card.addView(reasonBox);
            card.addView(btnRow);
            recsContainer.addView(card);
        }

        findViewById(R.id.btnSpeakTeacher).setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                StringBuilder sb = new StringBuilder();
                for (ErrorDnaEngine.Recommendation r : recs) {
                    sb.append(r.title).append(". ").append(r.message).append(" Neden bu ders: ").append(r.reason).append(' ');
                }
                tts.speak(sb.toString(), true);
            }
        });
    }

    @Override
    protected void onDestroy() {
        if (tts != null) tts.shutdown();
        super.onDestroy();
    }
}
