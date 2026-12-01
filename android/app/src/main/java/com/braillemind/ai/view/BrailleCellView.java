package com.braillemind.ai.view;

import android.content.Context;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Paint;
import android.graphics.RectF;
import android.os.Handler;
import android.os.Looper;
import android.util.AttributeSet;
import android.view.MotionEvent;
import android.view.View;

import com.braillemind.ai.data.TurkishBrailleDb;

import java.util.ArrayList;
import java.util.Collections;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

/**
 * Altı kutulu yerel Braille hücre görünümü (aktif: dolu kare, pasif: içi boş kare).
 * Sıralı nokta vurgusu ve Android TalkBack erişilebilirlik desteği içerir.
 */
public class BrailleCellView extends View {

    public interface OnDotsChangedListener {
        void onDotsChanged(List<Integer> activeDots);
    }

    private final Set<Integer> activeDots = new HashSet<>();
    private final Set<Integer> missingDots = new HashSet<>();
    private final Set<Integer> extraDots = new HashSet<>();
    private int highlightedDot = 0; // 1..6 during sequential showcase
    private boolean interactive = false;
    private boolean showNumbers = true;
    private OnDotsChangedListener listener;

    private final Handler seqHandler = new Handler(Looper.getMainLooper());
    private final List<Runnable> pendingCallbacks = new ArrayList<>();

    private final Paint cardPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final Paint cardBorderPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final Paint filledPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final Paint filledHighlightPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final Paint hollowFillPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final Paint hollowStrokePaint = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final Paint highlightRingPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final Paint missingStrokePaint = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final Paint extraStrokePaint = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final Paint numLightPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final Paint numDarkPaint = new Paint(Paint.ANTI_ALIAS_FLAG);

    private final RectF[] cellRects = new RectF[6]; // index 0..5 -> dot 1..6
    private final RectF cardRect = new RectF();

    public BrailleCellView(Context context) {
        super(context);
        init();
    }

    public BrailleCellView(Context context, AttributeSet attrs) {
        super(context, attrs);
        init();
    }

    public BrailleCellView(Context context, AttributeSet attrs, int defStyleAttr) {
        super(context, attrs, defStyleAttr);
        init();
    }

    private void init() {
        cardPaint.setColor(Color.parseColor("#0F172A"));
        cardPaint.setStyle(Paint.Style.FILL);

        cardBorderPaint.setColor(Color.parseColor("#263854"));
        cardBorderPaint.setStyle(Paint.Style.STROKE);
        cardBorderPaint.setStrokeWidth(4f);

        filledPaint.setColor(Color.parseColor("#22D3EE"));
        filledPaint.setStyle(Paint.Style.FILL);

        filledHighlightPaint.setColor(Color.parseColor("#F59E0B"));
        filledHighlightPaint.setStyle(Paint.Style.FILL);

        hollowFillPaint.setColor(Color.parseColor("#0B1220"));
        hollowFillPaint.setStyle(Paint.Style.FILL);

        hollowStrokePaint.setColor(Color.parseColor("#475569"));
        hollowStrokePaint.setStyle(Paint.Style.STROKE);
        hollowStrokePaint.setStrokeWidth(4.5f);

        highlightRingPaint.setColor(Color.parseColor("#F59E0B"));
        highlightRingPaint.setStyle(Paint.Style.STROKE);
        highlightRingPaint.setStrokeWidth(7f);

        missingStrokePaint.setColor(Color.parseColor("#F59E0B"));
        missingStrokePaint.setStyle(Paint.Style.STROKE);
        missingStrokePaint.setStrokeWidth(7f);

        extraStrokePaint.setColor(Color.parseColor("#EF4444"));
        extraStrokePaint.setStyle(Paint.Style.STROKE);
        extraStrokePaint.setStrokeWidth(7f);

        numLightPaint.setColor(Color.parseColor("#0B1220"));
        numLightPaint.setTextAlign(Paint.Align.CENTER);
        numLightPaint.setFakeBoldText(true);

        numDarkPaint.setColor(Color.parseColor("#94A3B8"));
        numDarkPaint.setTextAlign(Paint.Align.CENTER);
        numDarkPaint.setFakeBoldText(true);

        for (int i = 0; i < 6; i++) cellRects[i] = new RectF();
        setFocusable(true);
        updateAccessibilityLabel();
    }

    public void setInteractive(boolean interactive) {
        this.interactive = interactive;
        invalidate();
    }

    public void setShowNumbers(boolean showNumbers) {
        this.showNumbers = showNumbers;
        invalidate();
    }

    public void setOnDotsChangedListener(OnDotsChangedListener listener) {
        this.listener = listener;
    }

    public void setActiveDots(int[] dots) {
        activeDots.clear();
        if (dots != null) {
            for (int d : dots) {
                if (d >= 1 && d <= 6) activeDots.add(d);
            }
        }
        updateAccessibilityLabel();
        invalidate();
    }

    public void setActiveDots(List<Integer> dots) {
        activeDots.clear();
        if (dots != null) {
            for (int d : dots) {
                if (d >= 1 && d <= 6) activeDots.add(d);
            }
        }
        updateAccessibilityLabel();
        invalidate();
    }

    public void setErrorHighlights(List<Integer> missing, List<Integer> extra) {
        missingDots.clear();
        extraDots.clear();
        if (missing != null) missingDots.addAll(missing);
        if (extra != null) extraDots.addAll(extra);
        invalidate();
    }

    public void setHighlightedDot(int dot) {
        this.highlightedDot = dot;
        invalidate();
    }

    public void cancelDotSequence() {
        for (Runnable r : pendingCallbacks) {
            seqHandler.removeCallbacks(r);
        }
        pendingCallbacks.clear();
        highlightedDot = 0;
        invalidate();
    }

    /**
     * Aktif noktaları sırayla vurgular; reducedMotion açık ise tümünü anında gösterir.
     */
    public void playDotSequence(int[] dots, boolean reducedMotion) {
        cancelDotSequence();
        if (dots == null || dots.length == 0) return;

        if (reducedMotion) {
            setActiveDots(dots);
            announceForAccessibility("Aktif noktalar gösterildi");
            return;
        }

        List<Integer> sorted = new ArrayList<>();
        for (int d : dots) {
            if (d >= 1 && d <= 6) sorted.add(d);
        }
        Collections.sort(sorted);

        long stepMs = 520L;
        for (int i = 0; i < sorted.size(); i++) {
            final int dot = sorted.get(i);
            Runnable r = new Runnable() {
                @Override
                public void run() {
                    setHighlightedDot(dot);
                    announceForAccessibility(dot + ". nokta vurgulanıyor");
                }
            };
            pendingCallbacks.add(r);
            seqHandler.postDelayed(r, i * stepMs);
        }
        Runnable clear = new Runnable() {
            @Override
            public void run() {
                setHighlightedDot(0);
            }
        };
        pendingCallbacks.add(clear);
        seqHandler.postDelayed(clear, sorted.size() * stepMs + 350L);
    }

    public List<Integer> getActiveDots() {
        List<Integer> list = new ArrayList<>(activeDots);
        Collections.sort(list);
        return list;
    }

    public void clearDots() {
        activeDots.clear();
        missingDots.clear();
        extraDots.clear();
        highlightedDot = 0;
        updateAccessibilityLabel();
        invalidate();
    }

    private void updateAccessibilityLabel() {
        setContentDescription("Altı noktalı Braille hücresi. Aktif noktalar: " +
                TurkishBrailleDb.formatDotsTurkish(getActiveDots()));
    }

    @Override
    protected void onDetachedFromWindow() {
        cancelDotSequence();
        super.onDetachedFromWindow();
    }

    @Override
    protected void onMeasure(int widthMeasureSpec, int heightMeasureSpec) {
        int desiredW = (int) (220 * getResources().getDisplayMetrics().density);
        int desiredH = (int) (310 * getResources().getDisplayMetrics().density);
        int w = resolveSize(desiredW, widthMeasureSpec);
        int h = resolveSize(desiredH, heightMeasureSpec);
        setMeasuredDimension(w, h);
    }

    @Override
    protected void onDraw(Canvas canvas) {
        super.onDraw(canvas);
        float w = getWidth();
        float h = getHeight();

        float pad = Math.min(w, h) * 0.08f;
        cardRect.set(4f, 4f, w - 4f, h - 4f);
        float cardRad = Math.min(w, h) * 0.10f;
        canvas.drawRoundRect(cardRect, cardRad, cardRad, cardPaint);
        canvas.drawRoundRect(cardRect, cardRad, cardRad, cardBorderPaint);

        float usableW = w - pad * 2f;
        float usableH = h - pad * 2f;
        float gapX = usableW * 0.13f;
        float gapY = usableH * 0.09f;
        float boxSize = Math.min((usableW - gapX) / 2f, (usableH - gapY * 2f) / 3f);

        float gridW = boxSize * 2f + gapX;
        float gridH = boxSize * 3f + gapY * 2f;
        float startX = (w - gridW) / 2f;
        float startY = (h - gridH) / 2f;
        float boxRad = boxSize * 0.22f;

        numLightPaint.setTextSize(boxSize * 0.36f);
        numDarkPaint.setTextSize(boxSize * 0.36f);

        for (int dot = 1; dot <= 6; dot++) {
            int col = dot <= 3 ? 0 : 1;
            int row = (dot - 1) % 3;
            float left = startX + col * (boxSize + gapX);
            float top = startY + row * (boxSize + gapY);
            RectF r = cellRects[dot - 1];
            r.set(left, top, left + boxSize, top + boxSize);

            boolean isActive = activeDots.contains(dot);
            boolean isSeqHighlight = (highlightedDot == dot);

            if (isSeqHighlight) {
                canvas.drawRoundRect(r, boxRad, boxRad, filledHighlightPaint);
                canvas.drawRoundRect(r, boxRad, boxRad, highlightRingPaint);
            } else if (isActive) {
                canvas.drawRoundRect(r, boxRad, boxRad, filledPaint);
            } else {
                canvas.drawRoundRect(r, boxRad, boxRad, hollowFillPaint);
                canvas.drawRoundRect(r, boxRad, boxRad, hollowStrokePaint);
            }

            if (missingDots.contains(dot)) {
                canvas.drawRoundRect(r, boxRad, boxRad, missingStrokePaint);
            } else if (extraDots.contains(dot)) {
                canvas.drawRoundRect(r, boxRad, boxRad, extraStrokePaint);
            }

            if (showNumbers) {
                Paint tp = (isActive || isSeqHighlight) ? numLightPaint : numDarkPaint;
                float textY = r.centerY() - (tp.descent() + tp.ascent()) / 2f;
                canvas.drawText(String.valueOf(dot), r.centerX(), textY, tp);
            }
        }
    }

    @Override
    public boolean onTouchEvent(MotionEvent event) {
        if (!interactive) return super.onTouchEvent(event);
        if (event.getAction() == MotionEvent.ACTION_UP) {
            float x = event.getX();
            float y = event.getY();
            for (int dot = 1; dot <= 6; dot++) {
                if (cellRects[dot - 1].contains(x, y)) {
                    if (activeDots.contains(dot)) {
                        activeDots.remove(dot);
                    } else {
                        activeDots.add(dot);
                    }
                    missingDots.clear();
                    extraDots.clear();
                    updateAccessibilityLabel();
                    announceForAccessibility(dot + ". nokta " + (activeDots.contains(dot) ? "dolduruldu" : "boşaltıldı"));
                    invalidate();
                    if (listener != null) {
                        listener.onDotsChanged(getActiveDots());
                    }
                    performClick();
                    return true;
                }
            }
        }
        return event.getAction() == MotionEvent.ACTION_DOWN || super.onTouchEvent(event);
    }

    @Override
    public boolean performClick() {
        return super.performClick();
    }
}
