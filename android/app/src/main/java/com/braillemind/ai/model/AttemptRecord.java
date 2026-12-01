package com.braillemind.ai.model;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.util.ArrayList;
import java.util.List;

public class AttemptRecord {
    public long timestamp;
    public String targetLetter;
    public List<Integer> expectedDots;
    public List<Integer> actualDots;
    public List<Integer> missingDots;
    public List<Integer> extraDots;
    public int attemptNumber;
    public boolean success;
    public long durationMs;
    public String source;

    public AttemptRecord() {
        expectedDots = new ArrayList<>();
        actualDots = new ArrayList<>();
        missingDots = new ArrayList<>();
        extraDots = new ArrayList<>();
    }

    public JSONObject toJson() throws JSONException {
        JSONObject obj = new JSONObject();
        obj.put("timestamp", timestamp);
        obj.put("targetLetter", targetLetter);
        obj.put("expectedDots", toJsonArray(expectedDots));
        obj.put("actualDots", toJsonArray(actualDots));
        obj.put("missingDots", toJsonArray(missingDots));
        obj.put("extraDots", toJsonArray(extraDots));
        obj.put("attemptNumber", attemptNumber);
        obj.put("success", success);
        obj.put("durationMs", durationMs);
        obj.put("source", source);
        return obj;
    }

    public static AttemptRecord fromJson(JSONObject obj) {
        AttemptRecord r = new AttemptRecord();
        r.timestamp = obj.optLong("timestamp", 0L);
        r.targetLetter = obj.optString("targetLetter", "A");
        r.expectedDots = fromJsonArray(obj.optJSONArray("expectedDots"));
        r.actualDots = fromJsonArray(obj.optJSONArray("actualDots"));
        r.missingDots = fromJsonArray(obj.optJSONArray("missingDots"));
        r.extraDots = fromJsonArray(obj.optJSONArray("extraDots"));
        r.attemptNumber = obj.optInt("attemptNumber", 1);
        r.success = obj.optBoolean("success", false);
        r.durationMs = obj.optLong("durationMs", 1000L);
        r.source = obj.optString("source", "practice");
        return r;
    }

    private static JSONArray toJsonArray(List<Integer> list) {
        JSONArray arr = new JSONArray();
        for (int v : list) arr.put(v);
        return arr;
    }

    private static List<Integer> fromJsonArray(JSONArray arr) {
        List<Integer> list = new ArrayList<>();
        if (arr == null) return list;
        for (int i = 0; i < arr.length(); i++) {
            list.add(arr.optInt(i));
        }
        return list;
    }
}
