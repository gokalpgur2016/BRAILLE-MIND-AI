package com.braillemind.ai;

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

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

public class LearnActivity extends BaseBrailleActivity {

    private TurkishTtsHelper tts;
    private List<TurkishBrailleDb.CurriculumStage> stages;
    private int stageIdx;
    private int itemIdx;
    private int wordCharIdx = 0;
    private int numberingTarget = 1;
    private int attemptNum = 1;
    private long startMs;

    private TextView txtStageTitle, txtStageDesc, txtTargetBig, txtFeedback, txtLearnProgress;
    private ProgressBar progressLearnCurriculum;
    private LinearLayout letterContainer, refBoxContainer;
    private BrailleCellView refCell, answerCell;
    private Button btnCheck, btnClear, btnHint, btnNextItem, btnPrevStage, btnNextStage, btnSequence;
    private boolean showHint = true;
    private List<String> adaptiveItems = new ArrayList<>();
    private int[] currentRefDots = new int[0];

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_learn);
        applyInitialAccessibilityScaling();
        setupBottomNav("learn");

        tts = new TurkishTtsHelper(this);
        stages = TurkishBrailleDb.getCurriculumStages();
        stageIdx = Math.max(0, Math.min(stages.size() - 1, storage.getCurrentStageIndex()));
        itemIdx = Math.max(0, storage.getCurrentItemIndex());

        txtStageTitle = findViewById(R.id.txtStageTitle);
        txtStageDesc = findViewById(R.id.txtStageDesc);
        txtTargetBig = findViewById(R.id.txtTargetBig);
        txtFeedback = findViewById(R.id.txtLearnFeedback);
        txtLearnProgress = findViewById(R.id.txtLearnProgress);
        progressLearnCurriculum = findViewById(R.id.progressLearnCurriculum);
        letterContainer = findViewById(R.id.letterContainer);
        refBoxContainer = findViewById(R.id.refBoxContainer);
        refCell = findViewById(R.id.refCell);
        answerCell = findViewById(R.id.answerCell);
        btnCheck = findViewById(R.id.btnLearnCheck);
        btnClear = findViewById(R.id.btnLearnClear);
        btnHint = findViewById(R.id.btnLearnToggleRef);
        btnNextItem = findViewById(R.id.btnLearnNextItem);
        btnPrevStage = findViewById(R.id.btnPrevStage);
        btnNextStage = findViewById(R.id.btnNextStage);
        btnSequence = findViewById(R.id.btnLearnSequence);

        answerCell.setInteractive(true);
        answerCell.setShowNumbers(true);
        refCell.setInteractive(false);
        refCell.setShowNumbers(true);

        findViewById(R.id.btnBackLearn).setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) { finish(); }
        });

        findViewById(R.id.btnLearnSpeak).setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) { speakCurrent(true); }
        });

        if (btnSequence != null) {
            btnSequence.setOnClickListener(new View.OnClickListener() {
                @Override
                public void onClick(View v) {
                    refCell.playDotSequence(currentRefDots, storage.isReducedMotion());
                }
            });
        }

        btnClear.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                answerCell.clearDots();
                txtFeedback.setVisibility(View.GONE);
            }
        });

        btnHint.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                showHint = !showHint;
                refBoxContainer.setVisibility(showHint ? View.VISIBLE : View.GONE);
            }
        });

        btnCheck.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) { checkCurrent(); }
        });

        btnNextItem.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) { advanceNextItem(); }
        });

        btnPrevStage.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                if (stageIdx > 0) {
                    stageIdx--;
                    itemIdx = 0;
                    wordCharIdx = 0;
                    renderStage(true);
                }
            }
        });

        btnNextStage.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                if (stageIdx < stages.size() - 1) {
                    storage.markStageCompleted(stages.get(stageIdx).id);
                    stageIdx++;
                    itemIdx = 0;
                    wordCharIdx = 0;
                    renderStage(true);
                }
            }
        });

        boolean autoVoice = getIntent().getBooleanExtra("autoVoice", false);
        renderStage(true);
        if (autoVoice) {
            speakCurrent(true);
        }
    }

    private List<String> getActiveItems(TurkishBrailleDb.CurriculumStage st) {
        if ("adaptive".equals(st.type)) {
            if (adaptiveItems.isEmpty()) {
                adaptiveItems = ErrorDnaEngine.selectAdaptiveLetters(storage.getAttempts(), 8, null);
            }
            return adaptiveItems;
        }
        List<String> list = new ArrayList<>();
        Collections.addAll(list, st.items);
        return list;
    }

    private void renderStage(boolean autoSpeak) {
        TurkishBrailleDb.CurriculumStage st = stages.get(stageIdx);
        storage.setStagePosition(stageIdx, itemIdx);
        refCell.cancelDotSequence();

        int pct = Math.round(((stageIdx + 1) * 100f) / stages.size());
        if (txtLearnProgress != null) {
            txtLearnProgress.setText("Aşama " + (stageIdx + 1) + " / " + stages.size() + " (%" + pct + ")");
        }
        if (progressLearnCurriculum != null) {
            progressLearnCurriculum.setProgress(pct);
        }

        txtStageTitle.setText(st.title);
        txtStageDesc.setText(st.description);
        txtFeedback.setVisibility(View.GONE);
        answerCell.clearDots();
        attemptNum = 1;
        startMs = System.currentTimeMillis();

        btnPrevStage.setEnabled(stageIdx > 0);
        btnNextStage.setEnabled(stageIdx < stages.size() - 1);

        if ("concept".equals(st.type)) {
            letterContainer.setVisibility(View.GONE);
            refBoxContainer.setVisibility(View.VISIBLE);
            currentRefDots = st.stageNumber == 1 ? new int[]{1, 2} : new int[]{1, 2, 3, 4, 5, 6};
            refCell.setActiveDots(currentRefDots);
            if (btnSequence != null) btnSequence.setVisibility(View.VISIBLE);
            btnCheck.setVisibility(View.GONE);
            btnClear.setVisibility(View.GONE);
            btnHint.setVisibility(View.GONE);
            answerCell.setVisibility(View.GONE);
            btnNextItem.setText("Aşamayı Tamamla ve İlerle");
        } else if ("numbering".equals(st.type)) {
            letterContainer.setVisibility(View.VISIBLE);
            refBoxContainer.setVisibility(View.GONE);
            currentRefDots = new int[]{numberingTarget};
            if (btnSequence != null) btnSequence.setVisibility(View.GONE);
            btnCheck.setVisibility(View.VISIBLE);
            btnClear.setVisibility(View.VISIBLE);
            btnHint.setVisibility(View.GONE);
            answerCell.setVisibility(View.VISIBLE);
            txtTargetBig.setText(numberingTarget + ". Nokta");
            btnNextItem.setText("İlk Harflere Geç");
        } else {
            List<String> items = getActiveItems(st);
            if (itemIdx >= items.size()) itemIdx = 0;
            String currentItem = items.get(itemIdx);
            String letterStr = "words".equals(st.type)
                    ? String.valueOf(currentItem.charAt(Math.min(wordCharIdx, currentItem.length() - 1)))
                    : currentItem;
            BrailleLetter bl = TurkishBrailleDb.getByLetter(letterStr);

            letterContainer.setVisibility(View.VISIBLE);
            answerCell.setVisibility(View.VISIBLE);
            btnCheck.setVisibility(View.VISIBLE);
            btnClear.setVisibility(View.VISIBLE);

            boolean isAssessment = "assessment".equals(st.type);
            showHint = !isAssessment;
            btnHint.setVisibility(isAssessment ? View.GONE : View.VISIBLE);
            refBoxContainer.setVisibility(showHint ? View.VISIBLE : View.GONE);
            if (btnSequence != null) btnSequence.setVisibility(showHint ? View.VISIBLE : View.GONE);
            if (bl != null) {
                currentRefDots = bl.dots;
                refCell.setActiveDots(bl.dots);
            } else {
                currentRefDots = new int[0];
            }
            if ("words".equals(st.type)) {
                txtTargetBig.setText(currentItem + " (" + letterStr + ")");
            } else {
                txtTargetBig.setText(letterStr);
            }
            btnNextItem.setText("Sonraki Ders");
        }

        if (autoSpeak && storage.isAutoReadEnabled()) {
            speakCurrent(false);
        }
    }

    private void speakCurrent(boolean force) {
        TurkishBrailleDb.CurriculumStage st = stages.get(stageIdx);
        if ("concept".equals(st.type)) {
            tts.speak(st.voiceScript, force);
        } else if ("numbering".equals(st.type)) {
            tts.speak("Şimdi " + TurkishBrailleDb.getDotPositionName(numberingTarget) + " kutusuna dokunun ve Kontrol Et deyin.", force);
        } else {
            List<String> items = getActiveItems(st);
            String currentItem = items.get(Math.min(itemIdx, items.size() - 1));
            String letterStr = "words".equals(st.type)
                    ? String.valueOf(currentItem.charAt(Math.min(wordCharIdx, currentItem.length() - 1)))
                    : currentItem;
            BrailleLetter bl = TurkishBrailleDb.getByLetter(letterStr);
            if (bl != null) {
                if ("assessment".equals(st.type)) {
                    tts.speak("Değerlendirme sorusu: " + bl.letter + " harfini altı kutuda oluşturun.", force);
                } else {
                    tts.speak("Şimdi " + bl.letter + " harfini öğreniyoruz. " + bl.spokenHint, force);
                }
            }
        }
    }

    private void checkCurrent() {
        TurkishBrailleDb.CurriculumStage st = stages.get(stageIdx);
        List<Integer> selected = answerCell.getActiveDots();

        if ("numbering".equals(st.type)) {
            boolean ok = selected.size() == 1 && selected.get(0) == numberingTarget;
            txtFeedback.setVisibility(View.VISIBLE);
            if (ok) {
                txtFeedback.setBackgroundResource(R.drawable.bg_feedback_success);
                txtFeedback.setTextColor(getResources().getColor(R.color.bm_success_text));
                txtFeedback.setText("Doğru! " + numberingTarget + ". nokta: " + TurkishBrailleDb.getDotPositionName(numberingTarget));
                tts.speak("Doğru! " + numberingTarget + ". noktayı buldun.", false);
                if (numberingTarget == 6) storage.markStageCompleted(st.id);
                numberingTarget = (numberingTarget % 6) + 1;
                txtTargetBig.setText(numberingTarget + ". Nokta");
                answerCell.clearDots();
            } else {
                txtFeedback.setBackgroundResource(R.drawable.bg_feedback_warn);
                txtFeedback.setTextColor(getResources().getColor(R.color.bm_warn_text));
                txtFeedback.setText("Hedef konum: " + TurkishBrailleDb.getDotPositionName(numberingTarget));
                answerCell.setErrorHighlights(Collections.singletonList(numberingTarget), selected);
                tts.speak("Aradığımız nokta " + numberingTarget + ". nokta.", false);
            }
            return;
        }

        List<String> items = getActiveItems(st);
        String currentItem = items.get(Math.min(itemIdx, items.size() - 1));
        String letterStr = "words".equals(st.type)
                ? String.valueOf(currentItem.charAt(Math.min(wordCharIdx, currentItem.length() - 1)))
                : currentItem;
        BrailleLetter bl = TurkishBrailleDb.getByLetter(letterStr);
        if (bl == null) return;

        ErrorDnaEngine.Feedback fb = ErrorDnaEngine.evaluate(bl.letter, selected);
        AttemptRecord rec = new AttemptRecord();
        rec.timestamp = System.currentTimeMillis();
        rec.targetLetter = bl.letter;
        for (int d : bl.dots) rec.expectedDots.add(d);
        rec.actualDots.addAll(selected);
        rec.missingDots.addAll(fb.missingDots);
        rec.extraDots.addAll(fb.extraDots);
        rec.attemptNumber = attemptNum++;
        rec.success = fb.exactMatch;
        rec.durationMs = Math.max(400L, System.currentTimeMillis() - startMs);
        rec.source = "assessment".equals(st.type) ? "assessment" : "lesson";
        storage.addAttempt(rec);

        txtFeedback.setVisibility(View.VISIBLE);
        if (fb.exactMatch) {
            txtFeedback.setBackgroundResource(R.drawable.bg_feedback_success);
            txtFeedback.setTextColor(getResources().getColor(R.color.bm_success_text));
            answerCell.setErrorHighlights(null, null);
        } else {
            txtFeedback.setBackgroundResource(R.drawable.bg_feedback_warn);
            txtFeedback.setTextColor(getResources().getColor(R.color.bm_warn_text));
            answerCell.setErrorHighlights(fb.missingDots, fb.extraDots);
        }
        txtFeedback.setText(fb.headline + "\n" + fb.spokenMessage);
        tts.speak(fb.spokenMessage, false);
    }

    private void advanceNextItem() {
        TurkishBrailleDb.CurriculumStage st = stages.get(stageIdx);
        if ("concept".equals(st.type) || "numbering".equals(st.type)) {
            storage.markStageCompleted(st.id);
            if (stageIdx < stages.size() - 1) {
                stageIdx++;
                itemIdx = 0;
                wordCharIdx = 0;
                renderStage(true);
            }
            return;
        }

        List<String> items = getActiveItems(st);
        String currentItem = items.get(Math.min(itemIdx, items.size() - 1));
        if ("words".equals(st.type) && wordCharIdx < currentItem.length() - 1) {
            wordCharIdx++;
            renderStage(true);
            return;
        }

        if (itemIdx < items.size() - 1) {
            itemIdx++;
            wordCharIdx = 0;
            renderStage(true);
        } else {
            storage.markStageCompleted(st.id);
            if (stageIdx < stages.size() - 1) {
                stageIdx++;
                itemIdx = 0;
                wordCharIdx = 0;
                renderStage(true);
            }
        }
    }

    @Override
    protected void onDestroy() {
        if (refCell != null) refCell.cancelDotSequence();
        if (tts != null) tts.shutdown();
        super.onDestroy();
    }
}
