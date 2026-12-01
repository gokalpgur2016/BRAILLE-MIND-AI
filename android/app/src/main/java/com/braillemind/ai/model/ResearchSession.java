package com.braillemind.ai.model;

import org.json.JSONException;
import org.json.JSONObject;

public class ResearchSession {
    public String id;
    public String participantCode;
    public String method; // A_STANDARD or B_ADAPTIVE
    public long startedAt;
    public long endedAt;
    public int durationLimitSec;
    public int actualDurationSec;
    public int totalTrials;
    public int correctTrials;
    public int totalErrors;
    public long avgResponseMs;
    public int accuracyPercent;
    public int retentionPercent = -1; // -1 means not tested yet
    public String lettersPracticed;

    public JSONObject toJson() throws JSONException {
        JSONObject obj = new JSONObject();
        obj.put("id", id);
        obj.put("participantCode", participantCode);
        obj.put("method", method);
        obj.put("startedAt", startedAt);
        obj.put("endedAt", endedAt);
        obj.put("durationLimitSec", durationLimitSec);
        obj.put("actualDurationSec", actualDurationSec);
        obj.put("totalTrials", totalTrials);
        obj.put("correctTrials", correctTrials);
        obj.put("totalErrors", totalErrors);
        obj.put("avgResponseMs", avgResponseMs);
        obj.put("accuracyPercent", accuracyPercent);
        obj.put("retentionPercent", retentionPercent);
        obj.put("lettersPracticed", lettersPracticed == null ? "" : lettersPracticed);
        return obj;
    }

    public static ResearchSession fromJson(JSONObject obj) {
        ResearchSession s = new ResearchSession();
        s.id = obj.optString("id", "");
        s.participantCode = obj.optString("participantCode", "KAT-001");
        s.method = obj.optString("method", "A_STANDARD");
        s.startedAt = obj.optLong("startedAt", 0L);
        s.endedAt = obj.optLong("endedAt", 0L);
        s.durationLimitSec = obj.optInt("durationLimitSec", 180);
        s.actualDurationSec = obj.optInt("actualDurationSec", 180);
        s.totalTrials = obj.optInt("totalTrials", 0);
        s.correctTrials = obj.optInt("correctTrials", 0);
        s.totalErrors = obj.optInt("totalErrors", 0);
        s.avgResponseMs = obj.optLong("avgResponseMs", 0L);
        s.accuracyPercent = obj.optInt("accuracyPercent", 0);
        s.retentionPercent = obj.optInt("retentionPercent", -1);
        s.lettersPracticed = obj.optString("lettersPracticed", "");
        return s;
    }
}
