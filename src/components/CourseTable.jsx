import React, { useMemo } from 'react';
import { buildCourseColorMap, getCourseColor, getSessionTimeRange } from '../utils/scheduleHelpers.js';

export function CourseTable({ courses, darkMode, onSelectSession }) {
  const colorMap = useMemo(() => buildCourseColorMap(courses), [courses]);
  return (
    <>

      <div className="flex flex-col gap-3 md:hidden">
        {courses.map((course) => {
          const palette = getCourseColor(course.courseCode || course.courseName, colorMap);
          return (
            <div
              key={`${course.stt}-${course.classCode}`}
              className="mobile-course-card"
              style={{
                background: darkMode ? 'rgba(255, 255, 255, 0.06)' : 'rgba(255, 255, 255, 0.56)',
                border: 'none',
                borderRadius: 20,
                boxShadow: darkMode
                  ? 'inset 0 1px 0 rgba(255, 255, 255, 0.14), 0 4px 14px rgba(0, 0, 0, 0.25)'
                  : 'inset 0 1px 0 rgba(255, 255, 255, 0.9), 0 4px 14px rgba(15, 23, 42, 0.05)',
              }}
              onClick={() =>
                onSelectSession({
                  course,
                  session: course.sessions[0] || null,
                })
              }
            >
              <div className="mobile-course-top">
                <div className="mobile-course-title" style={{ color: darkMode ? palette.darkText : palette.text }}>
                  <span
                    className="day-dot"
                    style={{
                      background: darkMode ? palette.darkBorder : palette.border,
                      flexShrink: 0,
                    }}
                  />
                  <span>{course.courseName}</span>
                </div>
                <span className="mobile-tc-badge">{course.credits} TC</span>
              </div>

              <div className="mobile-course-sub">
                <span>
                  {course.courseCode}
                  {course.classCode ? ` • ${course.classCode}` : ''}
                </span>
                {course.lecturer && <span>GV: {course.lecturer}</span>}
              </div>

              <div className="mobile-course-sessions">
                {course.sessions.map((s, i) => (
                  <div key={i} className="mobile-course-session-row" style={{ flexWrap: 'nowrap' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                        <strong>{s.day}</strong>
                        <span>
                          T{s.startPeriod}→{s.endPeriod}
                          {getSessionTimeRange(s) ? ` (${getSessionTimeRange(s)})` : ''}
                        </span>
                      </div>
                      {s.weekRange && (
                        <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)' }}>
                          Tuần: {s.weekRange}
                        </div>
                      )}
                    </div>
                    <span
                      className="room-badge"
                      style={{
                        flexShrink: 0,
                        background: darkMode ? `${palette.darkBorder}30` : `${palette.border}24`,
                        border: `1px solid ${darkMode ? palette.darkBorder : palette.border}44`,
                        color: darkMode ? palette.darkText : palette.text,
                      }}
                    >
                      {s.room || '—'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
        {courses.length === 0 && (
          <div className="mobile-empty-day">Không tìm thấy học phần phù hợp.</div>
        )}
      </div>

      {/* Desktop Liquid Glass List */}
      <div className="hidden flex-col gap-3 md:flex">
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '56px minmax(260px, 1.3fr) 72px 110px minmax(360px, 2fr)',
            gap: 14,
            padding: '4px 18px',
            fontSize: '0.78rem',
            fontWeight: 600,
            color: 'var(--text-muted)',
          }}
        >
          <span>STT</span>
          <span>Mã HP / Tên học phần / Giảng viên</span>
          <span>Số TC</span>
          <span>Mã lớp HP</span>
          <span>Lịch học (Thứ • Tiết • Phòng)</span>
        </div>

        {courses.map((course) => {
          const palette = getCourseColor(course.courseCode || course.courseName, colorMap);
          const textColor = darkMode ? palette.darkText : palette.text;
          return (
            <div
              key={`${course.stt}-${course.classCode}`}
              onClick={() =>
                onSelectSession({
                  course,
                  session: course.sessions[0] || null,
                })
              }
              style={{
                display: 'grid',
                gridTemplateColumns: '56px minmax(260px, 1.3fr) 72px 110px minmax(360px, 2fr)',
                gap: 14,
                alignItems: 'start',
                padding: '14px 18px',
                borderRadius: 20,
                cursor: 'pointer',
                background: darkMode ? 'rgba(255, 255, 255, 0.06)' : 'rgba(255, 255, 255, 0.56)',
                boxShadow: darkMode
                  ? 'inset 0 1px 0 rgba(255, 255, 255, 0.14), 0 4px 14px rgba(0, 0, 0, 0.25)'
                  : 'inset 0 1px 0 rgba(255, 255, 255, 0.9), 0 4px 14px rgba(15, 23, 42, 0.05)',
                transition: 'transform 0.15s ease, box-shadow 0.15s ease',
              }}
            >
              <div style={{ fontWeight: 700, color: textColor }}>
                {course.stt}
              </div>
              <div>
                <div style={{ fontWeight: 700, marginBottom: 3, color: textColor }}>
                  {course.courseCode} — {course.courseName}
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  GV: {course.lecturer || '—'}
                  {course.email ? ` • ${course.email}` : ''}
                </div>
              </div>
              <div style={{ fontWeight: 600 }}>
                {course.credits}
              </div>
              <div>
                <code style={{ fontSize: '0.8rem', opacity: 0.8 }}>{course.classCode}</code>
              </div>
              <div className="session-pill-list">
                {course.sessions.map((s, i) => (
                  <div
                    key={i}
                    className="session-pill"
                    style={{
                      background: darkMode ? 'rgba(255, 255, 255, 0.06)' : 'rgba(15, 23, 42, 0.04)',
                      border: 'none',
                    }}
                  >
                    <strong>{s.day}</strong>
                    <span>
                      Tiết {s.startPeriod}→{s.endPeriod}
                      {getSessionTimeRange(s) ? ` (${getSessionTimeRange(s)})` : ''}
                    </span>
                    <span
                      className="room-badge"
                      style={{
                        background: darkMode
                          ? `color-mix(in srgb, ${textColor} 16%, transparent)`
                          : palette.badge,
                        border: 'none',
                        color: textColor,
                      }}
                    >
                      {s.room || '—'}
                    </span>
                    {s.weekRange && (
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        {s.weekRange}
                      </span>
                    )}
                    {s.campus && (
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        • {s.campus}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          );
        })}

        {courses.length === 0 && (
          <div style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted)' }}>
            Không tìm thấy học phần phù hợp.
          </div>
        )}
      </div>
    </>
  );
}
