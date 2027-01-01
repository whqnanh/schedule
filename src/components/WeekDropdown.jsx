import React, { useState } from 'react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectList,
  SelectTrigger,
  SelectValue,
} from '@ui-sdk/react/select';
import { ChevronDown } from 'lucide-react';
import {
  GlassPopupAnchor,
  GlassPopupSurface,
  useGlassPopup,
} from '@/components/liquid-glass';

export function WeekDropdown({ value, weeks, onChange }) {
  const popup = useGlassPopup({ matchWidth: false });
  const [open, setOpen] = useState(false);
  const selected = weeks.find((w) => w.id === value);
  const shortLabel = selected ? `Tuần ${selected.index}` : 'Chọn tuần';

  return (
    <Select
      value={value}
      onOpenChange={setOpen}
      onValueChange={(next) => {
        if (typeof next === 'string') onChange(next);
      }}
      placeholder="Chọn tuần"
    >
      <SelectTrigger
        data-glass-host=""
        aria-label="Chọn tuần"
        className="inline-flex h-8 min-w-0 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-black/10 bg-white/60 px-3 text-[13px] font-medium whitespace-nowrap text-neutral-900 outline-none select-none focus-visible:ring-2 focus-visible:ring-[#3291FF] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-40 sm:min-w-[245px] sm:flex-none sm:justify-between sm:gap-2 sm:px-4 dark:border-white/15 dark:bg-white/10 dark:text-white data-[glass-tone=dark]:text-white data-[glass-tone=light]:text-neutral-900"
      >
        <GlassPopupAnchor popup={popup} />
        <span className="leading-none sm:hidden">{shortLabel}</span>
        <span className="hidden truncate leading-none sm:inline">
          <SelectValue />
        </span>
        <ChevronDown
          size={14}
          className={`shrink-0 opacity-65 transition-transform duration-200 ${
            open ? 'rotate-0 sm:rotate-180' : 'rotate-180 sm:rotate-0'
          }`}
        />
      </SelectTrigger>

      <SelectContent
        data-glass-popup=""
        data-glass-skip=""
        sideOffset={10}
        align="center"
        className="z-50 w-max max-w-[calc(100vw-24px)] rounded-3xl p-1.5 text-[13px] text-neutral-900 outline-none data-[glass-tone=dark]:text-white data-[glass-tone=light]:text-neutral-900"
      >
        <GlassPopupSurface popup={popup} />
        <SelectList className="max-h-72 overflow-y-auto overscroll-contain rounded-[18px] outline-none [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {weeks.map((w, i) => (
            <SelectItem
              key={w.id}
              value={w.id}
              label={w.label}
              style={{ '--glass-i': i }}
              className="relative flex h-9 cursor-pointer items-center rounded-2xl px-3.5 font-medium whitespace-nowrap outline-none select-none data-[highlighted]:bg-black/8 data-[selected]:font-semibold dark:data-[highlighted]:bg-white/12"
            >
              {w.label}
            </SelectItem>
          ))}
        </SelectList>
      </SelectContent>
    </Select>
  );
}
