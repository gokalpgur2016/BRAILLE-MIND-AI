package com.braillemind.ai;

import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.os.CountDownTimer;
import android.view.View;
import android.widget.Button;
import android.widget.EditText;
import android.widget.LinearLayout;
import android.widget.RadioButton;
import android.widget.TextView;

import androidx.core.content.FileProvider;

import com.braillemind.ai.data.TurkishBrailleDb;
import com.braillemind.ai.engine.ErrorDnaEngine;
import com.braillemind.ai.model.AttemptRecord;
import com.braillemind.ai.model.BrailleLetter;
import com.braillemind.ai.model.ResearchSession;
import com.braillemind.ai.view.BrailleCellView;

import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

public class ResearchActivity extends BaseBrailleActivity {

    private static final String[] STANDARD_SEQ = {"A", "B", "C", "Ç", "D", "E", "F", "G", "Ğ", "H", "I", "İ", "Ö", "Ş", "Ü"};

    private EditText editCode;
    private RadioButton radioMethodA, radioMethodB;
    private LinearLayout setupPanel, runPanel;
    private TextView txtTimer, txtTarget, txtFeedback, txtSummary;
    private BrailleCellView researchCell;
    private Button btnFinish;

    private CountDownTimer timer;
    private boolean running = false;
    private String currentLetter = "A";
    private int stdIndex = 0;
    private long sessionStartMs;
    private long trialStartMs;
    private final List<AttemptRecord> sessionAttempts = new ArrayList<>();
    private List<ResearchSession> allSessions;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_research);
        applyInitialAccessibilityScaling();
        setupBottomNav("analytics");

        allSessions = storage.getResearchSessions();
        editCode = findViewById(R.id.editResearchCode);
        radioMethodA = findViewById(R.id.radioMethodA);
        radioMethodB = findViewById(R.id.radioMethodB);
        setupPanel = findViewById(R.id.researchSetupPanel);
        runPanel = findViewById(R.id.researchRunPanel);
        txtTimer = findViewById(R.id.txtResearchTimer);
        txtTarget = findViewById(R.id.txtResearchTarget);
        txtFeedback = findViewById(R.id.txtResearchFeedback);
        txtSummary = findViewById(R.id.txtResearchSummary);
        researchCell = findViewById(R.id.researchCell);
        btnFinish = findViewById(R.id.btnResearchFinish);

        researchCell.setInteractive(true);
        researchCell.setShowNumbers(true);

        findViewById(R.id.btnBackResearch).setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) { finish(); }
        });

        findViewById(R.id.btnResearchStart).setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) { startExperiment(); }
        });

        findViewById(R.id.btnResearchSubmit).setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) { submitTrial(); }
        });

        findViewById(R.id.btnResearchClear).setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) { researchCell.clearDots(); }
        });

        btnFinish.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) { finishExperiment(); }
        });

        findViewById(R.id.btnResearchCsv).setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) { exportCsv(); }
        });

        renderComparisonSummary();
    }

    private void startExperiment() {
        running = true;
        sessionAttempts.clear();
        stdIndex = 0;
        currentLetter = radioMethodA.isChecked() ? STANDARD_SEQ[0] : "A";
        sessionStartMs = System.currentTimeMillis();
        trialStartMs = System.currentTimeMillis();

        setupPanel.setVisibility(View.GONE);
        runPanel.setVisibility(View.VISIBLE);
        txtTarget.setText("Hedef Harf: " + currentLetter);
        txtFeedback.setText("");
        researchCell.clearDots();

        if (timer != null) timer.cancel();
        timer = new CountDownTimer(180_000L, 1000L) {
            @Override
            public void onTick(long msLeft) {
                int sec = (int) (msLeft / 1000L);
                txtTimer.setText(String.format("%02d:%02d", sec / 60, sec % 60));
            }

            @Override
            public void onFinish() {
                if (running) finishExperiment();
            }
        }.start();
    }

    private void submitTrial() {
        BrailleLetter bl = TurkishBrailleDb.getByLetter(currentLetter);
        if (bl == null) return;
        List<Integer> actual = researchCell.getActiveDots();
        ErrorDnaEngine.Feedback fb = ErrorDnaEngine.evaluate(bl.letter, actual);

        AttemptRecord rec = new AttemptRecord();
        rec.timestamp = System.currentTimeMillis();
        rec.targetLetter = bl.letter;
        for (int d : bl.dots) rec.expectedDots.add(d);
        rec.actualDots.addAll(actual);
        rec.missingDots.addAll(fb.missingDots);
        rec.extraDots.addAll(fb.extraDots);
        rec.attemptNumber = 1;
        rec.success = fb.exactMatch;
        rec.durationMs = Math.max(250L, System.currentTimeMillis() - trialStartMs);
        rec.source = "research";
        sessionAttempts.add(rec);

        txtFeedback.setText("Son yanıt: " + fb.headline);
        researchCell.clearDots();
        trialStartMs = System.currentTimeMillis();

        if (radioMethodA.isChecked()) {
            stdIndex = (stdIndex + 1) % STANDARD_SEQ.length;
            currentLetter = STANDARD_SEQ[stdIndex];
        } else {
            List<String> next = ErrorDnaEngine.selectAdaptiveLetters(sessionAttempts, 3, currentLetter);
            currentLetter = next.isEmpty() ? "B" : next.get(0);
        }
        txtTarget.setText("Hedef Harf: " + currentLetter);
    }

    private void finishExperiment() {
        running = false;
        if (timer != null) timer.cancel();

        long end = System.currentTimeMillis();
        int total = sessionAttempts.size();
        int ok = 0;
        long sumDur = 0;
        Set<String> letters = new HashSet<>();
        for (AttemptRecord r : sessionAttempts) {
            if (r.success) ok++;
            sumDur += r.durationMs;
            letters.add(r.targetLetter);
        }

        ResearchSession s = new ResearchSession();
        s.id = "res-" + end;
        String code = editCode.getText().toString().trim();
        s.participantCode = code.isEmpty() ? "KAT-001" : code;
        s.method = radioMethodA.isChecked() ? "A_STANDARD" : "B_ADAPTIVE";
        s.startedAt = sessionStartMs;
        s.endedAt = end;
        s.durationLimitSec = 180;
        s.actualDurationSec = Math.max(1, (int) ((end - sessionStartMs) / 1000L));
        s.totalTrials = total;
        s.correctTrials = ok;
        s.totalErrors = total - ok;
        s.avgResponseMs = total > 0 ? (sumDur / total) : 0;
        s.accuracyPercent = total > 0 ? Math.round((ok * 100f) / total) : 0;
        StringBuilder lsb = new StringBuilder();
        for (String l : letters) {
            if (lsb.length() > 0) lsb.append(' ');
            lsb.append(l);
        }
        s.lettersPracticed = lsb.toString();

        allSessions.add(0, s);
        storage.saveResearchSessions(allSessions);

        runPanel.setVisibility(View.GONE);
        setupPanel.setVisibility(View.VISIBLE);
        renderComparisonSummary();
    }

    private void renderComparisonSummary() {
        if (allSessions.isEmpty()) {
            txtSummary.setText("Henüz kaydedilmiş deney oturumu yok. Katılımcı kimliği toplanmadan anonim kodlarla kayıt alınır.");
            return;
        }
        int aCount = 0, bCount = 0;
        int aAcc = 0, bAcc = 0;
        long aMs = 0, bMs = 0;
        for (ResearchSession s : allSessions) {
            if ("A_STANDARD".equals(s.method)) {
                aCount++; aAcc += s.accuracyPercent; aMs += s.avgResponseMs;
            } else {
                bCount++; bAcc += s.accuracyPercent; bMs += s.avgResponseMs;
            }
        }
        StringBuilder sb = new StringBuilder();
        sb.append("Toplam Oturum: ").append(allSessions.size()).append("\n");
        if (aCount > 0) {
            sb.append("Yöntem A (Standart, n=").append(aCount).append("): %")
                    .append(aAcc / aCount).append(" başarı · ")
                    .append(String.format("%.1f sn", (aMs / (double) aCount) / 1000.0)).append("\n");
        }
        if (bCount > 0) {
            sb.append("Yöntem B (Uyarlanabilir, n=").append(bCount).append("): %")
                    .append(bAcc / bCount).append(" başarı · ")
                    .append(String.format("%.1f sn", (bMs / (double) bCount) / 1000.0)).append("\n");
        }
        txtSummary.setText(sb.toString().trim());
    }

    private void exportCsv() {
        StringBuilder csv = new StringBuilder("\uFEFFkatilimci_kodu,yontem,gercek_sure_sn,toplam_deneme,dogru_sayisi,basari_yuzdesi,toplam_hata,ort_cevap_suresi_ms,harfler\n");
        for (ResearchSession s : allSessions) {
            csv.append('"').append(s.participantCode.replace("\"", "\"\"")).append("\",")
                    .append(s.method).append(',')
                    .append(s.actualDurationSec).append(',')
                    .append(s.totalTrials).append(',')
                    .append(s.correctTrials).append(',')
                    .append(s.accuracyPercent).append(',')
                    .append(s.totalErrors).append(',')
                    .append(s.avgResponseMs).append(',')
                    .append('"').append(s.lettersPracticed).append("\"\n");
        }
        try {
            File dir = new File(getCacheDir(), "exports");
            if (!dir.exists()) dir.mkdirs();
            File f = new File(dir, "braille-mind-tubitak-arastirma.csv");
            FileOutputStream fos = new FileOutputStream(f);
            fos.write(csv.toString().getBytes(StandardCharsets.UTF_8));
            fos.close();

            Uri uri = FileProvider.getUriForFile(this, getPackageName() + ".fileprovider", f);
            Intent share = new Intent(Intent.ACTION_SEND);
            share.setType("text/csv");
            share.putExtra(Intent.EXTRA_STREAM, uri);
            share.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            startActivity(Intent.createChooser(share, "CSV Araştırma Verilerini Paylaş"));
        } catch (IOException ignored) {
        }
    }

    @Override
    protected void onDestroy() {
        if (timer != null) timer.cancel();
        super.onDestroy();
    }
}
