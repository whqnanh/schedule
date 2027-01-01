export const PERIOD_TIMES = {
  1: { start: '07:15', end: '08:00', shift: 'Sáng' },
  2: { start: '08:00', end: '08:45', shift: 'Sáng' },
  3: { start: '08:45', end: '09:30', shift: 'Sáng' },
  4: { start: '09:45', end: '10:30', shift: 'Sáng' },
  5: { start: '10:30', end: '11:15', shift: 'Sáng' },
  6: { start: '12:30', end: '13:15', shift: 'Chiều' },
  7: { start: '13:15', end: '14:00', shift: 'Chiều' },
  8: { start: '14:00', end: '14:45', shift: 'Chiều' },
  9: { start: '15:00', end: '15:45', shift: 'Chiều' },
  10: { start: '15:45', end: '16:30', shift: 'Chiều' },
  11: { start: '17:00', end: '17:45', shift: 'Tối' },
  12: { start: '17:45', end: '18:30', shift: 'Tối' },
  13: { start: '18:30', end: '19:15', shift: 'Tối' },
  14: { start: '19:15', end: '20:00', shift: 'Tối' },
  15: { start: '20:00', end: '20:45', shift: 'Tối' },
};

const COURSE_PALETTE = [

  { bg: 'transparent', border: '#15803d', text: '#15803d', badge: 'rgba(21, 128, 61, 0.1)', darkBg: 'transparent', darkBorder: '#4ade80', darkText: '#86efac' },

  { bg: 'transparent', border: '#1d4ed8', text: '#1d4ed8', badge: 'rgba(29, 78, 216, 0.1)', darkBg: 'transparent', darkBorder: '#60a5fa', darkText: '#93c5fd' },

  { bg: 'transparent', border: '#7e22ce', text: '#7e22ce', badge: 'rgba(126, 34, 206, 0.1)', darkBg: 'transparent', darkBorder: '#c084fc', darkText: '#d8b4fe' },

  { bg: 'transparent', border: '#c2410c', text: '#c2410c', badge: 'rgba(194, 65, 12, 0.1)', darkBg: 'transparent', darkBorder: '#fb923c', darkText: '#fdba74' },

  { bg: 'transparent', border: '#be185d', text: '#be185d', badge: 'rgba(190, 24, 93, 0.1)', darkBg: 'transparent', darkBorder: '#f472b6', darkText: '#f9a8d4' },

  { bg: 'transparent', border: '#0f766e', text: '#0f766e', badge: 'rgba(15, 118, 110, 0.1)', darkBg: 'transparent', darkBorder: '#2dd4bf', darkText: '#5eead4' },

  { bg: 'transparent', border: '#b45309', text: '#b45309', badge: 'rgba(180, 83, 9, 0.1)', darkBg: 'transparent', darkBorder: '#fbbf24', darkText: '#fcd34d' },

  { bg: 'transparent', border: '#be123c', text: '#be123c', badge: 'rgba(190, 18, 60, 0.1)', darkBg: 'transparent', darkBorder: '#fb7185', darkText: '#fda4af' },

  { bg: 'transparent', border: '#4338ca', text: '#4338ca', badge: 'rgba(67, 56, 202, 0.1)', darkBg: 'transparent', darkBorder: '#818cf8', darkText: '#a5b4fc' },

  { bg: 'transparent', border: '#0e7490', text: '#0e7490', badge: 'rgba(14, 116, 144, 0.1)', darkBg: 'transparent', darkBorder: '#22d3ee', darkText: '#67e8f9' },

  { bg: 'transparent', border: '#4d7c0f', text: '#4d7c0f', badge: 'rgba(77, 124, 15, 0.1)', darkBg: 'transparent', darkBorder: '#a3e635', darkText: '#bef264' },

  { bg: 'transparent', border: '#6d28d9', text: '#6d28d9', badge: 'rgba(109, 40, 217, 0.1)', darkBg: 'transparent', darkBorder: '#a78bfa', darkText: '#c4b5fd' },
];

function generateDistinctColor(idx) {
  const hue = Math.round((idx * 137.508) % 360);
  return {
    bg: 'transparent',
    border: `hsl(${hue}, 68%, 36%)`,
    text: `hsl(${hue}, 68%, 34%)`,
    badge: `hsla(${hue}, 70%, 45%, 0.12)`,
    darkBg: 'transparent',
    darkBorder: `hsl(${hue}, 82%, 70%)`,
    darkText: `hsl(${hue}, 85%, 78%)`,
  };
}

export function buildCourseColorMap(courses) {
  const map = new Map();
  let idx = 0;
  for (const c of courses) {
    const key = c.courseCode || c.courseName || `course-${c.stt}`;
    if (!map.has(key)) {
      const color =
        idx < COURSE_PALETTE.length
          ? COURSE_PALETTE[idx]
          : generateDistinctColor(idx);
      map.set(key, color);
      idx++;
    }
  }
  return map;
}

export function getCourseColor(courseCode, colorMap = null) {
  if (colorMap && colorMap.has(courseCode)) {
    return colorMap.get(courseCode);
  }
  let hash = 0;
  const key = courseCode || 'DEFAULT';
  for (let i = 0; i < key.length; i++) {
    hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
  }
  return COURSE_PALETTE[hash % COURSE_PALETTE.length];
}

/**
 * Flatten courses into individual session events and compute side-by-side
 * lane layout for any overlapping sessions on the same day.
 */
export function formatTimeColon(raw) {
  if (!raw) return '';
  return raw.replace(/h/i, ':');
}

export function getSessionTimeRange(session) {
  if (!session) return '';
  const start =
    formatTimeColon(session.startTime) ||
    PERIOD_TIMES[session.startPeriod]?.start ||
    '';
  const end = PERIOD_TIMES[session.endPeriod]?.end || '';
  if (start && end) return `${start}–${end}`;
  return start || end;
}

export function parseDdMmYyyy(str) {
  const m = (str || '').trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (!m) return null;
  const d = new Date(parseInt(m[3], 10), parseInt(m[2], 10) - 1, parseInt(m[1], 10));
  d.setHours(0, 0, 0, 0);
  return d;
}

export function parseWeekRange(weekRange) {
  if (!weekRange) return null;
  const matches = weekRange.match(/\d{1,2}\/\d{1,2}\/\d{4}/g);
  if (!matches || matches.length === 0) return null;
  const startDate = parseDdMmYyyy(matches[0]);
  const endDate = parseDdMmYyyy(matches[1] || matches[0]);
  if (!startDate || !endDate) return null;
  return { startDate, endDate };
}

export function formatShortDate(date) {
  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  return `${dd}/${mm}`;
}

export function formatCompactWeekRange(weekRange) {
  const parsed = parseWeekRange(weekRange);
  if (!parsed) return '';
  const s = formatShortDate(parsed.startDate);
  const e = formatShortDate(parsed.endDate);
  return s === e ? s : `${s}→${e}`;
}

export function getMondayOfWeek(date) {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = d.getDay(); // 0=Sun..6=Sat
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function getSemesterWeeks(courses) {
  let minDate = null;
  let maxDate = null;
  for (const c of courses) {
    for (const s of c.sessions) {
      const r = parseWeekRange(s.weekRange);
      if (!r) continue;
      if (!minDate || r.startDate < minDate) minDate = r.startDate;
      if (!maxDate || r.endDate > maxDate) maxDate = r.endDate;
    }
  }
  if (!minDate || !maxDate) return [];

  const weeks = [];
  let cursor = getMondayOfWeek(minDate);
  const lastMonday = getMondayOfWeek(maxDate);
  let idx = 1;
  while (cursor <= lastMonday && idx <= 60) {
    const monday = new Date(cursor);
    const sunday = new Date(cursor);
    sunday.setDate(sunday.getDate() + 6);
    weeks.push({
      index: idx,
      id: `${monday.getFullYear()}-${monday.getMonth() + 1}-${monday.getDate()}`,
      monday,
      sunday,
      label: `Tuần ${idx} (${formatShortDate(monday)} - ${formatShortDate(sunday)}/${sunday.getFullYear()})`,
    });
    cursor.setDate(cursor.getDate() + 7);
    idx++;
  }
  return weeks;
}

export function isSessionActiveInWeek(session, week) {
  if (!week) return true;
  const range = parseWeekRange(session.weekRange);
  if (!range) return true;
  const offset = (session.dayIndex || 1) - 1;
  const sessionDate = new Date(week.monday);
  sessionDate.setDate(sessionDate.getDate() + offset);
  sessionDate.setHours(0, 0, 0, 0);
  return sessionDate >= range.startDate && sessionDate <= range.endDate;
}

function getWeekRangeDurationDays(weekRange) {
  const parsed = parseWeekRange(weekRange);
  if (!parsed) return Infinity;
  return Math.round((parsed.endDate.getTime() - parsed.startDate.getTime()) / 86400000) + 1;
}

function getSessionOverridePriority(session) {
  if (!session) return 0;
  const room = (session.room || '').toUpperCase();
  const campus = (session.campus || '').toLowerCase();
  if (room.includes('T-ONLINE')) return 3;
  if (room.startsWith('TTN') || campus.includes('ngoài trường')) return 2;
  if (room.startsWith('ONLINE') || campus.includes('microsoftteams') || campus.includes('microsoft teams')) return 1;
  return 0;
}

function shouldOverrideSameCourseSession(existing, candidate) {
  const existingDays = getWeekRangeDurationDays(existing.weekRange);
  const candidateDays = getWeekRangeDurationDays(candidate.weekRange);
  if (candidateDays !== existingDays) {
    return candidateDays < existingDays;
  }
  return getSessionOverridePriority(candidate) > getSessionOverridePriority(existing);
}

export function layoutDaySessions(courses, selectedWeek = null) {
  const flat = [];
  for (const course of courses) {
    for (let idx = 0; idx < course.sessions.length; idx++) {
      const s = course.sessions[idx];
      if (!isSessionActiveInWeek(s, selectedWeek)) continue;
      flat.push({
        id: `${course.stt}-${course.classCode}-${idx}`,
        course,
        session: s,
      });
    }
  }

  // Group by dayIndex and merge same-room overlaps, or prefer the more specific
  // override (shorter weekRange, e.g. T-ONLINE Tết weeks, single-day ONLINE/TTN,
  // or temporary room swaps) over the broader session of the same course.
  const byDay = new Map();
  for (let d = 1; d <= 7; d++) byDay.set(d, []);
  for (const item of flat) {
    const d = item.session.dayIndex;
    if (!byDay.has(d)) continue;
    const dayList = byDay.get(d);
    const sameCourseMatch = dayList.find(
      (m) =>
        m.course.courseCode === item.course.courseCode &&
        m.course.classCode === item.course.classCode &&
        m.course.lecturer === item.course.lecturer &&
        item.session.startPeriod <= m.session.endPeriod &&
        m.session.startPeriod <= item.session.endPeriod
    );
    if (sameCourseMatch) {
      const sameRoom =
        (sameCourseMatch.session.room || '') === (item.session.room || '');
      if (sameRoom) {
        sameCourseMatch.session = {
          ...sameCourseMatch.session,
          startPeriod: Math.min(sameCourseMatch.session.startPeriod, item.session.startPeriod),
          endPeriod: Math.max(sameCourseMatch.session.endPeriod, item.session.endPeriod),
        };
        continue;
      }
      if (shouldOverrideSameCourseSession(sameCourseMatch.session, item.session)) {
        sameCourseMatch.id = item.id;
        sameCourseMatch.session = item.session;
      }
      continue;
    }
    dayList.push(item);
  }

  // Assign lanes within each day for overlapping periods
  for (const [, events] of byDay) {
    events.sort(
      (a, b) =>
        a.session.startPeriod - b.session.startPeriod ||
        b.session.endPeriod - a.session.endPeriod
    );

    // Connected components of overlapping intervals
    const clusters = [];
    let currentCluster = [];
    let clusterEnd = -1;

    for (const ev of events) {
      if (currentCluster.length === 0 || ev.session.startPeriod <= clusterEnd) {
        currentCluster.push(ev);
        clusterEnd = Math.max(clusterEnd, ev.session.endPeriod);
      } else {
        clusters.push(currentCluster);
        currentCluster = [ev];
        clusterEnd = ev.session.endPeriod;
      }
    }
    if (currentCluster.length > 0) clusters.push(currentCluster);

    for (const cluster of clusters) {
      const lanesEnd = [];
      for (const ev of cluster) {
        let assigned = -1;
        for (let l = 0; l < lanesEnd.length; l++) {
          if (lanesEnd[l] < ev.session.startPeriod) {
            assigned = l;
            lanesEnd[l] = ev.session.endPeriod;
            break;
          }
        }
        if (assigned === -1) {
          assigned = lanesEnd.length;
          lanesEnd.push(ev.session.endPeriod);
        }
        ev.lane = assigned;
      }
      const totalLanes = lanesEnd.length;
      for (const ev of cluster) {
        ev.totalLanes = totalLanes;
      }
    }
  }

  return byDay;
}

export function getTodayDayIndex() {
  const jsDay = new Date().getDay(); // 0=Sun, 1=Mon..6=Sat
  return jsDay === 0 ? 7 : jsDay;
}
