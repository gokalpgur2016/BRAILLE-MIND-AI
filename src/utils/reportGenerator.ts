import { jsPDF } from 'jspdf';
import { computeErrorDnaProfile } from './errorDna';
import type {
  DotNumber,
  ResearchSession,
  StudentProfile,
} from '../types/braille';

function toPdfAscii(text: string): string {
  return text
    .replace(/ğ/g, 'g')
    .replace(/Ğ/g, 'G')
    .replace(/ü/g, 'u')
    .replace(/Ü/g, 'U')
    .replace(/ş/g, 's')
    .replace(/Ş/g, 'S')
    .replace(/ı/g, 'i')
    .replace(/İ/g, 'I')
    .replace(/ö/g, 'o')
    .replace(/Ö/g, 'O')
    .replace(/ç/g, 'c')
    .replace(/Ç/g, 'C')
    .replace(/→/g, '->');
}

export function generateTubitakPdfReport(options: {
  profile: StudentProfile;
  sessions: ResearchSession[];
}): jsPDF {
  const { profile, sessions } = options;
  const dna = computeErrorDnaProfile(profile.progress.attempts);

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const margin = 15;
  let y = 18;

  // Header
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.text('BRAILLE MIND AI - TUBITAK 2204-B ANALIZ RAPORU', margin, y);
  y += 7;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.text(
    toPdfAscii(
      `Profil: ${profile.name} (${profile.groupTag})   |   Tarih: ${new Date()
        .toISOString()
        .slice(0, 10)}`
    ),
    margin,
    y
  );
  y += 4;
  doc.line(margin, y, 210 - margin, y);
  y += 8;

  // Section 1: Learner Summary
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11.5);
  doc.text('1. OGRENCI GELISIM OZETI', margin, y);
  y += 6;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  const totalMin = Math.round(
    Object.values(dna.dailyStudyMs).reduce((a, b) => a + b, 0) / 60000
  );
  doc.text(
    toPdfAscii(
      `Toplam Deneme: ${dna.totalAttempts}   |   Dogru: ${dna.totalCorrect}   |   Basari: %${dna.overallAccuracy}   |   Ogrenilen Harf: ${dna.learnedLetters.length}/29   |   Sure: ${totalMin} dk`
    ),
    margin,
    y
  );
  y += 9;

  // Section 2: 6-Dot Error DNA Matrix
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11.5);
  doc.text('2. ALTI NOKTA HATA DNA MATRISI', margin, y);
  y += 6;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  const dots: DotNumber[] = [1, 2, 3, 4, 5, 6];
  dots.forEach((d, i) => {
    const stat = dna.dotStats[d];
    const colX = i < 3 ? margin : 110;
    const rowY = y + (i % 3) * 6;
    doc.text(
      `${d}. Nokta: ${stat.totalErrors} hata (Eksik: ${stat.missingCount}, Fazla: ${stat.extraCount})`,
      colX,
      rowY
    );
  });
  y += 22;

  // Section 3: Confusion Matrix (Top confused pairs)
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11.5);
  doc.text('3. EN SIK KARISTIRILAN HARF / NOKTA CIFTLERI', margin, y);
  y += 6;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);

  if (dna.confusionPairs.length === 0) {
    doc.text('Kayitli karistirma hatasi bulunmuyor.', margin, y);
    y += 7;
  } else {
    dna.confusionPairs.slice(0, 6).forEach((pair) => {
      doc.text(
        toPdfAscii(
          `- Hedef: ${pair.expected}  ->  Girilen: ${pair.actualLabel}  (${pair.count} kez)`
        ),
        margin + 2,
        y
      );
      y += 5.5;
    });
    y += 3;
  }

  // Section 4: Research Mode Method A vs Method B Comparison
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11.5);
  doc.text('4. DENEYSEL ARASTIRMA (YONTEM A vs YONTEM B)', margin, y);
  y += 6;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);

  const listA = sessions.filter((s) => s.method === 'A_STANDARD');
  const listB = sessions.filter((s) => s.method === 'B_ADAPTIVE');
  const avg = (arr: number[]) =>
    arr.length ? Math.round(arr.reduce((a, b) => a + b, 0) / arr.length) : 0;

  doc.text(
    `Yontem A (Standart): ${listA.length} oturum | Ort. Basari: %${avg(
      listA.map((s) => s.accuracyPercent)
    )} | Ort. Tepki: ${
      listA.length
        ? (avg(listA.map((s) => s.avgResponseMs)) / 1000).toFixed(1)
        : '0.0'
    } sn`,
    margin,
    y
  );
  y += 5.5;
  doc.text(
    `Yontem B (Hata DNA Uyarlanabilir): ${listB.length} oturum | Ort. Basari: %${avg(
      listB.map((s) => s.accuracyPercent)
    )} | Ort. Tepki: ${
      listB.length
        ? (avg(listB.map((s) => s.avgResponseMs)) / 1000).toFixed(1)
        : '0.0'
    } sn`,
    margin,
    y
  );
  y += 8;

  if (sessions.length > 0) {
    doc.setFont('helvetica', 'bold');
    doc.text('Kayitli Oturumlar (Son 12):', margin, y);
    y += 5.5;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    sessions.slice(0, 12).forEach((s) => {
      if (y > 275) return;
      const retTxt =
        s.retentionPercent !== undefined ? ` | Hatirlama: %${s.retentionPercent}` : '';
      doc.text(
        toPdfAscii(
          `${s.participantCode} | ${
            s.method === 'A_STANDARD' ? 'Yontem A' : 'Yontem B'
          } | Basari: %${s.accuracyPercent} (${s.correctTrials}/${s.totalTrials}) | Tepki: ${(
            s.avgResponseMs / 1000
          ).toFixed(1)} sn${retTxt}`
        ),
        margin,
        y
      );
      y += 5;
    });
  }

  return doc;
}
