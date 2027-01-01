export const DAYS_OF_WEEK = [
  { index: 1, label: 'Thứ Hai', short: 'T2' },
  { index: 2, label: 'Thứ Ba', short: 'T3' },
  { index: 3, label: 'Thứ Tư', short: 'T4' },
  { index: 4, label: 'Thứ Năm', short: 'T5' },
  { index: 5, label: 'Thứ Sáu', short: 'T6' },
  { index: 6, label: 'Thứ Bảy', short: 'T7' },
  { index: 7, label: 'Chủ Nhật', short: 'CN' },
];

const DAY_PATTERNS = [
  { index: 1, label: 'Thứ Hai', regex: /th[uứ]\s*hai/i },
  { index: 2, label: 'Thứ Ba', regex: /th[uứ]\s*ba/i },
  { index: 3, label: 'Thứ Tư', regex: /th[uứ]\s*t[uư]/i },
  { index: 4, label: 'Thứ Năm', regex: /th[uứ]\s*n[aă]m/i },
  { index: 5, label: 'Thứ Sáu', regex: /th[uứ]\s*s[aá]u/i },
  { index: 6, label: 'Thứ Bảy', regex: /th[uứ]\s*b[aả]y/i },
  { index: 7, label: 'Chủ Nhật', regex: /ch[uủ]\s*nh[aậ]t/i },
];

export function normalizeDay(raw) {
  const cleaned = (raw || '').replace(/\s+/g, ' ').trim();
  for (const d of DAY_PATTERNS) {
    if (d.regex.test(cleaned)) {
      return { day: d.label, dayIndex: d.index };
    }
  }
  return { day: cleaned || 'Chưa rõ', dayIndex: 0 };
}export function parseCourseInfo(raw) {
  const text = (raw || '').replace(/\uFFFD/g, '-').replace(/\s+/g, ' ').trim();

  let email = '';
  let mainText = text;
  const emailMatch = text.match(/\(?\s*Email:\s*([^)]*)\s*\)?/i);
  if (emailMatch) {
    const candidate = emailMatch[1].trim();
    email = candidate.includes('@') ? candidate : '';
    mainText = text.slice(0, emailMatch.index).trim();
  }  let courseCode = '';
  const codeMatch = mainText.match(/^((?:\d{3})?[A-Z]{2,8}\d{3,8})\s*[-–]\s*(.+)$/);
  if (codeMatch) {
    courseCode = codeMatch[1].trim();
    mainText = codeMatch[2].trim();
  }  let courseName = mainText;
  let lecturer = '';
  const lastDash = mainText.lastIndexOf('-');
  if (lastDash > 0) {
    courseName = mainText.slice(0, lastDash).trim();
    lecturer = mainText.slice(lastDash + 1).trim();
  }

  return { courseCode, courseName, lecturer, email };
}

function joinLineItems(items) {
  if (!items.length) return '';
  const sorted = [...items].sort((a, b) => a.x - b.x);
  let out = sorted[0].str;
  for (let i = 1; i < sorted.length; i++) {
    const prev = sorted[i - 1];
    const curr = sorted[i];
    const prevEnd = prev.x + (prev.width || 0);
    const gap = curr.x - prevEnd;
    const spaceThreshold = Math.max(1.2, (prev.height || curr.height || 10) * 0.18);
    if (gap > spaceThreshold && !out.endsWith(' ') && !curr.str.startsWith(' ')) {
      out += ' ';
    }
    out += curr.str;
  }
  return out.replace(/\s+/g, ' ').trim();
}function groupIntoLines(items, yTolerance = 4) {
  if (!items.length) return [];
  const sorted = [...items].sort((a, b) => b.y - a.y || a.x - b.x);
  const lines = [];
  for (const item of sorted) {
    const last = lines[lines.length - 1];
    if (last && Math.abs(last.y - item.y) <= yTolerance) {
      last.items.push(item);
      last.y = (last.y * (last.items.length - 1) + item.y) / last.items.length;
    } else {
      lines.push({ y: item.y, items: [item] });
    }
  }
  for (const line of lines) {
    line.items.sort((a, b) => a.x - b.x);
    line.text = joinLineItems(line.items);
  }
  return lines;
}function detectTableColumns(items) {  let sttItem = items.find((i) => /^STT$/i.test(i.str.trim()));
  if (!sttItem) {
    const lines = groupIntoLines(items, 4);
    const sttLine = lines.find((l) => /^STT\b/i.test(l.text) && /Thứ|Phòng|Mã/i.test(l.text));
    if (sttLine) sttItem = sttLine.items[0];
  }
  if (!sttItem) return null;  const headerItems = items.filter(
    (i) => i.y <= sttItem.y + 24 && i.y >= sttItem.y - 26
  );  const sortedX = [...headerItems].sort((a, b) => a.x - b.x);
  const clusters = [];
  for (const item of sortedX) {
    const itemEnd = item.x + (item.width || 12);
    const prev = clusters[clusters.length - 1];
    if (prev && item.x <= prev.max + 8) {
      prev.items.push(item);
      prev.min = Math.min(prev.min, item.x);
      prev.max = Math.max(prev.max, itemEnd);
    } else {
      clusters.push({ min: item.x, max: itemEnd, items: [item] });
    }
  }

  for (const cl of clusters) {
    cl.center = (cl.min + cl.max) / 2;
    const clLines = groupIntoLines(cl.items, 4);
    cl.text = clLines.map((l) => l.text).join(' ').replace(/\s+/g, ' ').trim();
  }

  const findCluster = (predicate, minX = -1) =>
    clusters.find((cl) => cl.min >= minX && predicate(cl.text)) || null;

  const c0 = findCluster((s) => /^STT$/i.test(s));
  const c1 = findCluster((s) => /Tên\s*học|Mã\s*lớp.*Tên/i.test(s), (c0?.max || 0) + 2);
  const c2 = findCluster((s) => /Số\s*TC|^TC$/i.test(s), (c1?.max || 100) + 2);
  const c3 = findCluster((s) => /Mã\s*lớp/i.test(s), (c2?.max || 200) + 2);
  const c4 = findCluster((s) => /^Thứ$/i.test(s), (c3?.max || 260) + 2);
  const c5 = findCluster((s) => /Tiết/i.test(s), (c4?.max || 320) + 2);
  const c6 = findCluster((s) => /^Phòng(\s*học)?$/i.test(s), (c5?.max || 380) + 2);

  if (!c0 || !c4 || !c5 || !c6) {
    return null;
  }

  const c7 = findCluster((s) => /^Tuần$/i.test(s), c6.max + 2);
  const c8 = c7 ? findCluster((s) => /Phòng\/địa|địa\s*điểm/i.test(s), c7.max + 2) : null;
  const c9 = c8 ? findCluster((s) => /Địa\s*chỉ/i.test(s), c8.max + 2) : null;

  const cols = [
    c0,
    c1 ?? { min: c0.max + 10, max: (c2?.min ?? 255) - 10, center: (c0.max + (c2?.min ?? 255)) / 2 },
    c2 ?? { min: 260, max: 278, center: 269 },
    c3 ?? { min: 295, max: 350, center: 322 },
    c4,
    c5,
    c6,
  ];

  if (c7) {
    cols.push(c7);
    if (c8) {
      cols.push(c8);
      if (c9) cols.push(c9);
    }
  }

  const boundaries = [];
  for (let i = 0; i < cols.length - 1; i++) {
    if (i === 0) {
      boundaries.push(Math.min(cols[0].max + 12, (cols[0].max + cols[1].min) / 2));
    } else if (cols[i].max < cols[i + 1].min) {
      boundaries.push((cols[i].max + cols[i + 1].min) / 2);
    } else {
      boundaries.push((cols[i].center + cols[i + 1].center) / 2);
    }
  }

  const matchedItems = cols.flatMap((c) => c.items || []);
  const headerTopY = Math.max(...matchedItems.map((i) => i.y), sttItem.y);
  const headerBottomY = Math.min(...matchedItems.map((i) => i.y), sttItem.y);

  return { headerTopY, headerBottomY, boundaries };
}

function getColumnIndex(item, boundaries) {
  const cx = item.x + Math.min(item.width || 0, 30) / 2;
  for (let i = 0; i < boundaries.length; i++) {
    if (cx < boundaries[i]) return i;
  }
  return boundaries.length;
}

function isFooterOrNoise(str) {
  const s = str.trim();
  if (!s) return true;
  if (/^https?:\/\//i.test(s)) return true;
  if (/^\d+\/\d+$/.test(s)) return true; // e.g. 1/2, 2/2
  return false;
}

function joinColLines(items, yTol = 4) {
  if (!items.length) return '';
  return groupIntoLines(items, yTol)
    .map((l) => l.text)
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function normalizeRoomCode(raw) {  return (raw || '').replace(/\u00D0/g, 'Đ').replace(/\s+/g, ' ').trim();
}

function cleanWeekRange(raw) {
  if (!raw) return '';
  return raw
    .replace(/\)\s*$/, '')
    .replace(/\s*-\s*>\s*/g, ' → ')
    .replace(/\s+/g, ' ')
    .trim();
}function parseSessionsFromColumns(
  col4Items,
  col5Items,
  col6Items,
  col7Items = [],
  col8Items = [],
  col9Items = []
) {
  const col5Lines = groupIntoLines(col5Items, 4);
  const periodAnchors = [];

  for (let idx = 0; idx < col5Lines.length; idx++) {
    const line = col5Lines[idx];
    const m = line.text.match(/(\d{1,2})\s*->\s*(\d{1,2})/);
    if (m) {
      let startTime = '';
      const timeInline = line.text.match(/\((\d{1,2}h\d{2})\)/i);
      if (timeInline) {
        startTime = timeInline[1];
      } else if (idx + 1 < col5Lines.length) {
        const nextTime = col5Lines[idx + 1].text.match(/\((\d{1,2}h\d{2})\)/i);
        if (nextTime) startTime = nextTime[1];
      }
      periodAnchors.push({
        y: line.y,
        startPeriod: parseInt(m[1], 10),
        endPeriod: parseInt(m[2], 10),
        startTime,
      });
    }
  }

  if (!periodAnchors.length) return [];  const sessions = periodAnchors.map((anchor) => ({
    ...anchor,
    dayItems: [],
    roomItems: [],
    weekItems: [],
    campusItems: [],
    addressItems: [],
  }));

  const assignToNearest = (items, targetKey) => {
    for (const item of items) {
      let bestIdx = 0;
      let bestDist = Infinity;
      for (let i = 0; i < sessions.length; i++) {
        const dist = Math.abs(item.y - sessions[i].y);
        if (dist < bestDist) {
          bestDist = dist;
          bestIdx = i;
        }
      }
      sessions[bestIdx][targetKey].push(item);
    }
  };

  assignToNearest(col4Items, 'dayItems');
  assignToNearest(col6Items, 'roomItems');
  assignToNearest(col7Items, 'weekItems');
  assignToNearest(col8Items, 'campusItems');
  assignToNearest(col9Items, 'addressItems');

  return sessions.map((s) => {
    const rawDay = joinColLines(s.dayItems);
    const { day, dayIndex } = normalizeDay(rawDay);
    const room = normalizeRoomCode(joinColLines(s.roomItems));
    const weekRange = cleanWeekRange(joinColLines(s.weekItems));
    const campus = joinColLines(s.campusItems);
    const address = joinColLines(s.addressItems);
    return {
      day,
      dayIndex,
      startPeriod: s.startPeriod,
      endPeriod: s.endPeriod,
      startTime: s.startTime,
      room,
      ...(weekRange ? { weekRange } : {}),
      ...(campus ? { campus } : {}),
      ...(address ? { address } : {}),
    };
  });
}export function parsePagesTextItems(pages) {
  let prevBoundaries = [92, 252, 285, 358, 405, 466]; // fallback defaults
  const allCourses = [];
  let pendingPageBreak = null;

  for (let pIdx = 0; pIdx < pages.length; pIdx++) {
    const rawItems = pages[pIdx].filter((i) => i.str && i.str.trim() !== '');
    if (!rawItems.length) continue;

    const header = detectTableColumns(rawItems);
    const boundaries = header ? header.boundaries : prevBoundaries;
    prevBoundaries = boundaries;

    const maxBodyY = header ? header.headerBottomY - 6 : Infinity;
    const minBodyY = 55; // exclude bottom URL / page number footer

    const bodyItems = rawItems.filter(
      (i) => i.y < maxBodyY && i.y > minBodyY && !isFooterOrNoise(i.str)
    );    const numCols = boundaries.length + 1;
    const cols = Array.from({ length: numCols }, () => []);
    for (const item of bodyItems) {
      const colIdx = getColumnIndex(item, boundaries);
      if (cols[colIdx]) cols[colIdx].push(item);
    }    const sttAnchors = groupIntoLines(cols[0], 4)
      .map((line) => {
        const m = line.text.match(/^(\d+)$/);
        return m ? { stt: parseInt(m[1], 10), y: line.y } : null;
      })
      .filter(Boolean)
      .sort((a, b) => b.y - a.y);

    if (!sttAnchors.length) {      if (allCourses.length > 0) {
        const prev = allCourses[allCourses.length - 1];
        const extraInfo = joinColLines(cols[1]);
        if (extraInfo) {
          const merged = `${prev._rawInfo} ${extraInfo}`.trim();
          prev._rawInfo = merged;
          Object.assign(prev, parseCourseInfo(merged));
        }
        const extraSessions = parseSessionsFromColumns(
          cols[4],
          cols[5],
          cols[6],
          cols[7] || [],
          cols[8] || [],
          cols[9] || []
        );
        prev.sessions.push(...extraSessions);
      }
      continue;
    }    const col1Lines = groupIntoLines(cols[1], 4);    const courseStartYs = [];
    for (let i = 0; i < col1Lines.length; i++) {
      const line = col1Lines[i];
      const prevLine = i > 0 ? col1Lines[i - 1] : null;
      const isCodeStart = /^(?:\d{3})?[A-Z]{2,8}\d{3,8}\s*[-–]/.test(line.text);
      const prevEndedEmail = prevLine && /\)\s*$/.test(prevLine.text);
      if (isCodeStart || prevEndedEmail) {
        courseStartYs.push(line.y);
      }
    }    let firstCourseTopY = Infinity;
    if (pIdx > 0 && !pendingPageBreak && allCourses.length > 0 && courseStartYs.length > 0) {
      const candidateTopY = courseStartYs[0] + 6;
      const contCol1 = cols[1].filter((i) => i.y > candidateTopY);
      if (contCol1.length > 0) {
        firstCourseTopY = candidateTopY;
        const prev = allCourses[allCourses.length - 1];
        const extraInfo = joinColLines(contCol1);
        const merged = `${prev._rawInfo} ${extraInfo}`.trim();
        prev._rawInfo = merged;
        Object.assign(prev, parseCourseInfo(merged));
      }
    }    const lastSttY = sttAnchors[sttAnchors.length - 1].y;
    let pageTailCutoffY = -Infinity;
    let nextPendingPageBreak = null;
    const orphanStartY = courseStartYs.find((cy) => cy < lastSttY - 12);
    if (orphanStartY != null) {
      const idx = col1Lines.findIndex((l) => Math.abs(l.y - orphanStartY) < 2);
      const aboveLine = idx > 0 ? col1Lines[idx - 1] : null;
      pageTailCutoffY = aboveLine ? (aboveLine.y + orphanStartY) / 2 : orphanStartY + 6;
      const inOrphan = (items) => items.filter((i) => i.y <= pageTailCutoffY);
      const orphanRawInfo = joinColLines(inOrphan(cols[1]));
      const orphanSessions = parseSessionsFromColumns(
        inOrphan(cols[4]),
        inOrphan(cols[5]),
        inOrphan(cols[6]),
        inOrphan(cols[7] || []),
        inOrphan(cols[8] || []),
        inOrphan(cols[9] || [])
      );
      if (orphanRawInfo) {
        nextPendingPageBreak = { rawInfo: orphanRawInfo, sessions: orphanSessions };
      }
    }    const rowBounds = [];
    for (let r = 0; r < sttAnchors.length; r++) {
      const currY = sttAnchors[r].y;
      let topY = r === 0 ? firstCourseTopY : rowBounds[r - 1].bottomY;

      let bottomY = pageTailCutoffY;
      if (r < sttAnchors.length - 1) {
        const nextSttY = sttAnchors[r + 1].y;        const candidateStart = courseStartYs.find(
          (cy) => cy < currY && cy >= nextSttY - 15
        );
        if (candidateStart != null) {          const idx = col1Lines.findIndex((l) => Math.abs(l.y - candidateStart) < 2);
          const aboveLine = idx > 0 ? col1Lines[idx - 1] : null;
          bottomY = aboveLine ? (aboveLine.y + candidateStart) / 2 : candidateStart + 6;
        } else {
          bottomY = (currY + nextSttY) / 2;
        }
      }

      rowBounds.push({ stt: sttAnchors[r].stt, topY, bottomY });
    }    for (let r = 0; r < rowBounds.length; r++) {
      const row = rowBounds[r];
      const inRow = (items) =>
        items.filter((i) => i.y <= row.topY && i.y > row.bottomY);

      let rawInfo = joinColLines(inRow(cols[1]));
      const creditsStr = joinColLines(inRow(cols[2]));
      const classCode = joinColLines(inRow(cols[3]));
      let sessions = parseSessionsFromColumns(
        inRow(cols[4]),
        inRow(cols[5]),
        inRow(cols[6]),
        inRow(cols[7] || []),
        inRow(cols[8] || []),
        inRow(cols[9] || [])
      );      if (r === 0 && pendingPageBreak) {
        const startsWithCode = /^(?:\d{3})?[A-Z]{2,8}\d{3,8}\s*[-–]/.test(rawInfo);
        if (!startsWithCode) {
          rawInfo = `${pendingPageBreak.rawInfo} ${rawInfo}`.trim();
          sessions = [...pendingPageBreak.sessions, ...sessions];
        }
        pendingPageBreak = null;
      }

      const parsedInfo = parseCourseInfo(rawInfo);
      allCourses.push({
        stt: row.stt,
        ...parsedInfo,
        credits: parseInt(creditsStr, 10) || 0,
        classCode: classCode.replace(/\s+/g, ''),
        sessions,
        _rawInfo: rawInfo,
      });
    }

    if (nextPendingPageBreak) {
      pendingPageBreak = nextPendingPageBreak;
    }
  }

  return reconcileAdjacentCourseSessions(
    allCourses.map(({ _rawInfo, ...rest }) => rest)
  );
}

function isOverrideRoom(session) {
  const room = (session?.room || '').toUpperCase();
  return room.includes('T-ONLINE') || room.startsWith('TTN');
}

function isOnlineLikeSession(session) {
  if (!session) return false;
  const room = (session.room || '').toUpperCase();
  const campus = (session.campus || '').toLowerCase();
  return (
    room.includes('T-ONLINE') ||
    room.startsWith('ONLINE') ||
    campus.includes('microsoftteams') ||
    campus.includes('microsoft teams')
  );
}

function periodsOverlap(a, b) {
  return a.startPeriod <= b.endPeriod && b.startPeriod <= a.endPeriod;
}

function sameExactSlot(a, b) {
  return (
    a.dayIndex === b.dayIndex &&
    a.startPeriod === b.startPeriod &&
    a.endPeriod === b.endPeriod
  );
}

function sameDayRoomOverlap(a, b) {
  return (
    a.dayIndex === b.dayIndex &&
    Boolean(a.room) &&
    a.room === b.room &&
    periodsOverlap(a, b)
  );
}export function reconcileAdjacentCourseSessions(courses) {
  const result = courses.map((c) => ({ ...c, sessions: [...(c.sessions || [])] }));

  for (let i = 1; i < result.length; i++) {
    const prev = result[i - 1];
    const curr = result[i];    while (curr.sessions.length > 1) {
      const first = curr.sessions[0];
      const rest = curr.sessions.slice(1);

      const matchesPrevRoom =
        prev.sessions.some((s) => sameDayRoomOverlap(s, first)) &&
        !rest.some((s) => sameDayRoomOverlap(s, first));

      const matchesPrevOnlineOverride =
        isOverrideRoom(first) &&
        prev.sessions.some((s) => !isOverrideRoom(s) && sameExactSlot(s, first)) &&
        !rest.some((s) => !isOverrideRoom(s) && sameExactSlot(s, first));

      if (matchesPrevRoom || matchesPrevOnlineOverride) {
        prev.sessions.push(curr.sessions.shift());
      } else {
        break;
      }
    }    while (prev.sessions.length > 1) {
      const last = prev.sessions[prev.sessions.length - 1];
      const prevRest = prev.sessions.slice(0, -1);

      const matchesCurrRoom =
        curr.sessions.some((s) => sameDayRoomOverlap(s, last)) &&
        !prevRest.some((s) => sameDayRoomOverlap(s, last));

      const matchesCurrOnlineOverride =
        isOverrideRoom(last) &&
        curr.sessions.some((s) => !isOverrideRoom(s) && sameExactSlot(s, last)) &&
        !prevRest.some((s) => !isOverrideRoom(s) && sameExactSlot(s, last));

      if (matchesCurrRoom || matchesCurrOnlineOverride) {
        curr.sessions.unshift(prev.sessions.pop());
      } else {
        break;
      }
    }
  }

  return result;
}export async function parseSchedulePdf(file) {
  const pdfjsLib = await import('pdfjs-dist');  pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
    'pdfjs-dist/build/pdf.worker.min.mjs',
    import.meta.url
  ).toString();

  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;

  const pages = [];
  for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
    const page = await pdf.getPage(pageNum);
    const textContent = await page.getTextContent();
    const items = textContent.items
      .filter((item) => 'str' in item)
      .map((item) => ({
        str: item.str,
        x: item.transform[4],
        y: item.transform[5],
        width: item.width || 0,
        height: item.height || 0,
      }));
    pages.push(items);
  }

  const courses = parsePagesTextItems(pages);
  if (!courses.length) {
    throw new Error(
      'Không tìm thấy dữ liệu thời khóa biểu hợp lệ trong file PDF này. Vui lòng kiểm tra đúng mẫu bảng Thời khóa biểu từ cổng sinh viên.'
    );
  }
  return courses;
}

