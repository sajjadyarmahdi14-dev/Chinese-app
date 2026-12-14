import React, { useEffect, useMemo, useState } from 'react';
import { PenTool, X } from 'lucide-react';
import { extractUniqueHanzi } from '../../utils/pinyinUtils';
import { AudioButtons } from './AudioButtons';
import { HanziStudio } from '../hanzi/HanziStudio';

export interface HanziWriteTarget {
  hanzi: string;
  pinyin?: string;
  english?: string;
}

interface HanziWriteModalProps {
  target: HanziWriteTarget | null;
  onClose: () => void;
}

export const HanziWriteModal: React.FC<HanziWriteModalProps> = ({
  target,
  onClose,
}) => {
  const chars = useMemo(
    () => (target ? extractUniqueHanzi(target.hanzi) : []),
    [target]
  );
  const [selectedIndex, setSelectedIndex] = useState(0);

  useEffect(() => {
    setSelectedIndex(0);
  }, [target?.hanzi]);

  if (!target) return null;

  const activeChar = chars[selectedIndex] ?? chars[0];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Hanzi Writing Practice"
    >
      <div className="relative max-h-[92vh] w-full max-w-md overflow-y-auto rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-2xl space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              <PenTool className="h-3.5 w-3.5" />
              <span>Stroke-Order Writing Studio</span>
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-2">
              <h3 className="text-2xl font-extrabold font-hanzi text-slate-900 dark:text-white">
                {target.hanzi}
              </h3>
              {target.pinyin && (
                <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                  {target.pinyin}
                </span>
              )}
              <AudioButtons text={target.hanzi} compact />
            </div>
            {target.english && (
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {target.english}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close writing practice"
            className="rounded-xl border border-slate-200 dark:border-slate-700 p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {chars.length > 1 && (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mr-1">
              Characters:
            </span>
            {chars.map((ch, idx) => (
              <button
                key={`${ch}-${idx}`}
                type="button"
                onClick={() => setSelectedIndex(idx)}
                className={`h-9 w-9 rounded-xl border text-base font-bold font-hanzi transition ${
                  idx === selectedIndex
                    ? 'border-emerald-500 bg-emerald-600 text-white shadow-xs'
                    : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:border-emerald-400'
                }`}
              >
                {ch}
              </button>
            ))}
          </div>
        )}

        {activeChar ? (
          <HanziStudio
            key={`${target.hanzi}-${activeChar}`}
            character={activeChar}
            pinyin={chars.length === 1 ? target.pinyin : undefined}
            meaning={chars.length === 1 ? target.english : undefined}
            size={220}
          />
        ) : (
          <div className="rounded-2xl bg-slate-50 dark:bg-slate-800 p-6 text-center text-sm text-slate-500 dark:text-slate-400">
            No writable Chinese characters were found in this entry.
          </div>
        )}
      </div>
    </div>
  );
};
