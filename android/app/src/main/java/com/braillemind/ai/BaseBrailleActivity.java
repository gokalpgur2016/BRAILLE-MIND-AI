package com.braillemind.ai;

import android.content.Intent;
import android.graphics.PorterDuff;
import android.os.Bundle;
import android.util.TypedValue;
import android.view.View;
import android.view.ViewGroup;
import android.widget.Button;
import android.widget.ImageView;
import android.widget.TextView;

import androidx.annotation.Nullable;
import androidx.appcompat.app.AppCompatActivity;
import androidx.appcompat.app.AppCompatDelegate;
import androidx.core.content.ContextCompat;

import com.braillemind.ai.engine.LocalStorage;

public abstract class BaseBrailleActivity extends AppCompatActivity {

    protected LocalStorage storage;
    private float appliedMultiplier = 1.0f;

    @Override
    protected void onCreate(@Nullable Bundle savedInstanceState) {
        storage = new LocalStorage(this);
        AppCompatDelegate.setDefaultNightMode(
                storage.isDarkMode() ? AppCompatDelegate.MODE_NIGHT_YES : AppCompatDelegate.MODE_NIGHT_NO
        );
        super.onCreate(savedInstanceState);
    }

    @Override
    protected void onResume() {
        super.onResume();
        float target = storage.getFontMultiplier();
        if (Math.abs(target - appliedMultiplier) > 0.01f) {
            View root = findViewById(android.R.id.content);
            if (root instanceof ViewGroup) {
                float factor = target / appliedMultiplier;
                scaleTextSizes((ViewGroup) root, factor);
                appliedMultiplier = target;
            }
        }
    }

    protected void applyInitialAccessibilityScaling() {
        appliedMultiplier = storage.getFontMultiplier();
        if (Math.abs(appliedMultiplier - 1.0f) > 0.01f) {
            View root = findViewById(android.R.id.content);
            if (root instanceof ViewGroup) {
                scaleTextSizes((ViewGroup) root, appliedMultiplier);
            }
        }
    }

    protected void startActivityRespectingMotion(Intent intent) {
        startActivity(intent);
        if (storage != null && storage.isReducedMotion()) {
            overridePendingTransition(0, 0);
        }
    }

    protected void setupBottomNav(final String activeTab) {
        View navBar = findViewById(R.id.bottomNavBar);
        if (navBar == null) return;

        final int activeColor = ContextCompat.getColor(this, R.color.bm_teal);
        final int inactiveColor = ContextCompat.getColor(this, R.color.bm_nav_inactive);

        styleNavTab(R.id.navIconHome, R.id.navLabelHome, "home".equals(activeTab), activeColor, inactiveColor);
        styleNavTab(R.id.navIconLearn, R.id.navLabelLearn, "learn".equals(activeTab), activeColor, inactiveColor);
        styleNavTab(R.id.navIconPractice, R.id.navLabelPractice, "practice".equals(activeTab), activeColor, inactiveColor);
        styleNavTab(R.id.navIconAnalytics, R.id.navLabelAnalytics, "analytics".equals(activeTab), activeColor, inactiveColor);
        styleNavTab(R.id.navIconSettings, R.id.navLabelSettings, "settings".equals(activeTab), activeColor, inactiveColor);

        bindNavClick(R.id.navTabHome, "home", activeTab, MainActivity.class);
        bindNavClick(R.id.navTabLearn, "learn", activeTab, LearnActivity.class);
        bindNavClick(R.id.navTabPractice, "practice", activeTab, PracticeActivity.class);
        bindNavClick(R.id.navTabAnalytics, "analytics", activeTab, TeacherAnalyticsActivity.class);
        bindNavClick(R.id.navTabSettings, "settings", activeTab, SettingsActivity.class);
    }

    private void styleNavTab(int iconId, int labelId, boolean active, int activeColor, int inactiveColor) {
        int color = active ? activeColor : inactiveColor;
        ImageView icon = findViewById(iconId);
        TextView label = findViewById(labelId);
        if (icon != null) {
            icon.setColorFilter(color, PorterDuff.Mode.SRC_IN);
        }
        if (label != null) {
            label.setTextColor(color);
        }
    }

    private void bindNavClick(int tabViewId, final String tabKey, final String activeTab, final Class<?> targetActivity) {
        View v = findViewById(tabViewId);
        if (v == null) return;
        v.setSelected(tabKey.equals(activeTab));
        v.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View view) {
                if (tabKey.equals(activeTab)) return;
                Intent intent = new Intent(BaseBrailleActivity.this, targetActivity);
                if (targetActivity == MainActivity.class) {
                    intent.addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
                }
                startActivityRespectingMotion(intent);
                if (!(BaseBrailleActivity.this instanceof MainActivity)) {
                    finish();
                    if (storage != null && storage.isReducedMotion()) {
                        overridePendingTransition(0, 0);
                    }
                }
            }
        });
    }

    private void scaleTextSizes(ViewGroup group, float factor) {
        for (int i = 0; i < group.getChildCount(); i++) {
            View child = group.getChildAt(i);
            if (child instanceof TextView) {
                TextView tv = (TextView) child;
                tv.setTextSize(TypedValue.COMPLEX_UNIT_PX, tv.getTextSize() * factor);
            } else if (child instanceof Button) {
                Button btn = (Button) child;
                btn.setTextSize(TypedValue.COMPLEX_UNIT_PX, btn.getTextSize() * factor);
            }
            if (child instanceof ViewGroup) {
                scaleTextSizes((ViewGroup) child, factor);
            }
        }
    }
}
