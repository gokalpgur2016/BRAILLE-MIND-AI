package com.braillemind.ai.engine;

import android.content.Context;
import android.speech.tts.TextToSpeech;

import java.util.Locale;

public class TurkishTtsHelper implements TextToSpeech.OnInitListener {

    public interface StatusListener {
        void onTtsStatusChanged(boolean ready, boolean turkishAvailable, String statusMessage);
    }

    private final LocalStorage storage;
    private TextToSpeech tts;
    private boolean ready = false;
    private boolean turkishAvailable = false;
    private String statusMessage = "Türkçe ses motoru hazırlanıyor...";
    private StatusListener listener;
    private String pendingSpeech = null;

    public TurkishTtsHelper(Context context) {
        this.storage = new LocalStorage(context);
        this.tts = new TextToSpeech(context.getApplicationContext(), this);
    }

    public void setStatusListener(StatusListener listener) {
        this.listener = listener;
        if (listener != null) {
            listener.onTtsStatusChanged(ready, turkishAvailable, statusMessage);
        }
    }

    @Override
    public void onInit(int status) {
        if (status != TextToSpeech.SUCCESS) {
            ready = false;
            turkishAvailable = false;
            statusMessage = "Cihazda metin okuma (TTS) servisi başlatılamadı.";
            notifyListener();
            return;
        }

        Locale tr = new Locale("tr", "TR");
        int res = tts.setLanguage(tr);
        ready = true;

        if (res == TextToSpeech.LANG_MISSING_DATA || res == TextToSpeech.LANG_NOT_SUPPORTED) {
            turkishAvailable = false;
            statusMessage = "Cihazınızda Türkçe ses motoru bulunamadı. Android Ayarlar > Erişilebilirlik > Metin Okuma bölümünden Türkçe dil paketini yükleyebilirsiniz.";
        } else {
            turkishAvailable = true;
            statusMessage = "Türkçe sesli anlatım hazır (tr-TR).";
        }

        tts.setSpeechRate(storage.getSpeechRate());
        notifyListener();

        if (pendingSpeech != null) {
            String text = pendingSpeech;
            pendingSpeech = null;
            speak(text, false);
        }
    }

    private void notifyListener() {
        if (listener != null) {
            listener.onTtsStatusChanged(ready, turkishAvailable, statusMessage);
        }
    }

    public boolean isTurkishAvailable() {
        return turkishAvailable;
    }

    public String getStatusMessage() {
        return statusMessage;
    }

    public void speak(String text, boolean force) {
        if (text == null || text.trim().isEmpty()) return;
        if (!force && !storage.isSpeechEnabled()) return;

        if (!ready) {
            pendingSpeech = text;
            return;
        }
        try {
            tts.setSpeechRate(storage.getSpeechRate());
            tts.speak(text, TextToSpeech.QUEUE_FLUSH, null, "bm_utterance_" + System.currentTimeMillis());
        } catch (Exception ignored) {
        }
    }

    public void stop() {
        try {
            if (tts != null) tts.stop();
        } catch (Exception ignored) {
        }
    }

    public void shutdown() {
        try {
            if (tts != null) {
                tts.stop();
                tts.shutdown();
            }
        } catch (Exception ignored) {
        }
    }
}
