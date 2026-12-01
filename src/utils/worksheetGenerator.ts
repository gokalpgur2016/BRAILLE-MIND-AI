import { jsPDF } from 'jspdf';
import { getBrailleLetter } from '../data/turkishBraille';

export interface WorksheetOptions {
  title: string;
  mode: 'blank-exam' | 'calibration-abc';
  studentCode?: string;
}

/**
 * Generates an A4 (210mm x 297mm) black-and-white high-contrast printable worksheet PDF.
 * - Fixed template with 4 corner L-shaped alignment marks.
 * - 8 equal-sized 6-square exercise cards (2 columns x 4 rows).
 * - Blank exam mode contains NO answer hints/spoilers!
 */
export function generateWorksheetPdfBlob(options: WorksheetOptions): jsPDF {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageW = 210;
  const pageH = 297;
  const margin = 14;

  // Draw 4 corner L-shaped page border marks
  doc.setFillColor(0, 0, 0);
  const fSize = 6;
  const fThick = 1.6;
  // Top-left
  doc.rect(margin - 4, margin - 4, fSize, fThick, 'F');
  doc.rect(margin - 4, margin - 4, fThick, fSize, 'F');
  // Top-right
  doc.rect(pageW - margin + 4 - fSize, margin - 4, fSize, fThick, 'F');
  doc.rect(pageW - margin + 4 - fThick, margin - 4, fThick, fSize, 'F');
  // Bottom-left
  doc.rect(margin - 4, pageH - margin + 4 - fThick, fSize, fThick, 'F');
  doc.rect(margin - 4, pageH - margin + 4 - fSize, fThick, fSize, 'F');
  // Bottom-right
  doc.rect(pageW - margin + 4 - fSize, pageH - margin + 4 - fThick, fSize, fThick, 'F');
  doc.rect(pageW - margin + 4 - fThick, pageH - margin + 4 - fSize, fThick, fSize, 'F');

  // Header (minimal ASCII/Latin safe text for built-in jsPDF Helvetica)
  doc.setTextColor(0, 0, 0);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text('BRAILLE MIND AI - CALISMA KAGIDI (A4)', margin + 4, margin + 4);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  const metaLine =
    options.mode === 'blank-exam'
      ? `Sablon: Bos Sinav / Alisma (8 Kart)  |  Kod: ${options.studentCode || '________'}  |  Tarih: ____/____/20__`
      : 'Sablon: Ornek Cevapli Calisma Karti (A-H Harfleri)';
  doc.text(metaLine, margin + 4, margin + 10);

  doc.setDrawColor(0, 0, 0);
  doc.setLineWidth(0.4);
  doc.line(margin, margin + 13, pageW - margin, margin + 13);

  // 8 equal-sized exercise cards: 2 columns x 4 rows
  const cols = 2;
  const rows = 4;
  const gapX = 10;
  const gapY = 8;
  const startY = margin + 18;
  const usableW = pageW - margin * 2;
  const usableH = pageH - startY - margin - 10;
  const cardW = (usableW - gapX) / cols;
  const cardH = (usableH - gapY * (rows - 1)) / rows;

  const calibrationLetters = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];

  for (let idx = 0; idx < 8; idx++) {
    const col = idx % cols;
    const row = Math.floor(idx / cols);
    const cx = margin + col * (cardW + gapX);
    const cy = startY + row * (cardH + gapY);

    // Card outer frame
    doc.setDrawColor(0, 0, 0);
    doc.setLineWidth(0.6);
    doc.rect(cx, cy, cardW, cardH, 'S');

    // Card title & letter writing line
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.text(`Kart ${idx + 1}`, cx + 4, cy + 6.5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    if (options.mode === 'calibration-abc') {
      doc.text(`Harf: ${calibrationLetters[idx]}`, cx + cardW - 24, cy + 6.5);
    } else {
      doc.text('Harf: ______', cx + cardW - 28, cy + 6.5);
    }

    // 6 equal-sized squares (2 columns x 3 rows) with generous margin inside cardH (~54mm)
    const sqSize = 9.5;
    const sqGapX = 3.5;
    const sqGapY = 2.5;
    const gridW = sqSize * 2 + sqGapX; // 22.5 mm
    const gridStartX = cx + (cardW - gridW) / 2;
    const gridStartY = cy + 12.5;

    const activeSet =
      options.mode === 'calibration-abc'
        ? new Set(getBrailleLetter(calibrationLetters[idx])?.dots ?? [])
        : new Set<number>();

    // Dot order: col 0 -> 1,2,3; col 1 -> 4,5,6
    for (let c = 0; c < 2; c++) {
      for (let r = 0; r < 3; r++) {
        const dotNum = c === 0 ? r + 1 : r + 4;
        const sx = gridStartX + c * (sqSize + sqGapX);
        const sy = gridStartY + r * (sqSize + sqGapY);

        doc.setDrawColor(0, 0, 0);
        doc.setLineWidth(0.5);
        doc.rect(sx, sy, sqSize, sqSize, 'S');

        if (activeSet.has(dotNum)) {
          doc.setFillColor(0, 0, 0);
          doc.rect(sx + 1.3, sy + 1.3, sqSize - 2.6, sqSize - 2.6, 'F');
        }
      }
    }
  }

  // Footer note on tactile Braille disclaimer
  doc.setFontSize(7.5);
  doc.setTextColor(60, 60, 60);
  doc.text(
    'Not: Bu gorsel calisma kartlari kabartma (dokunsal) Braille degildir; sesli egitim ve dokunsal materyallerle birlikte kullanilmalidir.',
    margin,
    pageH - 7
  );

  return doc;
}

export function downloadWorksheetPdf(options: WorksheetOptions): void {
  const doc = generateWorksheetPdfBlob(options);
  const filename =
    options.mode === 'blank-exam'
      ? 'braille-mind-ai-calisma-kagidi-a4.pdf'
      : 'braille-mind-ai-ornek-kart-a4.pdf';
  doc.save(filename);
}
