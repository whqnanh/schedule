import React, { useEffect } from 'react';
import {
  X,
  BookOpen,
  User,
  Mail,
  Hash,
  Award,
  Clock,
  MapPin,
} from 'lucide-react';
import { getSessionTimeRange } from '../utils/scheduleHelpers.js';
import { GlassButton, GlassLayer } from '@/components/liquid-glass';

export function CourseModal({ selection, onClose }) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  if (!selection) return null;
  const { course } = selection;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        data-glass-host=""
        className="modal-card"
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
        style={{
          position: 'relative',
          background: 'transparent',
          border: 'none',
          boxShadow: 'none',
          borderRadius: 28,
        }}
      >
        <GlassLayer material="clear" surface="liquid" swell={false} pull={false} />
        <div className="modal-header" style={{ position: 'relative', zIndex: 1, borderBottom: 'none' }}>
          <div>
            <div style={{ fontSize: '0.78rem', color: 'var(--primary)', fontWeight: 700 }}>
              {course.courseCode}
            </div>
            <h3>{course.courseName}</h3>
          </div>
          <GlassButton
            size="sm"
            className="h-8 w-8 p-0"
            onClick={onClose}
            aria-label="Đóng"
            icon={<X size={16} />}
          />
        </div>

        <div className="modal-body" style={{ position: 'relative', zIndex: 1 }}>
          <div className="detail-row">
            <Hash size={16} />
            <span>
              Mã lớp học phần: <strong>{course.classCode || '—'}</strong>
            </span>
          </div>
          <div className="detail-row">
            <Award size={16} />
            <span>
              Số tín chỉ: <strong>{course.credits}</strong>
            </span>
          </div>
          <div className="detail-row">
            <User size={16} />
            <span>
              Giảng viên: <strong>{course.lecturer || '—'}</strong>
            </span>
          </div>
          {course.email && (
            <div className="detail-row">
              <Mail size={16} />
              <a href={`mailto:${course.email}`}>{course.email}</a>
            </div>
          )}

          <div className="modal-sessions" style={{ borderTop: 'none' }}>
            <div style={{ fontWeight: 600, fontSize: '0.84rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 6 }}>
              <BookOpen size={15} />
              Các buổi học trong tuần ({course.sessions.length})
            </div>
            {course.sessions.map((s, idx) => (
              <div
                key={idx}
                className="modal-session-item"
                style={{
                  position: 'relative',
                  flexDirection: 'column',
                  alignItems: 'stretch',
                }}
              >
                <div style={{ position: 'relative', zIndex: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Clock size={15} style={{ color: 'var(--primary)' }} />
                    <strong>{s.day}</strong>
                    <span>
                      Tiết {s.startPeriod}→{s.endPeriod}
                      {getSessionTimeRange(s) ? ` (${getSessionTimeRange(s)})` : ''}
                    </span>
                  </div>
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontWeight: 700 }}>
                    <MapPin size={14} style={{ color: 'var(--text-muted)' }} />
                    <span>{s.room || '—'}</span>
                  </div>
                </div>
                {(s.weekRange || s.campus || s.address) && (
                  <div style={{ position: 'relative', zIndex: 1, fontSize: '0.78rem', color: 'var(--text-muted)', paddingLeft: 23, display: 'flex', flexDirection: 'column', gap: 2 }}>
                    {s.weekRange && <span>Tuần: <strong>{s.weekRange}</strong></span>}
                    {s.campus && <span>Địa điểm: {s.campus}</span>}
                    {s.address && <span>Địa chỉ: {s.address}</span>}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
