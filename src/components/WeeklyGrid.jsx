import React, { useEffect, useMemo, useRef, useState } from 'react';
import { DAYS_OF_WEEK } from '../utils/pdfParser.js';
import { GlassLayer, GlassLens } from '@/components/liquid-glass';
import { SegmentedControl, SegmentedControlItem } from '@ui-sdk/react/segmented-control';
import {
  PERIOD_TIMES,
  buildCourseColorMap,
  formatCompactWeekRange,
  formatShortDate,
  getCourseColor,
  getSessionTimeRange,
  getTodayDayIndex,
  layoutDaySessions,
} from '../utils/scheduleHelpers.js';

const ROW_HEIGHT = 50; 
const PERIODS = Array.from({ length: 15 }, (_, i) => i + 1);

export function WeeklyGrid({
  courses,
  darkMode,
  selectedWeek,
  todayJumpKey = 0,
  onPrevWeek,
  onNextWeek,
  onSelectSession,
}) {
  const todayIndex = getTodayDayIndex();
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const dayMap = useMemo(
    () => layoutDaySessions(courses, selectedWeek),
    [courses, selectedWeek]
  );

  const colorMap = useMemo(() => buildCourseColorMap(courses), [courses]);

  const isCurrentWeek = Boolean(
    selectedWeek && today >= selectedWeek.monday && today <= selectedWeek.sunday
  );
  const defaultMobileDay = isCurrentWeek ? todayIndex : 1; 

  const [mobileDay, setMobileDay] = useState(defaultMobileDay);
  const initializedRef = useRef(false);

  useEffect(() => {
    if (!selectedWeek) return;
    if (!initializedRef.current) {
      initializedRef.current = true;
      setMobileDay(defaultMobileDay);
    }
  }, [selectedWeek, defaultMobileDay]);

  useEffect(() => {
    if (todayJumpKey > 0) {
      setMobileDay(defaultMobileDay);
    }
  }, [todayJumpKey, defaultMobileDay]);

  const mobileEvents = dayMap.get(mobileDay) || [];
  const touchStartRef = useRef(null);

  const handleTouchStart = (e) => {
    const t = e.touches?.[0];
    if (t) {
      touchStartRef.current = { x: t.clientX, y: t.clientY };
    }
  };

  const handleTouchEnd = (e) => {
    const start = touchStartRef.current;
    const t = e.changedTouches?.[0];
    touchStartRef.current = null;
    if (!start || !t) return;
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      if (dx < 0) onNextWeek?.();
      else onPrevWeek?.();
    }
  };

  return (
    <>

      <div
        className="mobile-schedule"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <SegmentedControl
          aria-label="Chọn ngày trong tuần"
          value={String(mobileDay)}
          onValueChange={(next) => {
            if (next !== null) setMobileDay(Number(next));
          }}
          orientation="horizontal"
          data-glass-host=""
          className="relative isolate mb-3 grid w-full grid-cols-7 gap-1 rounded-[22px] bg-black/[0.05] p-1 dark:bg-white/[0.08]"
        >
          <GlassLens value={String(mobileDay)} orientation="horizontal" surface="liquid" />
          {DAYS_OF_WEEK.map((d) => {
            let colDate = null;
            let isToday = d.index === todayIndex;
            if (selectedWeek) {
              colDate = new Date(selectedWeek.monday);
              colDate.setDate(colDate.getDate() + (d.index - 1));
              colDate.setHours(0, 0, 0, 0);
              isToday = colDate.getTime() === today.getTime();
            }
            const dayEvents = dayMap.get(d.index) || [];
            const isSelected = mobileDay === d.index;

            return (
              <SegmentedControlItem
                key={d.index}
                value={String(d.index)}
                className={`relative flex cursor-pointer flex-col items-center justify-center gap-0.5 rounded-[18px] px-0.5 py-2 transition-colors duration-200 outline-none select-none [[data-glass-moving]_&]:transition-none focus-visible:ring-2 focus-visible:ring-[#3291FF] ${
                  isSelected
                    ? 'text-neutral-900 dark:text-white'
                    : isToday
                    ? 'text-blue-600 dark:text-blue-400'
                    : 'text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white'
                }`}
              >
                {isSelected && (
                  <span
                    aria-hidden="true"
                    data-glass-highlight=""
                    className="absolute inset-0 rounded-[18px] bg-white shadow-sm dark:bg-neutral-700 [[data-glass-moving]_&]:opacity-0"
                  />
                )}
                <span className="relative z-20 text-[13px] font-bold leading-tight">{d.short}</span>
                {colDate && (
                  <span className="relative z-20 text-[10.5px] leading-tight opacity-80">
                    {formatShortDate(colDate)}
                  </span>
                )}
                <div className="relative z-30 mt-1 flex min-h-[5px] flex-wrap items-center justify-center gap-[3px]">
                  {dayEvents.map((ev) => {
                    const p = getCourseColor(ev.course.courseCode || ev.course.courseName, colorMap);
                    return (
                      <span
                        key={ev.id}
                        className="size-[5px] rounded-full"
                        style={{
                          background: darkMode ? p.darkBorder : p.border,
                        }}
                      />
                    );
                  })}
                </div>
              </SegmentedControlItem>
            );
          })}
        </SegmentedControl>

        <div className="mobile-day-list">
          {mobileEvents.length === 0 ? (
            <div className="mobile-empty-day">
              Không có lịch học vào {DAYS_OF_WEEK.find((d) => d.index === mobileDay)?.label}
            </div>
          ) : (
            mobileEvents.map((ev) => {
              const { course, session } = ev;
              const palette = getCourseColor(course.courseCode || course.courseName, colorMap);
              const bg = darkMode ? palette.darkBg : palette.bg;
              const borderColor = darkMode ? palette.darkBorder : palette.border;
              const textColor = darkMode ? palette.darkText : palette.text;

              return (
                <div
                  key={ev.id}
                  className="mobile-session-card"
                  style={{
                    background: bg,
                    borderColor: darkMode ? `${borderColor}66` : `${borderColor}88`,
                    color: textColor,
                  }}
                  onClick={() => onSelectSession({ course, session })}
                >
                  <div className="session-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                    <div className="session-title" style={{ fontSize: '0.96rem' }}>
                      {course.courseName}
                    </div>
                    <span
                      className="room-badge"
                      style={{
                        background: darkMode
                          ? `${palette.darkBorder}30`
                          : `${palette.border}24`,
                        border: `1px solid ${darkMode ? palette.darkBorder : palette.border}44`,
                        color: textColor,
                      }}
                    >
                      {session.room || '—'}
                    </span>
                  </div>

                  <div className="session-details" style={{ margin: '6px 0' }}>
                    {course.lecturer && (
                      <div className="session-detail-line">
                        <span className="detail-label">GV:</span>{' '}
                        <strong className="detail-strong">{course.lecturer}</strong>
                      </div>
                    )}
                    {session.campus && (
                      <div className="session-detail-line">
                        <span className="detail-label">Cơ sở:</span>{' '}
                        <strong className="detail-strong">{session.campus}</strong>
                      </div>
                    )}
                    {session.address &&
                      session.address.toLowerCase() !== (session.campus || '').toLowerCase() && (
                        <div className="session-detail-line session-detail-address">
                          {session.address}
                        </div>
                      )}
                  </div>

                  <div className="session-meta">
                    <span>
                      Tiết {session.startPeriod}→{session.endPeriod}
                      {getSessionTimeRange(session)
                        ? ` (${getSessionTimeRange(session)})`
                        : ''}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Desktop 7-Column Weekly Grid */}
      <div className="grid-wrapper desktop-schedule">
      <div className="schedule-grid">
        {/* Header Row */}
        <div className="grid-header-cell">Tiết</div>
        {DAYS_OF_WEEK.map((d) => {
          let colDate = null;
          let isToday = d.index === todayIndex;
          if (selectedWeek) {
            colDate = new Date(selectedWeek.monday);
            colDate.setDate(colDate.getDate() + (d.index - 1));
            colDate.setHours(0, 0, 0, 0);
            isToday = colDate.getTime() === today.getTime();
          }
          return (
            <div
              key={d.index}
              className={`grid-header-cell ${isToday ? 'today' : ''}`}
            >
              <div>
                <span>{d.label}</span>
              </div>
              {colDate && (
                <div
                  className="grid-header-date"
                  style={{
                    fontSize: '0.72rem',
                    fontWeight: 500,
                    marginTop: 2,
                  }}
                >
                  {formatShortDate(colDate)}
                </div>
              )}
              {(dayMap.get(d.index) || []).length > 0 && (
                <div className="day-dots-row">
                  {(dayMap.get(d.index) || []).map((ev) => {
                    const p = getCourseColor(ev.course.courseCode || ev.course.courseName, colorMap);
                    return (
                      <span
                        key={ev.id}
                        className="day-dot"
                        style={{
                          background: darkMode ? p.darkBorder : p.border,
                        }}
                      />
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}

        {/* Time Axis */}
        <div className="time-column">
          {PERIODS.map((p) => {
            const info = PERIOD_TIMES[p];
            const isShiftEnd = p === 5 || p === 10;
            return (
              <div
                key={p}
                className={`period-slot-label ${isShiftEnd ? 'shift-end' : ''}`}
              >
                <span className="period-num">Tiết {p}</span>
                <span className="period-time">{info?.start}</span>
              </div>
            );
          })}
        </div>

        {/* 7 Day Columns */}
        {DAYS_OF_WEEK.map((d) => {
          const events = dayMap.get(d.index) || [];

          return (
            <div key={d.index} className="day-column">
              {PERIODS.map((p) => (
                <div
                  key={p}
                  className={`day-bg-cell ${p === 5 || p === 10 ? 'shift-end' : ''}`}
                />
              ))}

              {events.map((ev) => {
                const { course, session, lane = 0, totalLanes = 1 } = ev;
                const span = Math.max(1, session.endPeriod - session.startPeriod + 1);
                const top = (session.startPeriod - 1) * ROW_HEIGHT + 3;
                const height = span * ROW_HEIGHT - 6;

                const widthPct = 100 / totalLanes;
                const leftPct = lane * widthPct;

                const palette = getCourseColor(course.courseCode || course.courseName, colorMap);
                const bg = darkMode ? palette.darkBg : palette.bg;
                const borderColor = darkMode ? palette.darkBorder : palette.border;
                const textColor = darkMode ? palette.darkText : palette.text;
                const isCompact = span <= 2 && totalLanes > 1;
                const isNarrow = totalLanes > 1;

                return (
                  <div
                    key={ev.id}
                    data-glass-host=""
                    className={`session-card ${isCompact ? 'compact' : ''} ${isNarrow ? 'narrow' : ''}`}
                    style={{
                      top: `${top}px`,
                      height: `${height}px`,
                      left: `calc(${leftPct}% + 3px)`,
                      width: `calc(${widthPct}% - 6px)`,
                      color: textColor,
                      border: 'none',
                    }}
                    onClick={() => onSelectSession({ course, session })}
                  >
                    <GlassLayer material="clear" surface="liquid" swell={false} pull={false} />
                    <div className="session-header">
                      <div className="session-title">{course.courseName}</div>
                      <div style={{ marginTop: 4 }}>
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
                          {session.room || '—'}
                        </span>
                      </div>
                      {!selectedWeek && session.weekRange && !isCompact && (
                        <div className="session-code" style={{ opacity: 0.78, marginTop: 4 }}>
                          {formatCompactWeekRange(session.weekRange)}
                        </div>
                      )}
                    </div>

                    {!isCompact && (
                      <div className="session-details">
                        {course.lecturer && (
                          <div className="session-detail-line">
                            <span className="detail-label">GV:</span>{' '}
                            <strong className="detail-strong">{course.lecturer}</strong>
                          </div>
                        )}
                        {session.campus && (
                          <div className="session-detail-line">
                            <span className="detail-label">Cơ sở:</span>{' '}
                            <strong className="detail-strong">{session.campus}</strong>
                          </div>
                        )}
                        {span >= 4 &&
                          !isNarrow &&
                          session.address &&
                          session.address.toLowerCase() !== (session.campus || '').toLowerCase() && (
                            <div className="session-detail-line session-detail-address">
                              {session.address}
                            </div>
                          )}
                      </div>
                    )}

                    <div className="session-meta">
                      <span>
                        T{session.startPeriod}→{session.endPeriod}
                        {!isCompact && getSessionTimeRange(session)
                          ? ` (${getSessionTimeRange(session)})`
                          : ''}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>
      </div>
    </>
  );
}
