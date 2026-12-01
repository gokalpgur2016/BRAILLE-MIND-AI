package com.braillemind.ai.engine;

import android.content.Context;
import android.content.SharedPreferences;

import com.braillemind.ai.model.AttemptRecord;
import com.braillemind.ai.model.ResearchSession;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

public class LocalStorage {
    private static final String PREF_NAME = "braille_mind_ai_prefs";
    private static final String KEY_ONBOARDING = "has_seen_onboarding";
    private static final String KEY_STAGE_IDX = "current_stage_idx";
    private static final String KEY_ITEM_IDX = "current_item_idx";
    private static final String KEY_COMPLETED_STAGES = "completed_stages";
    private static final String KEY_ATTEMPTS = "attempts_json";
    private static final String KEY_RESEARCH = "research_sessions_json";

    private static final String KEY_DARK_MODE = "setting_dark_mode";
    private static final String KEY_HIGH_CONTRAST = "setting_high_contrast";
    private static final String KEY_FONT_SCALE = "setting_font_scale"; // 0: normal, 1: large, 2: xlarge
    private static final String KEY_SPEECH_ENABLED = "setting_speech_enabled";
    private static final String KEY_SPEECH_RATE = "setting_speech_rate";
    private static final String KEY_AUTO_READ = "setting_auto_read";
    private static final String KEY_REDUCED_MOTION = "setting_reduced_motion";

    private final SharedPreferences prefs;

    public LocalStorage(Context context) {
        this.prefs = context.getApplicationContext()
                .getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE);
    }

    public boolean hasSeenOnboarding() {
        return prefs.getBoolean(KEY_ONBOARDING, false);
    }

    public void setHasSeenOnboarding(boolean value) {
        prefs.edit().putBoolean(KEY_ONBOARDING, value).apply();
    }

    public int getCurrentStageIndex() {
        return prefs.getInt(KEY_STAGE_IDX, 0);
    }

    public int getCurrentItemIndex() {
        return prefs.getInt(KEY_ITEM_IDX, 0);
    }

    public void setStagePosition(int stageIdx, int itemIdx) {
        prefs.edit()
                .putInt(KEY_STAGE_IDX, stageIdx)
                .putInt(KEY_ITEM_IDX, itemIdx)
                .apply();
    }

    public Set<String> getCompletedStages() {
        return new HashSet<>(prefs.getStringSet(KEY_COMPLETED_STAGES, new HashSet<>()));
    }

    public void markStageCompleted(String stageId) {
        Set<String> set = getCompletedStages();
        set.add(stageId);
        prefs.edit().putStringSet(KEY_COMPLETED_STAGES, set).apply();
    }

    public List<AttemptRecord> getAttempts() {
        List<AttemptRecord> list = new ArrayList<>();
        String raw = prefs.getString(KEY_ATTEMPTS, "[]");
        try {
            JSONArray arr = new JSONArray(raw);
            for (int i = 0; i < arr.length(); i++) {
                JSONObject obj = arr.optJSONObject(i);
                if (obj != null) list.add(AttemptRecord.fromJson(obj));
            }
        } catch (JSONException ignored) {
        }
        return list;
    }

    public void addAttempt(AttemptRecord record) {
        List<AttemptRecord> all = getAttempts();
        all.add(record);
        // Keep up to last 1000 records to protect memory on low-RAM devices
        int start = Math.max(0, all.size() - 1000);
        JSONArray arr = new JSONArray();
        for (int i = start; i < all.size(); i++) {
            try {
                arr.put(all.get(i).toJson());
            } catch (JSONException ignored) {
            }
        }
        prefs.edit().putString(KEY_ATTEMPTS, arr.toString()).apply();
    }

    public List<ResearchSession> getResearchSessions() {
        List<ResearchSession> list = new ArrayList<>();
        String raw = prefs.getString(KEY_RESEARCH, "[]");
        try {
            JSONArray arr = new JSONArray(raw);
            for (int i = 0; i < arr.length(); i++) {
                JSONObject obj = arr.optJSONObject(i);
                if (obj != null) list.add(ResearchSession.fromJson(obj));
            }
        } catch (JSONException ignored) {
        }
        return list;
    }

    public void saveResearchSessions(List<ResearchSession> sessions) {
        JSONArray arr = new JSONArray();
        for (ResearchSession s : sessions) {
            try {
                arr.put(s.toJson());
            } catch (JSONException ignored) {
            }
        }
        prefs.edit().putString(KEY_RESEARCH, arr.toString()).apply();
    }

    public void resetLearningProgress() {
        prefs.edit()
                .putInt(KEY_STAGE_IDX, 0)
                .putInt(KEY_ITEM_IDX, 0)
                .putStringSet(KEY_COMPLETED_STAGES, new HashSet<>())
                .putString(KEY_ATTEMPTS, "[]")
                .apply();
    }

    public boolean isDarkMode() {
        return prefs.getBoolean(KEY_DARK_MODE, true);
    }

    public void setDarkMode(boolean dark) {
        prefs.edit().putBoolean(KEY_DARK_MODE, dark).apply();
    }

    public boolean isHighContrast() {
        return prefs.getBoolean(KEY_HIGH_CONTRAST, false);
    }

    public void setHighContrast(boolean hc) {
        prefs.edit().putBoolean(KEY_HIGH_CONTRAST, hc).apply();
    }

    public int getFontScaleLevel() {
        return prefs.getInt(KEY_FONT_SCALE, 0);
    }

    public void setFontScaleLevel(int level) {
        prefs.edit().putInt(KEY_FONT_SCALE, Math.max(0, Math.min(2, level))).apply();
    }

    public float getFontMultiplier() {
        int lvl = getFontScaleLevel();
        if (lvl == 1) return 1.15f;
        if (lvl == 2) return 1.32f;
        return 1.0f;
    }

    public boolean isSpeechEnabled() {
        return prefs.getBoolean(KEY_SPEECH_ENABLED, true);
    }

    public void setSpeechEnabled(boolean enabled) {
        prefs.edit().putBoolean(KEY_SPEECH_ENABLED, enabled).apply();
    }

    public float getSpeechRate() {
        return prefs.getFloat(KEY_SPEECH_RATE, 0.95f);
    }

    public void setSpeechRate(float rate) {
        prefs.edit().putFloat(KEY_SPEECH_RATE, rate).apply();
    }

    public boolean isAutoReadEnabled() {
        return prefs.getBoolean(KEY_AUTO_READ, true);
    }

    public void setAutoReadEnabled(boolean auto) {
        prefs.edit().putBoolean(KEY_AUTO_READ, auto).apply();
    }

    public boolean isReducedMotion() {
        return prefs.getBoolean(KEY_REDUCED_MOTION, false);
    }

    public void setReducedMotion(boolean reduced) {
        prefs.edit().putBoolean(KEY_REDUCED_MOTION, reduced).apply();
    }
}
