import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import {
  FileUp,
  LayoutGrid,
  List,
  Menu,
  Search,
  Sun,
  Moon,
  Trash2,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  X,
} from 'lucide-react';
import { parseSchedulePdf } from './utils/pdfParser.js';
import { getSemesterWeeks } from './utils/scheduleHelpers.js';
import { UploadZone } from './components/UploadZone.jsx';
import { WeeklyGrid } from './components/WeeklyGrid.jsx';
import { CourseTable } from './components/CourseTable.jsx';
import { CourseModal } from './components/CourseModal.jsx';
import { WeekDropdown } from './components/WeekDropdown.jsx';
import {
  GlassButton,
  GlassCard,
  GlassLayer,
  GlassPopupAnchor,
  GlassPopupSurface,
  GlassSurfaceProvider,
  GlassTabs,
  useGlassPopup,
} from '@/components/liquid-glass';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@ui-sdk/react/popover';
import { GlassInput } from '@/components/liquid-glass/glass-input';
import {
  GlassDropdownMenu,
  GlassDropdownMenuContent,
  GlassDropdownMenuItem,
  GlassDropdownMenuSeparator,
  GlassDropdownMenuTrigger,
} from '@/components/liquid-glass/glass-dropdown-menu';
import { sweepPage } from '@/components/liquid-glass/glass-sweep';
import {
  GlassToaster,
  GlassToast,
  GlassToastTitle,
  GlassToastDescription,
  toast,
} from '@/components/liquid-glass/glass-toast';

const STORAGE_KEY = 'vhu_schedule_courses_v1';
const THEME_KEY = 'vhu_schedule_theme_v1';

export default function App() {
  const [courses, setCourses] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem(THEME_KEY) === 'dark';
  });
  const [view, setView] = useState('grid');
  const [tabView, setTabView] = useState('grid');
  const viewTimerRef = useRef(0);

  const handleViewChange = useCallback((next) => {
    setTabView(next);
    if (viewTimerRef.current) clearTimeout(viewTimerRef.current);
    viewTimerRef.current = window.setTimeout(() => {
      React.startTransition(() => {
        setView(next);
      });
    }, 280);
  }, []);

  useEffect(() => {
    return () => {
      if (viewTimerRef.current) clearTimeout(viewTimerRef.current);
    };
  }, []);
  const [selectedWeekId, setSelectedWeekId] = useState('auto');
  const [todayJumpKey, setTodayJumpKey] = useState(0);
  const [search, setSearch] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    if (!searchOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setSearchOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [searchOpen]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState('');
  const [selection, setSelection] = useState(null);
  const [guideOpen, setGuideOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const headerFileRef = useRef(null);
  const menuRef = useRef(null);
  const themeOriginRef = useRef(null);
  const themeSweepTimerRef = useRef(0);
  const [isThemeSweeping, setIsThemeSweeping] = useState(false);

  useEffect(() => {
    return () => {
      if (themeSweepTimerRef.current) clearTimeout(themeSweepTimerRef.current);
    };
  }, []);

  const handleToggleTheme = useCallback(() => {
    if (isThemeSweeping) return;
    const next = !darkMode;
    const at = themeOriginRef.current ?? {
      x: window.innerWidth / 2,
      y: window.innerHeight / 2,
    };
    themeOriginRef.current = null;

    const applyTheme = () => {
      document.documentElement.setAttribute('data-theme', next ? 'dark' : 'light');
      localStorage.setItem(THEME_KEY, next ? 'dark' : 'light');
      setDarkMode(next);
    };

    const started = sweepPage({
      at,
      from: 'center',
      colors: next
        ? ['#27272a', '#52525b', '#a1a1aa', '#e4e4e7']
        : ['#a1a1aa', '#d4d4d8', '#e4e4e7', '#ffffff'],
      tune: {
        gather: 0,
        snap: 0,
        beat: 0,
        run: 1700,
        letGo: 240,
        wave: {
          anticipation: 0,
          travel: 2.8,
          linger: 0.25,
          rimFade: 1.65,
          hairlineLinger: 0.1,
          hairlineFade: 1.55,
          particleLife: 1.75,
        },
      },
      work: Promise.resolve(),
      change: () => {
        flushSync(applyTheme);
      },
    });
    if (started) {
      setIsThemeSweeping(true);
      if (themeSweepTimerRef.current) clearTimeout(themeSweepTimerRef.current);
      themeSweepTimerRef.current = window.setTimeout(() => {
        setIsThemeSweeping(false);
      }, 2150);
    } else {
      applyTheme();
    }
  }, [darkMode, isThemeSweeping]);

  useEffect(() => {
    const onDocClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    const onKey = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', darkMode ? 'dark' : 'light');
    localStorage.setItem(THEME_KEY, darkMode ? 'dark' : 'light');
  }, [darkMode]);

  useEffect(() => {
    try {
      if (courses.length === 0) {
        localStorage.removeItem(STORAGE_KEY);
      } else {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(courses));
      }
    } catch {

    }
  }, [courses]);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/schedule', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => {
        if (!cancelled && Array.isArray(data) && data.length > 0) {
          setCourses(data);
        }
      })
      .catch(() => { });
    return () => {
      cancelled = true;
    };
  }, []);

  const syncToServer = (nextCourses) => {
    fetch('/api/schedule', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(nextCourses),
    }).catch(() => { });
  };

  const showErrorNotification = (message) => {
    setError(message);
    toast.error({
      title: 'Không thể nhập PDF',
      description: message,
      duration: 6000,
    });
  };

  const handleFileSelected = async (file, validationError) => {
    if (validationError) {
      showErrorNotification(validationError);
      return;
    }
    if (!file) return;
    setError('');
    setIsSuccess(false);
    setIsLoading(true);
    try {
      const parsed = await parseSchedulePdf(file);
      setIsLoading(false);
      setIsSuccess(true);
      await new Promise((r) => setTimeout(r, 650));
      const applySchedule = () => {
        setIsSuccess(false);
        setCourses(parsed);
        syncToServer(parsed);
        setSelectedWeekId('auto');
      };
      const started = sweepPage({
        at: { x: window.innerWidth / 2, y: window.innerHeight / 2 },
        from: 'center',
        work: Promise.resolve(),
        change: () => {
          flushSync(applySchedule);
        },
      });
      if (!started) {
        applySchedule();
      }
    } catch (err) {
      setIsSuccess(false);
      showErrorNotification(err?.message || 'Không thể đọc tệp PDF này.');
    } finally {
      setIsLoading(false);
    }
  };

  const filteredCourses = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return courses;
    return courses.filter(
      (c) =>
        c.courseCode.toLowerCase().includes(q) ||
        c.courseName.toLowerCase().includes(q) ||
        c.lecturer.toLowerCase().includes(q) ||
        c.classCode.toLowerCase().includes(q) ||
        c.sessions.some(
          (s) =>
            s.room.toLowerCase().includes(q) || s.day.toLowerCase().includes(q)
        )
    );
  }, [courses, search]);

  const semesterWeeks = useMemo(() => getSemesterWeeks(courses), [courses]);

  const effectiveWeekId = useMemo(() => {
    if (!semesterWeeks.length) return '';
    if (
      selectedWeekId !== 'auto' &&
      semesterWeeks.some((w) => w.id === selectedWeekId)
    ) {
      return selectedWeekId;
    }
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const current = semesterWeeks.find(
      (w) => today >= w.monday && today <= w.sunday
    );
    return current ? current.id : semesterWeeks[0].id;
  }, [semesterWeeks, selectedWeekId]);

  const selectedWeek = useMemo(() => {
    if (!effectiveWeekId) return null;
    return semesterWeeks.find((w) => w.id === effectiveWeekId) || null;
  }, [semesterWeeks, effectiveWeekId]);

  const currentWeekIdx = semesterWeeks.findIndex((w) => w.id === effectiveWeekId);

  const handlePrevWeek = useCallback(() => {
    if (currentWeekIdx > 0) {
      setSelectedWeekId(semesterWeeks[currentWeekIdx - 1].id);
    }
  }, [currentWeekIdx, semesterWeeks]);

  const handleNextWeek = useCallback(() => {
    if (currentWeekIdx >= 0 && currentWeekIdx < semesterWeeks.length - 1) {
      setSelectedWeekId(semesterWeeks[currentWeekIdx + 1].id);
    }
  }, [currentWeekIdx, semesterWeeks]);

  const weeklyGridContent = useMemo(
    () => (
      <WeeklyGrid
        courses={filteredCourses}
        darkMode={darkMode}
        selectedWeek={selectedWeek}
        todayJumpKey={todayJumpKey}
        onPrevWeek={handlePrevWeek}
        onNextWeek={handleNextWeek}
        onSelectSession={setSelection}
      />
    ),
    [filteredCourses, darkMode, selectedWeek, todayJumpKey, handlePrevWeek, handleNextWeek]
  );

  const courseTableContent = useMemo(
    () => (
      <CourseTable
        courses={filteredCourses}
        darkMode={darkMode}
        onSelectSession={setSelection}
      />
    ),
    [filteredCourses, darkMode]
  );

  return (
    <GlassSurfaceProvider surface="liquid">
      <div className="app-shell relative min-h-screen overflow-x-clip">
        <input
          ref={headerFileRef}
          type="file"
          accept=".pdf,application/pdf"
          hidden
          onChange={(e) => {
            handleFileSelected(e.target.files?.[0]);
            e.target.value = '';
          }}
        />
        <main className="main-content relative z-10">
          {courses.length === 0 ? (
            <>
              <div
                className={`fixed top-[calc(16px+env(safe-area-inset-top,0px))] right-4 z-30 transition-all duration-200 ${
                  guideOpen
                    ? 'pointer-events-none scale-90 opacity-0 md:pointer-events-auto md:scale-100 md:opacity-100'
                    : 'scale-100 opacity-100'
                }`}
              >
                <GlassButton
                  size="sm"
                  disabled={isThemeSweeping}
                  className="size-10! shrink-0 px-0!"
                  aria-label={darkMode ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'}
                  onPointerDown={(e) => {
                    themeOriginRef.current = { x: e.clientX, y: e.clientY };
                  }}
                  onClick={handleToggleTheme}
                  icon={darkMode ? <Sun size={17} /> : <Moon size={17} />}
                />
              </div>
              <UploadZone
                onFileSelected={handleFileSelected}
                isLoading={isLoading}
                isSuccess={isSuccess}
                error={error}
                guideOpen={guideOpen}
                onGuideOpenChange={setGuideOpen}
              />
            </>
          ) : (
            <>
              {error && (
                <div className="error-banner" style={{ marginBottom: 16 }} role="alert">
                  <AlertCircle size={18} />
                  <span>{error}</span>
                </div>
              )}

              <div className="fixed inset-x-0 bottom-0 z-40 flex flex-col gap-2 bg-[#e9ebef]/85 px-3 pt-2.5 pb-[calc(10px+env(safe-area-inset-bottom,0px))] backdrop-blur-md dark:bg-[#111317]/85 md:static md:mb-2 md:flex-row md:flex-wrap md:items-center md:justify-between md:gap-3 md:bg-transparent md:px-1 md:py-1 md:backdrop-blur-none md:dark:bg-transparent">
                <div className="order-2 flex h-10 w-full items-center gap-2 md:order-1 md:w-auto md:justify-start">
                  {searchOpen ? (
                    <div className="liquid-search-expand min-w-0 flex-1 md:hidden">
                      <GlassInput
                        size="md"
                        surface="liquid"
                        tint={0.42}
                        blur={2}
                        optics={{ light: 0.9, cursorLight: true, shadow: 0.8 }}
                        className="w-full"
                        inputClassName="text-[16px] sm:text-sm"
                        start={<Search size={16} />}
                        clearable={false}
                        placeholder="Tìm môn học, GV, phòng..."
                        value={search}
                        onValueChange={setSearch}
                      />
                    </div>
                  ) : (
                    <div className="liquid-tabs-restore min-w-0 flex-1 md:flex-none md:animate-none">
                      <GlassTabs
                        aria-label="Chế độ xem"
                        size="sm"
                        className="w-full [&_[role=radiogroup]]:w-full [&_[role=radio]]:flex-1 [&_[role=radio]]:justify-center md:w-auto"
                        value={tabView}
                        onValueChange={handleViewChange}
                        options={[
                          { value: 'grid', label: 'Lịch tuần' },
                          { value: 'table', label: 'Danh sách' },
                        ]}
                      />
                    </div>
                  )}

                  {searchOpen && (
                    <div className="hidden md:block">
                      <GlassTabs
                        aria-label="Chế độ xem"
                        size="sm"
                        value={tabView}
                        onValueChange={handleViewChange}
                        options={[
                          { value: 'grid', label: 'Lịch tuần' },
                          { value: 'table', label: 'Danh sách' },
                        ]}
                      />
                    </div>
                  )}

                  <div className="flex items-center gap-2 md:hidden">
                    <GlassButton
                      size="sm"
                      className="size-8! shrink-0 px-0!"
                      onClick={() => {
                        if (searchOpen) {
                          setSearch('');
                          setSearchOpen(false);
                        } else {
                          setSearchOpen(true);
                        }
                      }}
                      aria-label={searchOpen ? 'Đóng tìm kiếm' : 'Tìm kiếm'}
                      icon={searchOpen ? <X size={15} /> : <Search size={15} />}
                    />
                    <GlassDropdownMenu>
                      <GlassDropdownMenuTrigger
                        aria-label="Menu"
                        className="size-8! shrink-0 px-0!"
                      >
                        <Menu size={15} />
                      </GlassDropdownMenuTrigger>
                      <GlassDropdownMenuContent align="end" className="w-max! min-w-[128px]!">
                        <GlassDropdownMenuItem
                          disabled={isThemeSweeping}
                          onPointerDown={(e) => {
                            themeOriginRef.current = { x: e.clientX, y: e.clientY };
                          }}
                          onSelect={handleToggleTheme}
                        >
                          {darkMode ? <Sun size={15} /> : <Moon size={15} />}
                          <span>{darkMode ? 'Sáng' : 'Tối'}</span>
                        </GlassDropdownMenuItem>
                        <GlassDropdownMenuSeparator />
                        <GlassDropdownMenuItem
                          destructive
                          onSelect={() => {
                            setCourses([]);
                            try {
                              localStorage.removeItem(STORAGE_KEY);
                            } catch {

                            }
                            fetch('/api/schedule', { method: 'DELETE' }).catch(() => { });
                            setSelectedWeekId('auto');
                            setSelection(null);
                            setView('grid');
                            setTabView('grid');
                            setSearch('');
                            setSearchOpen(false);
                            setError('');
                          }}
                        >
                          <Trash2 size={15} />
                          <span>Xóa PDF</span>
                        </GlassDropdownMenuItem>
                      </GlassDropdownMenuContent>
                    </GlassDropdownMenu>
                  </div>
                </div>

                {view === 'grid' && semesterWeeks.length > 0 && (
                  <div className="order-1 flex w-full items-center gap-1.5 md:order-2 md:w-auto">
                    <GlassButton
                      size="sm"
                      className="shrink-0 px-2.5"
                      disabled={currentWeekIdx <= 0}
                      onClick={() => {
                        if (currentWeekIdx > 0) {
                          setSelectedWeekId(semesterWeeks[currentWeekIdx - 1].id);
                        }
                      }}
                      aria-label="Tuần trước"
                      icon={<ChevronLeft size={16} />}
                    />
                    <WeekDropdown
                      value={effectiveWeekId}
                      weeks={semesterWeeks}
                      onChange={setSelectedWeekId}
                    />
                    <GlassButton
                      size="sm"
                      className="shrink-0 px-3"
                      onClick={() => {
                        setSelectedWeekId('auto');
                        setTodayJumpKey((k) => k + 1);
                      }}
                    >
                      Hiện tại
                    </GlassButton>
                    <GlassButton
                      size="sm"
                      className="shrink-0 px-2.5"
                      disabled={currentWeekIdx >= semesterWeeks.length - 1}
                      onClick={() => {
                        if (currentWeekIdx < semesterWeeks.length - 1) {
                          setSelectedWeekId(semesterWeeks[currentWeekIdx + 1].id);
                        }
                      }}
                      aria-label="Tuần sau"
                      icon={<ChevronRight size={16} />}
                    />
                  </div>
                )}

                <div className="order-3 hidden items-center gap-2 md:flex">
                  <GlassInput
                    size="md"
                    surface="liquid"
                    tint={0.42}
                    blur={2}
                    optics={{ light: 0.9, cursorLight: true, shadow: 0.8 }}
                    className="w-72"
                    start={<Search size={16} />}
                    clearLabel="Xóa tìm kiếm"
                    placeholder="Tìm môn học, GV, phòng..."
                    value={search}
                    onValueChange={setSearch}
                  />
                  <GlassDropdownMenu>
                    <GlassDropdownMenuTrigger
                      aria-label="Menu"
                      className="size-10! shrink-0 px-0!"
                    >
                      <Menu size={18} />
                    </GlassDropdownMenuTrigger>
                    <GlassDropdownMenuContent align="end" className="w-max! min-w-[128px]!">
                      <GlassDropdownMenuItem
                        disabled={isThemeSweeping}
                        onPointerDown={(e) => {
                          themeOriginRef.current = { x: e.clientX, y: e.clientY };
                        }}
                        onSelect={handleToggleTheme}
                      >
                        {darkMode ? <Sun size={15} /> : <Moon size={15} />}
                        <span>{darkMode ? 'Sáng' : 'Tối'}</span>
                      </GlassDropdownMenuItem>
                      <GlassDropdownMenuSeparator />
                      <GlassDropdownMenuItem
                        destructive
                        onSelect={() => {
                          setCourses([]);
                          try {
                            localStorage.removeItem(STORAGE_KEY);
                          } catch {

                          }
                          fetch('/api/schedule', { method: 'DELETE' }).catch(() => { });
                          setSelectedWeekId('auto');
                          setSelection(null);
                          setView('grid');
                          setTabView('grid');
                          setSearch('');
                          setSearchOpen(false);
                          setError('');
                        }}
                      >
                        <Trash2 size={15} />
                        <span>Xóa PDF</span>
                      </GlassDropdownMenuItem>
                    </GlassDropdownMenuContent>
                  </GlassDropdownMenu>
                </div>

              </div>

              <div className="rounded-3xl p-1 sm:p-2">
                <div
                  className={view === 'grid' ? '' : 'hidden'}
                  style={{ contain: 'layout style' }}
                >
                  {weeklyGridContent}
                </div>
                <div
                  className={view === 'table' ? '' : 'hidden'}
                  style={{ contain: 'layout style' }}
                >
                  {courseTableContent}
                </div>
              </div>
            </>
          )}
        </main>

        <CourseModal selection={selection} onClose={() => setSelection(null)} />
        <GlassToaster
          side="top"
          align="end"
          gather={true}
          tint={0.28}
          blur={8}
          title="Thông báo"
          labels={{ less: 'Thu gọn', clear: 'Xóa' }}
        >
          {() => (
            <GlassToast icon={null} className="text-red-600 dark:text-red-400">
              <div className="flex min-w-0 flex-1 flex-col gap-0.5 py-0.5">
                <GlassToastTitle className="text-red-600 dark:text-red-400" />
                <GlassToastDescription className="text-red-600/85 opacity-100! dark:text-red-400/90" />
              </div>
            </GlassToast>
          )}
        </GlassToaster>
      </div>
    </GlassSurfaceProvider>
  );
}
