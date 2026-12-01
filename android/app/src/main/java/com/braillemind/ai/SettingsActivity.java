package com.braillemind.ai;

import android.content.DialogInterface;
import android.os.Bundle;
import android.view.View;
import android.widget.CheckBox;
import android.widget.CompoundButton;
import android.widget.RadioButton;
import android.widget.SeekBar;
import android.widget.TextView;

import androidx.appcompat.app.AlertDialog;
import androidx.appcompat.app.AppCompatDelegate;

import com.braillemind.ai.engine.TurkishTtsHelper;

public class SettingsActivity extends BaseBrailleActivity {

    private TurkishTtsHelper tts;
    private TextView txtTtsStatus, txtSpeechRateLabel, txtResetDone;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_settings);
        applyInitialAccessibilityScaling();
        setupBottomNav("settings");

        tts = new TurkishTtsHelper(this);

        txtTtsStatus = findViewById(R.id.txtSettingsTtsStatus);
        txtSpeechRateLabel = findViewById(R.id.txtSettingsRate);
        txtResetDone = findViewById(R.id.txtSettingsResetDone);

        tts.setStatusListener(new TurkishTtsHelper.StatusListener() {
            @Override
            public void onTtsStatusChanged(boolean ready, boolean turkishAvailable, String statusMessage) {
                runOnUiThread(new Runnable() {
                    @Override
                    public void run() {
                        txtTtsStatus.setText(statusMessage);
                    }
                });
            }
        });

        findViewById(R.id.btnBackSettings).setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) { finish(); }
        });

        CheckBox chkSpeech = findViewById(R.id.chkSpeechEnabled);
        chkSpeech.setChecked(storage.isSpeechEnabled());
        chkSpeech.setOnCheckedChangeListener(new CompoundButton.OnCheckedChangeListener() {
            @Override
            public void onCheckedChanged(CompoundButton b, boolean checked) {
                storage.setSpeechEnabled(checked);
            }
        });

        CheckBox chkAutoRead = findViewById(R.id.chkAutoRead);
        chkAutoRead.setChecked(storage.isAutoReadEnabled());
        chkAutoRead.setOnCheckedChangeListener(new CompoundButton.OnCheckedChangeListener() {
            @Override
            public void onCheckedChanged(CompoundButton b, boolean checked) {
                storage.setAutoReadEnabled(checked);
            }
        });

        CheckBox chkDark = findViewById(R.id.chkDarkTheme);
        chkDark.setChecked(storage.isDarkMode());
        chkDark.setOnCheckedChangeListener(new CompoundButton.OnCheckedChangeListener() {
            @Override
            public void onCheckedChanged(CompoundButton b, boolean checked) {
                storage.setDarkMode(checked);
                AppCompatDelegate.setDefaultNightMode(
                        checked ? AppCompatDelegate.MODE_NIGHT_YES : AppCompatDelegate.MODE_NIGHT_NO);
                recreate();
            }
        });

        CheckBox chkReducedMotion = findViewById(R.id.chkReducedMotion);
        if (chkReducedMotion != null) {
            chkReducedMotion.setChecked(storage.isReducedMotion());
            chkReducedMotion.setOnCheckedChangeListener(new CompoundButton.OnCheckedChangeListener() {
                @Override
                public void onCheckedChanged(CompoundButton b, boolean checked) {
                    storage.setReducedMotion(checked);
                }
            });
        }

        SeekBar seekRate = findViewById(R.id.seekSpeechRate);
        int initProg = Math.round((storage.getSpeechRate() - 0.6f) * 20f);
        seekRate.setProgress(Math.max(0, Math.min(16, initProg)));
        txtSpeechRateLabel.setText(String.format("Konuşma Hızı: %.2fx", storage.getSpeechRate()));
        seekRate.setOnSeekBarChangeListener(new SeekBar.OnSeekBarChangeListener() {
            @Override
            public void onProgressChanged(SeekBar sb, int progress, boolean fromUser) {
                float rate = 0.6f + (progress / 20f);
                storage.setSpeechRate(rate);
                txtSpeechRateLabel.setText(String.format("Konuşma Hızı: %.2fx", rate));
            }

            @Override public void onStartTrackingTouch(SeekBar sb) {}
            @Override public void onStopTrackingTouch(SeekBar sb) {}
        });

        RadioButton rNorm = findViewById(R.id.radioFontNormal);
        RadioButton rLarge = findViewById(R.id.radioFontLarge);
        RadioButton rXLarge = findViewById(R.id.radioFontXLarge);
        int lvl = storage.getFontScaleLevel();
        if (lvl == 1) rLarge.setChecked(true);
        else if (lvl == 2) rXLarge.setChecked(true);
        else rNorm.setChecked(true);

        rNorm.setOnClickListener(new View.OnClickListener() {
            @Override public void onClick(View v) { storage.setFontScaleLevel(0); recreate(); }
        });
        rLarge.setOnClickListener(new View.OnClickListener() {
            @Override public void onClick(View v) { storage.setFontScaleLevel(1); recreate(); }
        });
        rXLarge.setOnClickListener(new View.OnClickListener() {
            @Override public void onClick(View v) { storage.setFontScaleLevel(2); recreate(); }
        });

        findViewById(R.id.btnSettingsTestTts).setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                tts.speak("Braille Mind yapay zeka Türkçe sesli anlatım testi başarılı.", true);
            }
        });

        findViewById(R.id.btnSettingsReset).setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                new AlertDialog.Builder(SettingsActivity.this)
                        .setTitle("İlerlemeyi Sıfırla")
                        .setMessage("Tüm ders ilerlemeniz ve Hata DNA'sı kayıtlarınız silinecektir. Devam edilsin mi?")
                        .setNegativeButton("Vazgeç", null)
                        .setPositiveButton("Sıfırla", new DialogInterface.OnClickListener() {
                            @Override
                            public void onClick(DialogInterface dialog, int which) {
                                storage.resetLearningProgress();
                                txtResetDone.setVisibility(View.VISIBLE);
                            }
                        })
                        .show();
            }
        });
    }

    @Override
    protected void onDestroy() {
        if (tts != null) tts.shutdown();
        super.onDestroy();
    }
}
