import { CAUSES } from '../data/causes';
import { TECH_MAP } from '../data/technologies';
import type { GameSession } from '../types/game';

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function sanitizeFilename(name: string): string {
  return name.replace(/[^a-zA-Z0-9ก-๙_-]+/g, '_').slice(0, 40) || 'future_city';
}

export function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins} นาที ${secs} วินาที`;
}

export function exportSessionAsJSON(session: GameSession) {
  const payload = {
    app: 'FUTURE CITY: TECHNOLOGY EVOLUTION',
    version: '1.0.0',
    exportedAt: new Date().toISOString(),
    session,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  const stamp = new Date().toISOString().slice(0, 10);
  triggerDownload(blob, `future-city-${sanitizeFilename(session.groupName)}-${stamp}.json`);
}

function escapeCsvCell(value: string | number): string {
  const str = String(value ?? '');
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportSessionAsCSV(session: GameSession) {
  const result = session.simulationResult;
  const rows: (string | number)[][] = [
    ['รายงานผลการจำลองเมือง FUTURE CITY: TECHNOLOGY EVOLUTION'],
    ['ชื่อกลุ่ม', session.groupName],
    ['จำนวนสมาชิก', session.memberCount],
    ['เวลาที่ใช้เล่น', formatDuration(session.elapsedSeconds)],
    ['วันที่บันทึก', new Date(session.updatedAt).toLocaleString('th-TH')],
    [],
  ];

  if (result) {
    rows.push(['สรุปผลกระทบแบบองค์รวมและคะแนน']);
    rows.push([
      'ชะตากรรมเมือง',
      result.outcome === 'explosion' ? 'เมืองระเบิด (ผลลบมากกว่าผลบวก)' : 'เมืองสนุกสนาน น่าอยู่ (ผลบวกมากกว่าผลลบ)',
    ]);
    rows.push(['ผลบวกรวม', result.holisticSummary.totalPositiveScore, 'ผลลบรวม', result.holisticSummary.totalNegativeScore]);
    rows.push([
      'ความพึงพอใจผู้อยู่อาศัย (/100)',
      result.holisticSummary.citizenSatisfaction,
      'ระดับสีหน้าผู้อยู่อาศัย',
      result.holisticSummary.citizenMoodLabel,
    ]);
    rows.push(['บทสรุปองค์รวม', result.holisticSummary.narrative]);
    rows.push(['คะแนนรวม (/100)', result.score.totalScore, 'ระดับ', `${result.score.grade} (${result.score.gradeLabel})`]);
    rows.push(['คุณภาพชีวิต', result.cityMetrics.qualityOfLife]);
    rows.push(['ความมั่นคงทางเศรษฐกิจ', result.cityMetrics.economicStability]);
    rows.push(['ความยั่งยืนทางสิ่งแวดล้อม', result.cityMetrics.environmentalSustainability]);
    rows.push(['ระดับการพัฒนาเทคโนโลยี', result.cityMetrics.techDevelopment]);
    rows.push([]);
    rows.push(['คะแนนแยกตามเกณฑ์การประเมินความเข้าใจ (100 คะแนน)']);
    rows.push(['1. การสังเกตและระบุความเปลี่ยนแปลง (/15)', result.score.rubric.observation]);
    rows.push(['2. การวิเคราะห์ความสัมพันธ์กับปัจจัยทั้ง 5 (/25)', result.score.rubric.factorAnalysis]);
    rows.push(['3. การอธิบายเหตุผลและใช้หลักฐานสนับสนุน (/20)', result.score.rubric.reasoning]);
    rows.push(['4. ความเหมาะสมของเทคโนโลยีกับบริบท (/20)', result.score.rubric.techFit]);
    rows.push(['5. การวิเคราะห์และสมดุลผลกระทบ 3 ด้าน (/20)', result.score.rubric.impactBalance]);
    rows.push([]);
  }

  rows.push(['การเลือกเทคโนโลยีแยกตาม 5 สาเหตุ']);
  rows.push(['ลำดับ', 'สาเหตุการเปลี่ยนแปลงเทคโนโลยี', 'เทคโนโลยีที่เลือก', 'เหตุผลในการเลือก', 'คะแนนสาเหตุ (/20)']);

  for (const cause of CAUSES) {
    const sel = session.selections[cause.id];
    const names = (sel?.techIds ?? []).map((id) => TECH_MAP[id]?.name ?? id).join(' | ');
    const cScore = result?.score.causeScores.find((c) => c.causeId === cause.id)?.score ?? '-';
    rows.push([cause.order, cause.title, names || 'ไม่ได้เลือก', sel?.rationale || '-', cScore]);
  }

  if (result) {
    rows.push([]);
    rows.push(['ผลกระทบ 3 ด้าน']);
    rows.push(['ด้าน', 'คะแนนเชิงบวก', 'คะแนนเชิงลบ', 'คะแนนสุทธิ', 'ผลบวกหลัก', 'ผลลบหลัก']);
    for (const dim of [result.impacts.society, result.impacts.economy, result.impacts.environment]) {
      rows.push([
        dim.title,
        dim.positiveScore,
        dim.negativeScore,
        dim.netScore,
        dim.positiveItems.slice(0, 3).map((i) => i.text).join(' ; '),
        dim.negativeItems.slice(0, 3).map((i) => i.text).join(' ; '),
      ]);
    }
  }

  const csvContent = '\uFEFF' + rows.map((r) => r.map(escapeCsvCell).join(',')).join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8' });
  const stamp = new Date().toISOString().slice(0, 10);
  triggerDownload(blob, `future-city-${sanitizeFilename(session.groupName)}-${stamp}.csv`);
}

export function exportAllSessionsBackup(sessions: GameSession[]) {
  const payload = {
    app: 'FUTURE CITY: TECHNOLOGY EVOLUTION - BACKUP',
    version: '1.0.0',
    exportedAt: new Date().toISOString(),
    count: sessions.length,
    sessions,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  const stamp = new Date().toISOString().slice(0, 10);
  triggerDownload(blob, `future-city-backup-${stamp}.json`);
}
