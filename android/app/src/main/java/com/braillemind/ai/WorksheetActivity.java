package com.braillemind.ai;

import android.content.Context;
import android.content.Intent;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Paint;
import android.graphics.pdf.PdfDocument;
import android.net.Uri;
import android.os.Bundle;
import android.os.CancellationSignal;
import android.os.ParcelFileDescriptor;
import android.print.PageRange;
import android.print.PrintAttributes;
import android.print.PrintDocumentAdapter;
import android.print.PrintDocumentInfo;
import android.print.PrintManager;
import android.view.View;
import android.widget.EditText;
import android.widget.RadioButton;
import android.widget.TextView;

import androidx.core.content.FileProvider;

import com.braillemind.ai.data.TurkishBrailleDb;
import com.braillemind.ai.model.BrailleLetter;

import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;

public class WorksheetActivity extends BaseBrailleActivity {

    private RadioButton radioBlank, radioCal;
    private EditText editStudentCode;
    private TextView txtWorksheetStatus;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_worksheet);
        applyInitialAccessibilityScaling();
        setupBottomNav("home");

        radioBlank = findViewById(R.id.radioWorksheetBlank);
        radioCal = findViewById(R.id.radioWorksheetCal);
        editStudentCode = findViewById(R.id.editWorksheetCode);
        txtWorksheetStatus = findViewById(R.id.txtWorksheetStatus);

        findViewById(R.id.btnBackWorksheet).setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) { finish(); }
        });

        findViewById(R.id.btnWorksheetExportPdf).setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) { exportPdfAndShare(); }
        });

        findViewById(R.id.btnWorksheetPrint).setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) { printWorksheet(); }
        });
    }

    private void drawA4Worksheet(Canvas canvas, boolean calibrationMode, String code) {
        // 595 x 842 pt A4 portrait
        int pageW = 595;
        int pageH = 842;
        int margin = 36;

        Paint bg = new Paint();
        bg.setColor(Color.WHITE);
        canvas.drawRect(0, 0, pageW, pageH, bg);

        Paint blackFill = new Paint(Paint.ANTI_ALIAS_FLAG);
        blackFill.setColor(Color.BLACK);
        blackFill.setStyle(Paint.Style.FILL);

        Paint blackStroke = new Paint(Paint.ANTI_ALIAS_FLAG);
        blackStroke.setColor(Color.BLACK);
        blackStroke.setStyle(Paint.Style.STROKE);
        blackStroke.setStrokeWidth(1.5f);

        Paint titlePaint = new Paint(Paint.ANTI_ALIAS_FLAG);
        titlePaint.setColor(Color.BLACK);
        titlePaint.setTextSize(15f);
        titlePaint.setFakeBoldText(true);

        Paint smallPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
        smallPaint.setColor(Color.BLACK);
        smallPaint.setTextSize(10f);

        // 4 corner alignment L-marks
        int fLen = 16;
        int fThick = 4;
        canvas.drawRect(margin - 10, margin - 10, margin - 10 + fLen, margin - 10 + fThick, blackFill);
        canvas.drawRect(margin - 10, margin - 10, margin - 10 + fThick, margin - 10 + fLen, blackFill);
        canvas.drawRect(pageW - margin + 10 - fLen, margin - 10, pageW - margin + 10, margin - 10 + fThick, blackFill);
        canvas.drawRect(pageW - margin + 10 - fThick, margin - 10, pageW - margin + 10, margin - 10 + fLen, blackFill);
        canvas.drawRect(margin - 10, pageH - margin + 10 - fThick, margin - 10 + fLen, pageH - margin + 10, blackFill);
        canvas.drawRect(margin - 10, pageH - margin + 10 - fLen, margin - 10 + fThick, pageH - margin + 10, blackFill);
        canvas.drawRect(pageW - margin + 10 - fLen, pageH - margin + 10 - fThick, pageW - margin + 10, pageH - margin + 10, blackFill);
        canvas.drawRect(pageW - margin + 10 - fThick, pageH - margin + 10 - fLen, pageW - margin + 10, pageH - margin + 10, blackFill);

        canvas.drawText("BRAILLE MIND AI — CALISMA KAGIDI (A4)", margin + 12, margin + 8, titlePaint);
        String meta = calibrationMode
                ? "Sablon: Ornek Harf Calisma Karti (A-H)"
                : ("Sablon: Bos Sinav / Alisma (8 Kart)  |  Kod: " + code + "  |  Tarih: ___/___/20__");
        canvas.drawText(meta, margin + 12, margin + 24, smallPaint);
        canvas.drawLine(margin, margin + 32, pageW - margin, margin + 32, blackStroke);

        int cols = 2;
        int rows = 4;
        float gapX = 24f;
        float gapY = 18f;
        float startY = margin + 46f;
        float usableW = pageW - margin * 2f;
        float usableH = pageH - startY - margin - 22f;
        float cardW = (usableW - gapX) / cols;
        float cardH = (usableH - gapY * (rows - 1)) / rows;
        String[] calLetters = {"A", "B", "C", "D", "E", "F", "G", "H"};

        for (int idx = 0; idx < 8; idx++) {
            int c = idx % cols;
            int r = idx / cols;
            float cx = margin + c * (cardW + gapX);
            float cy = startY + r * (cardH + gapY);

            canvas.drawRect(cx, cy, cx + cardW, cy + cardH, blackStroke);
            canvas.drawText("Kart " + (idx + 1), cx + 10, cy + 18, titlePaint);
            canvas.drawText(calibrationMode ? ("Harf: " + calLetters[idx]) : "Harf: ______",
                    cx + cardW - 78, cy + 18, smallPaint);

            float sq = 26f;
            float sqGapX = 10f;
            float sqGapY = 7f;
            float gridW = sq * 2f + sqGapX;
            float gx = cx + (cardW - gridW) / 2f;
            float gy = cy + 35f;

            BrailleLetter bl = calibrationMode ? TurkishBrailleDb.getByLetter(calLetters[idx]) : null;
            for (int col = 0; col < 2; col++) {
                for (int row = 0; row < 3; row++) {
                    int dot = col == 0 ? (row + 1) : (row + 4);
                    float sx = gx + col * (sq + sqGapX);
                    float sy = gy + row * (sq + sqGapY);
                    canvas.drawRect(sx, sy, sx + sq, sy + sq, blackStroke);
                    if (bl != null && bl.hasDot(dot)) {
                        canvas.drawRect(sx + 3.5f, sy + 3.5f, sx + sq - 3.5f, sy + sq - 3.5f, blackFill);
                    }
                }
            }
        }

        smallPaint.setTextSize(8.5f);
        canvas.drawText("Not: Kagit uzerindeki kareler dokunsal Braille degildir; sesli egitim ve kabartma materyallerle birlikte kullanilmalidir.",
                margin, pageH - 16, smallPaint);
    }

    private void exportPdfAndShare() {
        boolean calMode = radioCal.isChecked();
        String code = editStudentCode.getText().toString().trim();
        if (code.isEmpty()) code = "K-001";

        PdfDocument pdf = new PdfDocument();
        PdfDocument.PageInfo info = new PdfDocument.PageInfo.Builder(595, 842, 1).create();
        PdfDocument.Page page = pdf.startPage(info);
        drawA4Worksheet(page.getCanvas(), calMode, code);
        pdf.finishPage(page);

        try {
            File dir = new File(getCacheDir(), "exports");
            if (!dir.exists()) dir.mkdirs();
            File outFile = new File(dir, calMode ? "braille-ornek-kart-a4.pdf" : "braille-calisma-kagidi-a4.pdf");
            FileOutputStream fos = new FileOutputStream(outFile);
            pdf.writeTo(fos);
            fos.close();
            pdf.close();

            Uri uri = FileProvider.getUriForFile(this, getPackageName() + ".fileprovider", outFile);
            Intent share = new Intent(Intent.ACTION_SEND);
            share.setType("application/pdf");
            share.putExtra(Intent.EXTRA_STREAM, uri);
            share.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            startActivity(Intent.createChooser(share, "A4 PDF Çalışma Kâğıdını Kaydet / Paylaş"));
            txtWorksheetStatus.setText("PDF oluşturuldu: " + outFile.getName());
        } catch (IOException e) {
            pdf.close();
            txtWorksheetStatus.setText("PDF kaydedilirken hata oluştu.");
        }
    }

    private void printWorksheet() {
        final boolean calMode = radioCal.isChecked();
        final String code = editStudentCode.getText().toString().trim().isEmpty()
                ? "K-001"
                : editStudentCode.getText().toString().trim();

        PrintManager pm = (PrintManager) getSystemService(Context.PRINT_SERVICE);
        if (pm == null) {
            txtWorksheetStatus.setText("Yazdırma servisi kullanılamıyor.");
            return;
        }
        pm.print("BrailleMind_Calisma_Kagidi", new PrintDocumentAdapter() {
            @Override
            public void onLayout(PrintAttributes oldAttrs, PrintAttributes newAttrs,
                                 CancellationSignal cancel, LayoutResultCallback callback, Bundle extras) {
                if (cancel.isCanceled()) {
                    callback.onLayoutCancelled();
                    return;
                }
                PrintDocumentInfo info = new PrintDocumentInfo.Builder("braille_mind_a4.pdf")
                        .setContentType(PrintDocumentInfo.CONTENT_TYPE_DOCUMENT)
                        .setPageCount(1)
                        .build();
                callback.onLayoutFinished(info, true);
            }

            @Override
            public void onWrite(PageRange[] pages, ParcelFileDescriptor dest,
                                CancellationSignal cancel, WriteResultCallback callback) {
                PdfDocument pdf = new PdfDocument();
                PdfDocument.PageInfo info = new PdfDocument.PageInfo.Builder(595, 842, 1).create();
                PdfDocument.Page page = pdf.startPage(info);
                drawA4Worksheet(page.getCanvas(), calMode, code);
                pdf.finishPage(page);
                try {
                    pdf.writeTo(new FileOutputStream(dest.getFileDescriptor()));
                    callback.onWriteFinished(new PageRange[]{PageRange.ALL_PAGES});
                } catch (IOException e) {
                    callback.onWriteFailed(e.toString());
                } finally {
                    pdf.close();
                }
            }
        }, new PrintAttributes.Builder().setMediaSize(PrintAttributes.MediaSize.ISO_A4).build());
    }
}
