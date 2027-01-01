import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  parseCourseInfo,
  normalizeDay,
  parsePagesTextItems,
} from '../src/utils/pdfParser.js';

describe('parseCourseInfo', () => {
  it('parses standard VHU course string with email', () => {
    const res = parseCourseInfo(
      'INT440710-Lập trình web-Nguyễn Quang Tấn (Email: tannq@vhu.edu.vn)'
    );
    assert.equal(res.courseCode, 'INT440710');
    assert.equal(res.courseName, 'Lập trình web');
    assert.equal(res.lecturer, 'Nguyễn Quang Tấn');
    assert.equal(res.email, 'tannq@vhu.edu.vn');
  });

  it('handles replacement character U+FFFD from PDF OCR/font', () => {
    const res = parseCourseInfo(
      'INT440711-Lập trình web\uFFFDNguyễn Quang Tấn (Email: tannq@vhu.edu.vn)'
    );
    assert.equal(res.courseCode, 'INT440711');
    assert.equal(res.courseName, 'Lập trình web');
    assert.equal(res.lecturer, 'Nguyễn Quang Tấn');
    assert.equal(res.email, 'tannq@vhu.edu.vn');
  });

  it('handles empty (Email: ) cleanly', () => {
    const res = parseCourseInfo(
      'PHT10705-GDTC 2 - Bóng đá cơ bản-Nguyễn Phương Lâm (Email: )'
    );
    assert.equal(res.courseCode, 'PHT10705');
    assert.equal(res.courseName, 'GDTC 2 - Bóng đá cơ bản');
    assert.equal(res.lecturer, 'Nguyễn Phương Lâm');
    assert.equal(res.email, '');
  });
});

describe('normalizeDay', () => {
  it('normalizes Vietnamese weekdays', () => {
    assert.deepEqual(normalizeDay('Thứ\nHai'), { day: 'Thứ Hai', dayIndex: 1 });
    assert.deepEqual(normalizeDay('Thứ Tư'), { day: 'Thứ Tư', dayIndex: 3 });
    assert.deepEqual(normalizeDay('Chủ Nhật'), { day: 'Chủ Nhật', dayIndex: 7 });
  });
});

describe('parsePagesTextItems', () => {
  const makeHeader = (topY = 720) => [
    { str: 'STT', x: 68, y: topY - 12, width: 18, height: 10 },
    { str: 'Mã lớp học phần/Tên học', x: 110, y: topY - 5, width: 120, height: 10 },
    { str: 'phần', x: 160, y: topY - 18, width: 25, height: 10 },
    { str: 'Số', x: 263, y: topY - 5, width: 14, height: 10 },
    { str: 'TC', x: 263, y: topY - 18, width: 14, height: 10 },
    { str: 'Mã lớp', x: 305, y: topY - 5, width: 35, height: 10 },
    { str: 'học phần', x: 300, y: topY - 18, width: 42, height: 10 },
    { str: 'Thứ', x: 375, y: topY - 12, width: 20, height: 10 },
    { str: 'Tiết(giờ', x: 420, y: topY, width: 35, height: 10 },
    { str: 'bắt', x: 428, y: topY - 12, width: 16, height: 10 },
    { str: 'đầu)', x: 426, y: topY - 24, width: 22, height: 10 },
    { str: 'Phòng', x: 485, y: topY - 5, width: 30, height: 10 },
    { str: 'học', x: 490, y: topY - 18, width: 18, height: 10 },
  ];

  it('parses multi-page VHU table with multi-session rows and page-break continuation', () => {
    const page1 = [
      // Page title noise
      { str: '11/28/26, 6:53 PM', x: 30, y: 770, width: 80, height: 8 },
      { str: 'Thời khóa biểu', x: 280, y: 770, width: 60, height: 8 },
      ...makeHeader(720),

      // Row 1
      { str: 'INT440710-Lập trình web-', x: 105, y: 665, width: 120, height: 10 },
      { str: 'Nguyễn Quang Tấn (Email:', x: 105, y: 652, width: 120, height: 10 },
      { str: 'tannq@vhu.edu.vn)', x: 105, y: 639, width: 90, height: 10 },
      { str: '1', x: 72, y: 652, width: 6, height: 10 },
      { str: '3', x: 267, y: 652, width: 6, height: 10 },
      { str: '241A01072', x: 298, y: 652, width: 50, height: 10 },
      { str: 'Thứ', x: 375, y: 658, width: 18, height: 10 },
      { str: 'Hai', x: 375, y: 645, width: 18, height: 10 },
      { str: '6->10', x: 422, y: 658, width: 28, height: 10 },
      { str: '(12h30)', x: 418, y: 645, width: 36, height: 10 },
      { str: 'DPH014', x: 482, y: 652, width: 38, height: 10 },

      // Row 2 (2 sessions)
      { str: 'INT440401-Lập trình C++', x: 105, y: 605, width: 120, height: 10 },
      { str: 'nâng cao-Nguyễn Minh', x: 105, y: 592, width: 110, height: 10 },
      { str: 'Thi (Email:', x: 105, y: 579, width: 50, height: 10 },
      { str: 'thinm@vhu.edu.vn)', x: 105, y: 566, width: 90, height: 10 },
      { str: '2', x: 72, y: 585, width: 6, height: 10 },
      { str: '3', x: 267, y: 585, width: 6, height: 10 },
      { str: '241A0108', x: 300, y: 585, width: 45, height: 10 },
      // Session 2a
      { str: 'Thứ', x: 375, y: 612, width: 18, height: 10 },
      { str: 'Ba', x: 375, y: 599, width: 15, height: 10 },
      { str: '11->12', x: 420, y: 612, width: 32, height: 10 },
      { str: '(17h00)', x: 418, y: 599, width: 36, height: 10 },
      { str: 'KPH003', x: 482, y: 605, width: 38, height: 10 },
      // Session 2b
      { str: 'Thứ', x: 375, y: 572, width: 18, height: 10 },
      { str: 'Ba', x: 375, y: 559, width: 15, height: 10 },
      { str: '11->14', x: 420, y: 572, width: 32, height: 10 },
      { str: '(17h00)', x: 418, y: 559, width: 36, height: 10 },
      { str: 'KPH003', x: 482, y: 565, width: 38, height: 10 },

      // Row 6 (split across page break!)
      { str: 'NAS30605-Toán rời rạc và', x: 105, y: 120, width: 120, height: 10 },
      { str: 'lý thuyết đồ thị-Lương', x: 105, y: 107, width: 110, height: 10 },
      { str: '6', x: 72, y: 113, width: 6, height: 10 },
      { str: '2', x: 267, y: 113, width: 6, height: 10 },
      { str: '251A01084', x: 298, y: 113, width: 50, height: 10 },
      { str: 'Thứ', x: 375, y: 120, width: 18, height: 10 },
      { str: 'Năm', x: 375, y: 107, width: 20, height: 10 },
      { str: '6->10', x: 422, y: 120, width: 28, height: 10 },
      { str: '(12h30)', x: 418, y: 107, width: 36, height: 10 },
      { str: 'QPH201', x: 482, y: 113, width: 38, height: 10 },

      // Footer noise
      { str: 'https://portal.vhu.edu.vn/student/schedules', x: 30, y: 25, width: 180, height: 8 },
      { str: '1/2', x: 550, y: 25, width: 15, height: 8 },
    ];

    const page2 = [
      ...makeHeader(720),
      // Continuation of Row 6
      { str: 'Thái Hiền (Email:', x: 105, y: 675, width: 85, height: 10 },
      { str: 'hienlt@vhu.edu.vn)', x: 105, y: 662, width: 90, height: 10 },

      // Row 9 (2 sessions: TTN4 & ONLINE 45)
      { str: 'POL10912-Tư tưởng Hồ', x: 105, y: 620, width: 115, height: 10 },
      { str: 'Chí Minh-Dương Đức', x: 105, y: 607, width: 110, height: 10 },
      { str: 'Hưng (Email:', x: 105, y: 594, width: 60, height: 10 },
      { str: 'hungdd@vhu.edu.vn)', x: 105, y: 581, width: 95, height: 10 },
      { str: '9', x: 72, y: 600, width: 6, height: 10 },
      { str: '2', x: 267, y: 600, width: 6, height: 10 },
      { str: '241A4301', x: 300, y: 600, width: 45, height: 10 },
      // Session 9a
      { str: 'Thứ', x: 375, y: 626, width: 18, height: 10 },
      { str: 'Bảy', x: 375, y: 613, width: 18, height: 10 },
      { str: '2->3', x: 424, y: 626, width: 24, height: 10 },
      { str: '(08h00)', x: 418, y: 613, width: 36, height: 10 },
      { str: 'TTN4', x: 482, y: 620, width: 25, height: 10 },
      // Session 9b
      { str: 'Thứ', x: 375, y: 586, width: 18, height: 10 },
      { str: 'Bảy', x: 375, y: 573, width: 18, height: 10 },
      { str: '2->5', x: 424, y: 586, width: 24, height: 10 },
      { str: '(08h00)', x: 418, y: 573, width: 36, height: 10 },
      { str: 'ONLINE', x: 482, y: 586, width: 38, height: 10 },
      { str: '45', x: 482, y: 573, width: 12, height: 10 },
    ];

    const courses = parsePagesTextItems([page1, page2]);
    assert.equal(courses.length, 4);

    // Row 1
    assert.equal(courses[0].stt, 1);
    assert.equal(courses[0].courseCode, 'INT440710');
    assert.equal(courses[0].credits, 3);
    assert.equal(courses[0].sessions.length, 1);
    assert.equal(courses[0].sessions[0].dayIndex, 1);
    assert.equal(courses[0].sessions[0].room, 'DPH014');

    // Row 2
    assert.equal(courses[1].stt, 2);
    assert.equal(courses[1].sessions.length, 2);
    assert.equal(courses[1].sessions[0].startPeriod, 11);
    assert.equal(courses[1].sessions[0].endPeriod, 12);
    assert.equal(courses[1].sessions[1].endPeriod, 14);

    // Row 6 (merged lecturer + email from page 2!)
    assert.equal(courses[2].stt, 6);
    assert.equal(courses[2].courseCode, 'NAS30605');
    assert.equal(courses[2].lecturer, 'Lương Thái Hiền');
    assert.equal(courses[2].email, 'hienlt@vhu.edu.vn');
    assert.equal(courses[2].sessions[0].day, 'Thứ Năm');

    // Row 9
    assert.equal(courses[3].stt, 9);
    assert.equal(courses[3].sessions.length, 2);
    assert.equal(courses[3].sessions[0].room, 'TTN4');
    assert.equal(courses[3].sessions[1].room, 'ONLINE 45');
  });

  it('parses 10-column landscape VHU table with Tuần, Phòng/địa điểm, Địa chỉ', () => {
    const topY = 520;
    const page1 = [
      { str: 'STT', x: 65, y: topY - 12, width: 18, height: 10 },
      { str: 'Mã lớp học phần/Tên', x: 105, y: topY - 5, width: 95, height: 10 },
      { str: 'học phần', x: 130, y: topY - 18, width: 45, height: 10 },
      { str: 'Số', x: 215, y: topY - 5, width: 14, height: 10 },
      { str: 'TC', x: 215, y: topY - 18, width: 14, height: 10 },
      { str: 'Mã lớp', x: 250, y: topY - 5, width: 32, height: 10 },
      { str: 'học phần', x: 246, y: topY - 18, width: 40, height: 10 },
      { str: 'Thứ', x: 300, y: topY - 12, width: 20, height: 10 },
      { str: 'Tiết(giờ', x: 335, y: topY, width: 32, height: 10 },
      { str: 'bắt', x: 342, y: topY - 12, width: 16, height: 10 },
      { str: 'đầu)', x: 340, y: topY - 24, width: 20, height: 10 },
      { str: 'Phòng học', x: 385, y: topY - 12, width: 48, height: 10 },
      { str: 'Tuần', x: 455, y: topY - 12, width: 25, height: 10 },
      { str: 'Phòng/địa', x: 520, y: topY - 5, width: 45, height: 10 },
      { str: 'điểm', x: 530, y: topY - 18, width: 25, height: 10 },
      { str: 'Địa chỉ', x: 610, y: topY - 12, width: 32, height: 10 },

      // Row 1
      { str: '1', x: 70, y: 450, width: 6, height: 10 },
      { str: 'INT424102-Lập trình', x: 100, y: 465, width: 90, height: 10 },
      { str: 'web nâng cao-Cao', x: 100, y: 452, width: 85, height: 10 },
      { str: 'Hoàng Khải (Email:', x: 100, y: 439, width: 80, height: 10 },
      { str: 'thskhai@gmail.com)', x: 100, y: 426, width: 85, height: 10 },
      { str: '3', x: 218, y: 450, width: 6, height: 10 },
      { str: '221A2901', x: 248, y: 450, width: 45, height: 10 },
      { str: 'Thứ', x: 300, y: 456, width: 18, height: 10 },
      { str: 'Hai', x: 300, y: 443, width: 18, height: 10 },
      { str: '1->5', x: 338, y: 456, width: 24, height: 10 },
      { str: '(07h15)', x: 335, y: 443, width: 32, height: 10 },
      { str: 'CĐMT403', x: 388, y: 450, width: 42, height: 10 },
      { str: '11/01/2027-', x: 450, y: 456, width: 48, height: 10 },
      { str: '>01/03/2027)', x: 450, y: 443, width: 52, height: 10 },
      { str: 'Cơ sở Cao đẳng', x: 515, y: 456, width: 65, height: 10 },
      { str: 'Kiến trúc Xây dựng', x: 515, y: 443, width: 70, height: 10 },
      { str: 'Khu 11A, đường', x: 605, y: 456, width: 65, height: 10 },
      { str: 'Nguyễn Văn Linh', x: 605, y: 443, width: 70, height: 10 },
    ];

    const courses = parsePagesTextItems([page1]);
    assert.equal(courses.length, 1);
    assert.equal(courses[0].courseCode, 'INT424102');
    assert.equal(courses[0].sessions[0].room, 'CĐMT403');
    assert.equal(courses[0].sessions[0].weekRange, '11/01/2027 → 01/03/2027');
    assert.equal(courses[0].sessions[0].campus, 'Cơ sở Cao đẳng Kiến trúc Xây dựng');
    assert.equal(courses[0].sessions[0].address, 'Khu 11A, đường Nguyễn Văn Linh');
  });

  it('preserves top sub-row of first course on page 2 when Col 1 is vertically centered', () => {
    const topY = 520;
    const make10ColHeader = () => [
      { str: 'STT', x: 65, y: topY - 12, width: 18, height: 10 },
      { str: 'Mã lớp học phần/Tên', x: 105, y: topY - 5, width: 95, height: 10 },
      { str: 'học phần', x: 130, y: topY - 18, width: 45, height: 10 },
      { str: 'Số', x: 215, y: topY - 5, width: 14, height: 10 },
      { str: 'TC', x: 215, y: topY - 18, width: 14, height: 10 },
      { str: 'Mã lớp', x: 250, y: topY - 5, width: 32, height: 10 },
      { str: 'học phần', x: 246, y: topY - 18, width: 40, height: 10 },
      { str: 'Thứ', x: 300, y: topY - 12, width: 20, height: 10 },
      { str: 'Tiết(giờ', x: 335, y: topY, width: 32, height: 10 },
      { str: 'bắt', x: 342, y: topY - 12, width: 16, height: 10 },
      { str: 'đầu)', x: 340, y: topY - 24, width: 20, height: 10 },
      { str: 'Phòng học', x: 385, y: topY - 12, width: 48, height: 10 },
      { str: 'Tuần', x: 455, y: topY - 12, width: 25, height: 10 },
      { str: 'Phòng/địa', x: 520, y: topY - 5, width: 45, height: 10 },
      { str: 'điểm', x: 530, y: topY - 18, width: 25, height: 10 },
      { str: 'Địa chỉ', x: 610, y: topY - 12, width: 32, height: 10 },
    ];

    const page1 = [
      ...make10ColHeader(),
      { str: '4', x: 70, y: 440, width: 6, height: 10 },
      { str: 'PHT10705-GDTC 2-Lâm (Email: )', x: 100, y: 440, width: 100, height: 10 },
      { str: '1', x: 218, y: 440, width: 6, height: 10 },
      { str: 'Thứ Tư', x: 300, y: 440, width: 30, height: 10 },
      { str: '1->5 (07h15)', x: 335, y: 440, width: 40, height: 10 },
      { str: 'GDTC_HEC01', x: 385, y: 440, width: 50, height: 10 },
      { str: '06/01/2027->24/02/2027)', x: 450, y: 440, width: 60, height: 10 },
    ];

    // Page 2 starts with STT 5 (2 sub-rows), Col 1 vertically centered BELOW sub-row 1!
    const page2 = [
      ...make10ColHeader(),
      { str: '5', x: 70, y: 430, width: 6, height: 10 },
      { str: 'INT472102-Phát triển mã nguồn mở-Nhật (Email: nhat@vhu.edu.vn)', x: 100, y: 430, width: 100, height: 10 },
      { str: '3', x: 218, y: 430, width: 6, height: 10 },
      { str: '221A2902', x: 248, y: 430, width: 45, height: 10 },
      // Sub-row 1 (higher than Col 1!)
      { str: 'Thứ Năm', x: 300, y: 462, width: 35, height: 10 },
      { str: '2->3 (08h00)', x: 335, y: 462, width: 40, height: 10 },
      { str: 'ONLINE 51', x: 385, y: 462, width: 45, height: 10 },
      { str: '18/03/2027->18/03/2027)', x: 450, y: 462, width: 60, height: 10 },
      // Sub-row 2 (lower than Col 1!)
      { str: 'Thứ Năm', x: 300, y: 402, width: 35, height: 10 },
      { str: '2->5 (08h00)', x: 335, y: 402, width: 40, height: 10 },
      { str: 'ONLINE 51', x: 385, y: 402, width: 45, height: 10 },
      { str: '14/01/2027->11/03/2027)', x: 450, y: 402, width: 60, height: 10 },
    ];

    const courses = parsePagesTextItems([page1, page2]);
    assert.equal(courses.length, 2);
    assert.equal(courses[1].courseCode, 'INT472102');
    assert.equal(courses[1].sessions.length, 2);
    assert.equal(courses[1].sessions[0].endPeriod, 3);
    assert.equal(courses[1].sessions[1].endPeriod, 5);
  });

  it('merges split-glyph PDF items (e.g. iOS Safari PDF) without extra spaces', () => {
    const topY = 520;
    const page1 = [
      { str: 'STT', x: 65, y: topY - 12, width: 18, height: 10 },
      { str: 'Mã', x: 105, y: topY - 5, width: 14, height: 10 },
      { str: 'lớp', x: 121, y: topY - 5, width: 14, height: 10 },
      { str: 'học', x: 137, y: topY - 5, width: 16, height: 10 },
      { str: 'phần/', x: 155, y: topY - 5, width: 22, height: 10 },
      { str: 'Tên', x: 179, y: topY - 5, width: 16, height: 10 },
      { str: 'học', x: 130, y: topY - 18, width: 16, height: 10 },
      { str: 'phần', x: 148, y: topY - 18, width: 20, height: 10 },
      { str: 'Số', x: 215, y: topY - 5, width: 14, height: 10 },
      { str: 'TC', x: 215, y: topY - 18, width: 14, height: 10 },
      { str: 'Mã', x: 250, y: topY - 5, width: 14, height: 10 },
      { str: 'lớp', x: 266, y: topY - 5, width: 14, height: 10 },
      { str: 'Thứ', x: 300, y: topY - 12, width: 20, height: 10 },
      { str: 'Tiết(giờ', x: 335, y: topY, width: 32, height: 10 },
      { str: 'Phòng', x: 385, y: topY - 12, width: 28, height: 10 },
      { str: 'học', x: 415, y: topY - 12, width: 18, height: 10 },
      { str: 'Tuần', x: 455, y: topY - 12, width: 25, height: 10 },

      // Row 1 with split glyphs: "Th" + "ứ" -> "Thứ", "L" + "ập" -> "Lập"
      { str: '1', x: 70, y: 450, width: 6, height: 10 },
      { str: 'INT424102-', x: 100, y: 456, width: 45, height: 10 },
      { str: 'L', x: 145, y: 456, width: 5, height: 10 },
      { str: 'ập', x: 150.2, y: 456, width: 11, height: 10 },
      { str: 'trình', x: 164, y: 456, width: 20, height: 10 },
      { str: 'web-Cao', x: 100, y: 443, width: 40, height: 10 },
      { str: 'Khải', x: 143, y: 443, width: 20, height: 10 },
      { str: '3', x: 218, y: 450, width: 6, height: 10 },
      { str: '221A2901', x: 248, y: 450, width: 45, height: 10 },
      { str: 'Th', x: 300, y: 456, width: 11, height: 10 },
      { str: 'ứ', x: 311.2, y: 456, width: 6, height: 10 },
      { str: 'Hai', x: 300, y: 443, width: 18, height: 10 },
      { str: '1->5', x: 338, y: 456, width: 24, height: 10 },
      { str: '(07h15)', x: 335, y: 443, width: 32, height: 10 },
      { str: 'CĐMT403', x: 388, y: 450, width: 42, height: 10 },
      { str: '11/01/2027->01/03/2027)', x: 450, y: 450, width: 60, height: 10 },
    ];

    const courses = parsePagesTextItems([page1]);
    assert.equal(courses.length, 1);
    assert.equal(courses[0].courseCode, 'INT424102');
    assert.equal(courses[0].courseName, 'Lập trình web');
    assert.equal(courses[0].lecturer, 'Cao Khải');
    assert.equal(courses[0].sessions[0].day, 'Thứ Hai');
    assert.equal(courses[0].sessions[0].dayIndex, 1);
    assert.equal(courses[0].sessions[0].room, 'CĐMT403');
    assert.equal(courses[0].sessions[0].weekRange, '11/01/2027 → 01/03/2027');
  });

  it('stitches an orphan course block split across a page break (course code on page 1, STT on page 2)', () => {
    const topY = 520;
    const make10ColHeader = () => [
      { str: 'STT', x: 65, y: topY - 12, width: 18, height: 10 },
      { str: 'Mã lớp học phần/Tên', x: 105, y: topY - 5, width: 95, height: 10 },
      { str: 'học phần', x: 130, y: topY - 18, width: 45, height: 10 },
      { str: 'Số', x: 215, y: topY - 5, width: 14, height: 10 },
      { str: 'TC', x: 215, y: topY - 18, width: 14, height: 10 },
      { str: 'Mã lớp', x: 250, y: topY - 5, width: 32, height: 10 },
      { str: 'học phần', x: 246, y: topY - 18, width: 40, height: 10 },
      { str: 'Thứ', x: 300, y: topY - 12, width: 20, height: 10 },
      { str: 'Tiết(giờ', x: 335, y: topY, width: 32, height: 10 },
      { str: 'bắt', x: 342, y: topY - 12, width: 16, height: 10 },
      { str: 'đầu)', x: 340, y: topY - 24, width: 20, height: 10 },
      { str: 'Phòng học', x: 385, y: topY - 12, width: 48, height: 10 },
      { str: 'Tuần', x: 455, y: topY - 12, width: 25, height: 10 },
      { str: 'Phòng/địa', x: 520, y: topY - 5, width: 45, height: 10 },
      { str: 'điểm', x: 530, y: topY - 18, width: 25, height: 10 },
      { str: 'Địa chỉ', x: 610, y: topY - 12, width: 32, height: 10 },
    ];

    const page1 = [
      ...make10ColHeader(),
      // STT 4 ends normally
      { str: '4', x: 70, y: 180, width: 6, height: 10 },
      { str: 'PHT10705-GDTC 2-Nguyễn Phương Lâm (Email: )', x: 100, y: 180, width: 100, height: 10 },
      { str: '1', x: 218, y: 180, width: 6, height: 10 },
      { str: '241A0100', x: 248, y: 180, width: 45, height: 10 },
      { str: 'Thứ Tư', x: 300, y: 180, width: 30, height: 10 },
      { str: '1->5 (07h15)', x: 335, y: 180, width: 40, height: 10 },
      { str: 'GDTC_HEC01', x: 385, y: 180, width: 50, height: 10 },
      { str: '06/01/2027->24/02/2027)', x: 450, y: 180, width: 60, height: 10 },

      // Orphan head of STT 5 at bottom of page 1 (NO STT here!)
      { str: 'INT472102-Phát triển mã nguồn mở-Nguyễn', x: 100, y: 80, width: 100, height: 10 },
      { str: 'Thứ', x: 300, y: 102, width: 18, height: 10 },
      { str: 'Năm', x: 300, y: 90, width: 18, height: 10 },
      { str: '2->3', x: 335, y: 102, width: 22, height: 10 },
      { str: '(08h00)', x: 335, y: 90, width: 32, height: 10 },
      { str: 'ONLINE 51', x: 385, y: 96, width: 45, height: 10 },
      { str: '18/03/2027-', x: 450, y: 102, width: 48, height: 10 },
      { str: '>18/03/2027)', x: 450, y: 90, width: 52, height: 10 },
      { str: 'Học trên phần mềm MicrosoftTeams', x: 515, y: 96, width: 70, height: 10 },
      { str: 'Học trên phần mềm MicrosoftTeams', x: 605, y: 96, width: 70, height: 10 },
    ];

    const page2 = [
      ...make10ColHeader(),
      // Continuation of STT 5 at top of page 2 (STT, rest of lecturer + email, credits, classCode, session 2)
      { str: '5', x: 70, y: 455, width: 6, height: 10 },
      { str: 'Hoàng Minh Nhật (Email: nhatnhm@vhu.edu.vn)', x: 100, y: 455, width: 100, height: 10 },
      { str: '3', x: 218, y: 455, width: 6, height: 10 },
      { str: '221A2902', x: 248, y: 455, width: 45, height: 10 },
      { str: 'Thứ', x: 300, y: 448, width: 18, height: 10 },
      { str: 'Năm', x: 300, y: 436, width: 18, height: 10 },
      { str: '2->5', x: 335, y: 448, width: 22, height: 10 },
      { str: '(08h00)', x: 335, y: 436, width: 32, height: 10 },
      { str: 'ONLINE 51', x: 385, y: 442, width: 45, height: 10 },
      { str: '14/01/2027-', x: 450, y: 448, width: 48, height: 10 },
      { str: '>11/03/2027)', x: 450, y: 436, width: 52, height: 10 },
      { str: 'Học trên phần mềm MicrosoftTeams', x: 515, y: 442, width: 70, height: 10 },
      { str: 'Học trên phần mềm MicrosoftTeams', x: 605, y: 442, width: 70, height: 10 },

      // STT 6 right below STT 5 (ensures courseStartYs is non-empty on page 2!)
      { str: '6', x: 70, y: 360, width: 6, height: 10 },
      { str: 'INT440303-Trí tuệ nhân tạo-Trần Văn A (Email: a@vhu.edu.vn)', x: 100, y: 360, width: 100, height: 10 },
      { str: '3', x: 218, y: 360, width: 6, height: 10 },
      { str: '221A2903', x: 248, y: 360, width: 45, height: 10 },
      { str: 'Thứ Hai', x: 300, y: 360, width: 30, height: 10 },
      { str: '1->5 (07h15)', x: 335, y: 360, width: 40, height: 10 },
      { str: 'KPH003', x: 385, y: 360, width: 40, height: 10 },
      { str: '11/01/2027->15/03/2027)', x: 450, y: 360, width: 60, height: 10 },
    ];

    const courses = parsePagesTextItems([page1, page2]);
    assert.equal(courses.length, 3);

    // STT 4 untouched
    assert.equal(courses[0].stt, 4);
    assert.equal(courses[0].courseCode, 'PHT10705');
    assert.equal(courses[0].lecturer, 'Nguyễn Phương Lâm');
    assert.equal(courses[0].sessions.length, 1);

    // STT 5 stitched cleanly from both pages
    assert.equal(courses[1].stt, 5);
    assert.equal(courses[1].courseCode, 'INT472102');
    assert.equal(courses[1].courseName, 'Phát triển mã nguồn mở');
    assert.equal(courses[1].lecturer, 'Nguyễn Hoàng Minh Nhật');
    assert.equal(courses[1].email, 'nhatnhm@vhu.edu.vn');
    assert.equal(courses[1].credits, 3);
    assert.equal(courses[1].classCode, '221A2902');
    assert.equal(courses[1].sessions.length, 2);
    assert.equal(courses[1].sessions[0].day, 'Thứ Năm');
    assert.equal(courses[1].sessions[0].startPeriod, 2);
    assert.equal(courses[1].sessions[0].endPeriod, 3);
    assert.equal(courses[1].sessions[0].room, 'ONLINE 51');
    assert.equal(courses[1].sessions[0].weekRange, '18/03/2027 → 18/03/2027');
    assert.equal(courses[1].sessions[1].endPeriod, 5);
    assert.equal(courses[1].sessions[1].weekRange, '14/01/2027 → 11/03/2027');

    // STT 6 intact
    assert.equal(courses[2].stt, 6);
    assert.equal(courses[2].courseCode, 'INT440303');
    assert.equal(courses[2].sessions.length, 1);
  });
});
