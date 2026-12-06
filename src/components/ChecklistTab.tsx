import { memo, useEffect, useRef, useState } from 'react';
import { CheckSquare, DownloadSimple, Square, UploadSimple } from './icons';
import { CHECKLIST_ITEMS } from '../data/checklist';
import type { ChecklistItemDef } from '../data/types';
import type { ChecklistState } from '../utils/persistence';

export type { ChecklistState } from '../utils/persistence';

interface ChecklistTabProps {
  checklistState: ChecklistState;
  onToggleItem: (id: string) => void;
  onUpdateNote: (id: string, note: string) => void;
  onExportState: () => void;
  onImportState: (jsonText: string) => void;
}

const URGENCY_ORDER = ['Urgent', 'High', 'Packing', 'Before Departure'] as const;

const ChecklistItemRow = memo(function ChecklistItemRow({
  item,
  isDone,
  noteVal,
  onToggleItem,
  onUpdateNote,
}: {
  item: ChecklistItemDef;
  isDone: boolean;
  noteVal: string;
  onToggleItem: (id: string) => void;
  onUpdateNote: (id: string, note: string) => void;
}) {
  const [draftNote, setDraftNote] = useState(noteVal);
  const draftRef = useRef(draftNote);
  draftRef.current = draftNote;
  const noteValRef = useRef(noteVal);
  noteValRef.current = noteVal;
  const onUpdateNoteRef = useRef(onUpdateNote);
  onUpdateNoteRef.current = onUpdateNote;
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setDraftNote(noteVal);
  }, [noteVal]);

  useEffect(() => {
    return () => {
      if (debounceRef.current !== null) {
        clearTimeout(debounceRef.current);
        debounceRef.current = null;
        if (draftRef.current !== noteValRef.current) {
          onUpdateNoteRef.current(item.id, draftRef.current);
        }
      }
    };
  }, [item.id]);

  const flushNote = (next: string) => {
    if (debounceRef.current !== null) {
      clearTimeout(debounceRef.current);
      debounceRef.current = null;
    }
    if (next !== noteValRef.current) {
      onUpdateNoteRef.current(item.id, next);
    }
  };

  const handleNoteChange = (next: string) => {
    setDraftNote(next);
    if (debounceRef.current !== null) {
      clearTimeout(debounceRef.current);
    }
    debounceRef.current = setTimeout(() => {
      debounceRef.current = null;
      if (draftRef.current !== noteValRef.current) {
        onUpdateNoteRef.current(item.id, draftRef.current);
      }
    }, 200);
  };

  return (
    <div className="p-3.5 space-y-2.5">
      <button
        type="button"
        onClick={() => onToggleItem(item.id)}
        aria-pressed={isDone}
        className="flex w-full items-start gap-2.5 text-left cursor-pointer group"
      >
        {isDone ? (
          <CheckSquare
            size={19}
            weight="fill"
            className="mt-0.5 shrink-0 text-[#265C42]"
            aria-hidden="true"
          />
        ) : (
          <Square
            size={19}
            className="mt-0.5 shrink-0 text-[#9AA5AD] group-hover:text-[#0F1E28] transition-surface"
            aria-hidden="true"
          />
        )}
        <div className="min-w-0 flex-1">
          <div
            className={`text-[14px] font-semibold transition-surface ${
              isDone ? 'line-through text-[#4A5A66]' : 'text-[#0F1E28]'
            }`}
          >
            {item.title}
          </div>
          <p className="mt-0.5 text-[13px] text-[#4A5A66]">{item.detail}</p>
        </div>
      </button>

      <div className="pl-7">
        <input
          type="text"
          value={draftNote}
          onChange={(e) => handleNoteChange(e.target.value)}
          onBlur={() => flushNote(draftNote)}
          placeholder="Add confirmation # / booking ref or personal note..."
          aria-label={`Booking note for ${item.title}`}
          className="w-full rounded-md border border-[#DCDFD9] bg-[#FAFBF9] px-2.5 py-1.5 text-[13px] text-[#0F1E28] placeholder:text-[#78858F] transition-surface focus:border-[#0E5A7A] focus:bg-white"
        />
      </div>
    </div>
  );
});

export function ChecklistTab({
  checklistState,
  onToggleItem,
  onUpdateNote,
  onExportState,
  onImportState,
}: ChecklistTabProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const completedCount = CHECKLIST_ITEMS.filter((item) => checklistState.checked[item.id]).length;
  const totalCount = CHECKLIST_ITEMS.length;
  const pct = Math.round((completedCount / totalCount) * 100);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onImportState(reader.result);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-5">
      <div className="rounded-lg border border-[#DCDFD9] bg-white p-4 space-y-3">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="font-display text-[18px] font-semibold text-[#0F1E28]">
            Pre-Trip Readiness
          </h2>
          <span className="font-display text-[18px] font-semibold text-[#0E5A7A] tabular-nums">
            {completedCount} / {totalCount} · {pct}%
          </span>
        </div>

        <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#ECEEE9]">
          <div
            className="h-full rounded-full bg-[#0E5A7A] transition-[width] duration-200 ease-out"
            style={{ width: `${pct}%` }}
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-0.5">
          <button
            type="button"
            onClick={onExportState}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#C5CAC1] bg-white px-3 py-1.5 text-[13px] font-medium text-[#0F1E28] hover:bg-[#F5F6F3] transition-surface cursor-pointer"
          >
            <DownloadSimple size={14} aria-hidden="true" />
            <span>Export JSON Backup</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#C5CAC1] bg-white px-3 py-1.5 text-[13px] font-medium text-[#2E3E49] hover:bg-[#F5F6F3] transition-surface cursor-pointer"
          >
            <UploadSimple size={14} aria-hidden="true" />
            <span>Import JSON</span>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            onChange={handleFileChange}
            className="hidden"
          />
        </div>
      </div>

      {URGENCY_ORDER.map((urgency) => {
        const group = CHECKLIST_ITEMS.filter((i) => i.urgency === urgency);
        if (group.length === 0) return null;

        const dotColor =
          urgency === 'Urgent' ? '#A83232' : urgency === 'High' ? '#8A5E10' : '#4A5A66';

        const headingColor =
          urgency === 'Urgent'
            ? 'text-[#A83232]'
            : urgency === 'High'
              ? 'text-[#8A5E10]'
              : 'text-[#2E3E49]';

        return (
          <section key={urgency} className="space-y-2">
            <h3 className={`inline-flex items-center gap-2 text-[13px] font-semibold ${headingColor}`}>
              <span
                className="h-2 w-2 rounded-full shrink-0"
                style={{ backgroundColor: dotColor }}
                aria-hidden="true"
              />
              <span>{urgency}</span>
            </h3>
            <div className="divide-y divide-[#DCDFD9] rounded-lg border border-[#DCDFD9] bg-white overflow-hidden">
              {group.map((item) => (
                <ChecklistItemRow
                  key={item.id}
                  item={item}
                  isDone={Boolean(checklistState.checked[item.id])}
                  noteVal={checklistState.notes[item.id] ?? ''}
                  onToggleItem={onToggleItem}
                  onUpdateNote={onUpdateNote}
                />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}

export default ChecklistTab;
