package com.braillemind.ai;

import android.os.Bundle;
import android.view.View;
import android.widget.AdapterView;
import android.widget.ArrayAdapter;
import android.widget.Spinner;
import android.widget.TextView;

import com.braillemind.ai.data.TurkishBrailleDb;
import com.braillemind.ai.engine.ErrorDnaEngine;
import com.braillemind.ai.engine.TurkishTtsHelper;
import com.braillemind.ai.model.AttemptRecord;
import com.braillemind.ai.model.BrailleLetter;
import com.braillemind.ai.view.BrailleCellView;

import java.util.ArrayList;
import java.util.List;

public class PracticeActivity extends BaseBrailleActivity {

    private TurkishTtsHelper tts;
    private BrailleCellView practiceCell;
    private BrailleCellView hintCell;
    private TextView txtTarget, txtHintText, txtFeedback;
    private Spinner spinnerLetters;
    private String currentLetter = "B";
    private int attemptCount = 1;
    private long startMs = System.currentTimeMillis();
    private boolean suppressSpinner = false;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_practice);
        applyInitialAccessibilityScaling();
        setupBottomNav("practice");

        tts = new TurkishTtsHelper(this);
        String focus = getIntent().getStringExtra("focusLetter");
        if (focus != null && TurkishBrailleDb.getByLetter(focus) != null) {
            currentLetter = focus;
        }

        practiceCell = findViewById(R.id.practiceCell);
        hintCell = findViewById(R.id.practiceHintCell);
        txtTarget = findViewById(R.id.txtPracticeTarget);
        txtHintText = findViewById(R.id.txtPracticeHint);
        txtFeedback = findViewById(R.id.txtPracticeFeedback);
        spinnerLetters = findViewById(R.id.spinnerPracticeLetters);

        practiceCell.setInteractive(true);
        practiceCell.setShowNumbers(true);
        hintCell.setInteractive(false);
        hintCell.setShowNumbers(true);

        final List<String> letterNames = new ArrayList<>();
        for (BrailleLetter b : TurkishBrailleDb.getAlphabet()) letterNames.add(b.letter);
        ArrayAdapter<String> adapter = new ArrayAdapter<>(this, android.R.layout.simple_spinner_item, letterNames);
        adapter.setDropDownViewResource(android.R.layout.simple_spinner_dropdown_item);
        spinnerLetters.setAdapter(adapter);
        spinnerLetters.setOnItemSelectedListener(new AdapterView.OnItemSelectedListener() {
            @Override
            public void onItemSelected(AdapterView<?> parent, View view, int pos, long id) {
                if (suppressSpinner) {
                    suppressSpinner = false;
                    return;
                }
                selectLetter(letterNames.get(pos));
            }

            @Override
            public void onNothingSelected(AdapterView<?> parent) {}
        });

        findViewById(R.id.btnBackPractice).setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) { finish(); }
        });

        findViewById(R.id.btnPracticeCheck).setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) { checkAnswer(); }
        });

        findViewById(R.id.btnPracticeClear).setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                practiceCell.clearDots();
                txtFeedback.setVisibility(View.GONE);
            }
        });

        findViewById(R.id.btnPracticeSpeak).setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                BrailleLetter bl = TurkishBrailleDb.getByLetter(currentLetter);
                if (bl != null) {
                    tts.speak(bl.letter + " harfi için altı kutuya dokunun.", true);
                }
            }
        });

        findViewById(R.id.btnPracticeHint).setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                BrailleLetter bl = TurkishBrailleDb.getByLetter(currentLetter);
                if (bl != null) {
                    hintCell.setActiveDots(bl.dots);
                    hintCell.setVisibility(View.VISIBLE);
                    txtHintText.setText("İpucu: " + TurkishBrailleDb.formatDotsTurkish(bl.dots));
                    txtHintText.setVisibility(View.VISIBLE);
                    tts.speak("İpucu: " + bl.spokenHint, true);
                }
            }
        });

        findViewById(R.id.btnPracticeNext).setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                List<String> next = ErrorDnaEngine.selectAdaptiveLetters(storage.getAttempts(), 3, currentLetter);
                selectLetter(next.isEmpty() ? "A" : next.get(0));
            }
        });

        selectLetter(currentLetter);
    }

    private void selectLetter(String letter) {
        currentLetter = letter;
        txtTarget.setText(letter);
        practiceCell.clearDots();
        hintCell.setVisibility(View.GONE);
        txtHintText.setVisibility(View.GONE);
        txtFeedback.setVisibility(View.GONE);
        attemptCount = 1;
        startMs = System.currentTimeMillis();

        List<BrailleLetter> all = TurkishBrailleDb.getAlphabet();
        for (int i = 0; i < all.size(); i++) {
            if (all.get(i).letter.equals(letter) && spinnerLetters.getSelectedItemPosition() != i) {
                suppressSpinner = true;
                spinnerLetters.setSelection(i);
                break;
            }
        }
    }

    private void checkAnswer() {
        BrailleLetter bl = TurkishBrailleDb.getByLetter(currentLetter);
        if (bl == null) return;
        List<Integer> selected = practiceCell.getActiveDots();
        ErrorDnaEngine.Feedback fb = ErrorDnaEngine.evaluate(bl.letter, selected);

        AttemptRecord rec = new AttemptRecord();
        rec.timestamp = System.currentTimeMillis();
        rec.targetLetter = bl.letter;
        for (int d : bl.dots) rec.expectedDots.add(d);
        rec.actualDots.addAll(selected);
        rec.missingDots.addAll(fb.missingDots);
        rec.extraDots.addAll(fb.extraDots);
        rec.attemptNumber = attemptCount++;
        rec.success = fb.exactMatch;
        rec.durationMs = Math.max(300L, System.currentTimeMillis() - startMs);
        rec.source = "practice";
        storage.addAttempt(rec);

        txtFeedback.setVisibility(View.VISIBLE);
        if (fb.exactMatch) {
            txtFeedback.setBackgroundResource(R.drawable.bg_feedback_success);
            txtFeedback.setTextColor(getResources().getColor(R.color.bm_success_text));
            practiceCell.setErrorHighlights(null, null);
        } else {
            txtFeedback.setBackgroundResource(R.drawable.bg_feedback_warn);
            txtFeedback.setTextColor(getResources().getColor(R.color.bm_warn_text));
            practiceCell.setErrorHighlights(fb.missingDots, fb.extraDots);
        }
        txtFeedback.setText(fb.headline + "\n" + fb.spokenMessage);
        tts.speak(fb.spokenMessage, false);
    }

    @Override
    protected void onDestroy() {
        if (tts != null) tts.shutdown();
        super.onDestroy();
    }
}
