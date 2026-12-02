import { useRef } from 'react';
import { CheckSquare, DownloadSimple, Square, UploadSimple } from '@phosphor-icons/react';
import { CHECKLIST_ITEMS } from '../data/checklist';

export interface ChecklistState {
  checked: Record<string, boolean>;
  notes: Record<string, string>;
}

interface ChecklistTabProps {
  checklistState: ChecklistState;
  onToggleItem: (id: string) => void;
  onUpdateNote: (id: string, note: string) => void;
  onExportState: () => void;
  onImportState: (jsonText: string) => void;
}

const URGENCY_ORDER = ['Urgent', 'High', 'Packing', 'Before Departure'] as const;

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
    <div className="space-y-4">
      <div className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-[17px] font-semibold text-slate-900">
            Pre-Trip Readiness Checklist
          </h2>
          <span className="text-[13px] font-semibold text-slate-900 tabular-nums">
            {completedCount} / {totalCount} ({pct}%)
          </span>
        </div>

        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-[#0284C7] transition-surface"
            style={{ width: `${pct}%` }}
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <button
            type="button"
            onClick={onExportState}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-[13px] font-medium text-slate-800 hover:bg-slate-100 transition-surface cursor-pointer"
          >
            <DownloadSimple size={15} aria-hidden="true" />
            <span>Export Trip Backup (JSON)</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[13px] font-medium text-slate-700 hover:bg-slate-50 transition-surface cursor-pointer"
          >
            <UploadSimple size={15} aria-hidden="true" />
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

        const headingColor =
          urgency === 'Urgent'
            ? 'text-red-700'
            : urgency === 'High'
            ? 'text-amber-700'
            : 'text-slate-700';

        return (
          <section key={urgency} className="space-y-2">
            <h3 className={`text-[14px] font-semibold ${headingColor}`}>{urgency}</h3>
            <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
              {group.map((item) => {
                const isDone = Boolean(checklistState.checked[item.id]);
                const noteVal = checklistState.notes[item.id] ?? '';
                return (
                  <div key={item.id} className="p-3.5 space-y-2">
                    <button
                      type="button"
                      onClick={() => onToggleItem(item.id)}
                      aria-pressed={isDone}
                      className="flex w-full items-start gap-2.5 text-left cursor-pointer"
                    >
                      {isDone ? (
                        <CheckSquare
                          size={19}
                          weight="fill"
                          className="mt-0.5 shrink-0 text-emerald-700"
                          aria-hidden="true"
                        />
                      ) : (
                        <Square
                          size={19}
                          className="mt-0.5 shrink-0 text-slate-400"
                          aria-hidden="true"
                        />
                      )}
                      <div className="min-w-0 flex-1">
                        <div
                          className={`text-[14px] font-semibold ${
                            isDone ? 'line-through text-slate-500' : 'text-slate-900'
                          }`}
                        >
                          {item.title}
                        </div>
                        <p className="mt-0.5 text-[13px] text-slate-600">{item.detail}</p>
                      </div>
                    </button>

                    <div className="pl-7">
                      <input
                        type="text"
                        value={noteVal}
                        onChange={(e) => onUpdateNote(item.id, e.target.value)}
                        placeholder="Add confirmation # / booking ref or personal note..."
                        aria-label={`Booking note for ${item.title}`}
                        className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-[13px] text-slate-900 placeholder:text-slate-400 focus:bg-white"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
