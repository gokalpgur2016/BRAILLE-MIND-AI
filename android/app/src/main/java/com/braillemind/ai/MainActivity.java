package com.braillemind.ai;

import android.content.Intent;
import android.os.Bundle;
import android.view.View;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.ProgressBar;
import android.widget.TextView;

import com.braillemind.ai.data.TurkishBrailleDb;
import com.braillemind.ai.engine.ErrorDnaEngine;
import com.braillemind.ai.engine.TurkishTtsHelper;
import com.braillemind.ai.model.AttemptRecord;
import com.braillemind.ai.model.BrailleLetter;
import com.braillemind.ai.view.BrailleCellView;

import java.util.List;

public class MainActivity extends BaseBrailleActivity {

    private TurkishTtsHelper tts;
    private LinearLayout onboardingPanel;
    private LinearLayout dashboardPanel;
    private TextView txtResumeTitle, txtRealStats, txtTtsNotice;
    private TextView txtHomeLevel, txtHomeDailyLabel, txtHomeOverallLabel, txtHomeLastLetter;
    private TextView txtCardLearnMeta, txtCardTeacherMeta, txtCardAnalyticsMeta;
    private ProgressBar progressHomeDaily, progressHomeOverall;
    private BrailleCellView homePreviewCell;
    private Button btnContinueMain;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_main);
        applyInitialAccessibilityScaling();
        setupBottomNav("home");

        tts = new TurkishTtsHelper(this);

        onboardingPanel = findViewById(R.id.onboardingPanel);
        dashboardPanel = findViewById(R.id.dashboardPanel);
        txtResumeTitle = findViewById(R.id.txtResumeTitle);
        txtRealStats = findViewById(R.id.txtRealStats);
        txtTtsNotice = findViewById(R.id.txtTtsNotice);
        txtHomeLevel = findViewById(R.id.txtHomeLevel);
        txtHomeDailyLabel = findViewById(R.id.txtHomeDailyLabel);
        txtHomeOverallLabel = findViewById(R.id.txtHomeOverallLabel);
        txtHomeLastLetter = findViewById(R.id.txtHomeLastLetter);
        txtCardLearnMeta = findViewById(R.id.txtCardLearnMeta);
        txtCardTeacherMeta = findViewById(R.id.txtCardTeacherMeta);
        txtCardAnalyticsMeta = findViewById(R.id.txtCardAnalyticsMeta);
        progressHomeDaily = findViewById(R.id.progressHomeDaily);
        progressHomeOverall = findViewById(R.id.progressHomeOverall);
        homePreviewCell = findViewById(R.id.homePreviewCell);
        btnContinueMain = findViewById(R.id.btnContinueMain);

        if (homePreviewCell != null) {
            homePreviewCell.setInteractive(false);
            homePreviewCell.setShowNumbers(true);
        }

        tts.setStatusListener(new TurkishTtsHelper.StatusListener() {
            @Override
            public void onTtsStatusChanged(boolean ready, boolean turkishAvailable, String statusMessage) {
                runOnUiThread(new Runnable() {
                    @Override
                    public void run() {
                        if (ready && !turkishAvailable) {
                            txtTtsNotice.setText(statusMessage);
                            txtTtsNotice.setVisibility(View.VISIBLE);
                        } else {
                            txtTtsNotice.setVisibility(View.GONE);
                        }
                    }
                });
            }
        });

        // Onboarding buttons
        findViewById(R.id.btnOnboardSpeak).setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                tts.speak("Braille Mind uygulamasına hoş geldiniz. Bu uygulama sesli anlatım, etkileşimli altı kutu alıştırmaları ve Hata DNA analizi ile Türkçe Braille alfabesini öğretir.", true);
            }
        });

        findViewById(R.id.btnOnboardStart).setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                storage.setHasSeenOnboarding(true);
                storage.setStagePosition(0, 0);
                startActivityRespectingMotion(new Intent(MainActivity.this, LearnActivity.class));
            }
        });

        findViewById(R.id.btnOnboardContinue).setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                storage.setHasSeenOnboarding(true);
                refreshViewState();
            }
        });

        // Dashboard buttons
        findViewById(R.id.btnSpeakHome).setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                List<AttemptRecord> attempts = storage.getAttempts();
                int stageIdx = storage.getCurrentStageIndex();
                List<TurkishBrailleDb.CurriculumStage> stages = TurkishBrailleDb.getCurriculumStages();
                TurkishBrailleDb.CurriculumStage st = stages.get(Math.min(stageIdx, stages.size() - 1));
                if (attempts.isEmpty()) {
                    tts.speak("Ana kontrol panelindesiniz. Sıradaki ders: " + st.title + ". Öğrenmeye başlamak için Derse Devam Et düğmesine dokunabilirsiniz.", true);
                } else {
                    ErrorDnaEngine.Profile p = ErrorDnaEngine.computeProfile(attempts);
                    ErrorDnaEngine.LearnerSummary summary = ErrorDnaEngine.computeLearnerSummary(
                            attempts, storage.getCompletedStages().size(), stages.size());
                    tts.speak("Seviye " + summary.levelNumber + ", " + summary.levelTitle
                            + ". Bugün " + summary.dailyAttemptsToday + " deneme yaptınız, başarı oranınız yüzde "
                            + p.overallAccuracy + ". Kaldığınız ders: " + st.title, true);
                }
            }
        });

        btnContinueMain.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                startActivityRespectingMotion(new Intent(MainActivity.this, LearnActivity.class));
            }
        });

        findViewById(R.id.btnStartVoiceLesson).setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                Intent i = new Intent(MainActivity.this, LearnActivity.class);
                i.putExtra("autoVoice", true);
                startActivityRespectingMotion(i);
            }
        });

        findViewById(R.id.cardLearn).setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                startActivityRespectingMotion(new Intent(MainActivity.this, LearnActivity.class));
            }
        });

        findViewById(R.id.cardTeacher).setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                Intent i = new Intent(MainActivity.this, TeacherAnalyticsActivity.class);
                i.putExtra("mode", "teacher");
                startActivityRespectingMotion(i);
            }
        });

        findViewById(R.id.cardAnalytics).setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                Intent i = new Intent(MainActivity.this, TeacherAnalyticsActivity.class);
                i.putExtra("mode", "analytics");
                startActivityRespectingMotion(i);
            }
        });

        findViewById(R.id.cardWorksheets).setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                startActivityRespectingMotion(new Intent(MainActivity.this, WorksheetActivity.class));
            }
        });

        findViewById(R.id.cardSettings).setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                startActivityRespectingMotion(new Intent(MainActivity.this, SettingsActivity.class));
            }
        });

        findViewById(R.id.cardPractice).setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                startActivityRespectingMotion(new Intent(MainActivity.this, PracticeActivity.class));
            }
        });

        findViewById(R.id.cardResearch).setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                startActivityRespectingMotion(new Intent(MainActivity.this, ResearchActivity.class));
            }
        });
    }

    @Override
    protected void onResume() {
        super.onResume();
        refreshViewState();
    }

    private void refreshViewState() {
        boolean seen = storage.hasSeenOnboarding();
        onboardingPanel.setVisibility(seen ? View.GONE : View.VISIBLE);
        dashboardPanel.setVisibility(seen ? View.VISIBLE : View.GONE);

        List<TurkishBrailleDb.CurriculumStage> stages = TurkishBrailleDb.getCurriculumStages();
        int idx = Math.max(0, Math.min(stages.size() - 1, storage.getCurrentStageIndex()));
        TurkishBrailleDb.CurriculumStage current = stages.get(idx);
        int completedCount = storage.getCompletedStages().size();
        int remainingCount = Math.max(0, stages.size() - completedCount);

        List<AttemptRecord> attempts = storage.getAttempts();
        ErrorDnaEngine.Profile p = ErrorDnaEngine.computeProfile(attempts);
        ErrorDnaEngine.LearnerSummary summary = ErrorDnaEngine.computeLearnerSummary(
                attempts, completedCount, stages.size());

        txtHomeLevel.setText("Seviye " + summary.levelNumber + " · " + summary.levelTitle);
        txtHomeDailyLabel.setText("Günlük Hedef: " + summary.dailyAttemptsToday + " / " + summary.dailyGoalTarget);
        progressHomeDaily.setProgress(summary.dailyGoalPercent);

        txtHomeOverallLabel.setText("Genel İlerleme: %" + summary.overallProgressPercent);
        progressHomeOverall.setProgress(summary.overallProgressPercent);

        txtResumeTitle.setText(current.title);
        String previewChar = summary.lastPracticedLetter != null ? summary.lastPracticedLetter : "A";
        String lastInfo = summary.lastPracticedLetter != null
                ? ("Son çalışılan harf: " + summary.lastPracticedLetter + " · Kalan: " + remainingCount + " aşama")
                : ("Kalan: " + remainingCount + " aşama · Başlangıç harfi: A");
        txtHomeLastLetter.setText(lastInfo);

        if (homePreviewCell != null) {
            BrailleLetter bl = TurkishBrailleDb.getByLetter(previewChar);
            if (bl != null) {
                homePreviewCell.setActiveDots(bl.dots);
            }
        }

        txtCardLearnMeta.setText(completedCount + " / " + stages.size() + " aşama tamamlandı");
        txtCardAnalyticsMeta.setText(p.learnedLetters.size() + " / 29 harf öğrenildi");

        if (attempts.isEmpty()) {
            btnContinueMain.setText("Öğrenmeye Başla");
            txtRealStats.setText("Henüz deneme verisi yok · İlk dersinizle Hata DNA'nız oluşur");
            txtCardTeacherMeta.setText("Deneme sonrası kişisel profil oluşur");
        } else {
            btnContinueMain.setText("Derse Devam Et");
            String focus = p.weakestDots.isEmpty() ? "Dengeli" : (p.weakestDots.get(0) + ". nokta");
            txtRealStats.setText("Deneme: " + p.totalAttempts + "  |  Başarı: %" + p.overallAccuracy
                    + "  |  Öğrenilen: " + p.learnedLetters.size() + "/29");
            txtCardTeacherMeta.setText("Öncelikli odak: " + focus + " · Başarı: %" + p.overallAccuracy);
        }
    }

    @Override
    protected void onDestroy() {
        if (tts != null) tts.shutdown();
        super.onDestroy();
    }
}
