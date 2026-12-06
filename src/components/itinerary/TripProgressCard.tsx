import { ArrowCounterClockwise } from '../icons';

interface TripProgressCardProps {
  total: number;
  done: number;
  skipped: number;
  onReset: () => void;
}

export function TripProgressCard({ total, done, skipped, onReset }: TripProgressCardProps) {
  const handledPct = total > 0 ? Math.round(((done + skipped) / total) * 100) : 0;

  return (
    <div className="rounded-lg border border-[#DCDFD9] bg-white p-3.5 space-y-2">
      <div className="flex items-center justify-between gap-2">
        <div className="text-[14px] font-semibold text-[#0F1E28]">Trip Activity Progress</div>
        {(done > 0 || skipped > 0) && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex shrink-0 items-center gap-1 rounded border border-[#DCDFD9] bg-[#F5F6F3] px-2 py-0.5 text-[13px] font-medium text-[#4A5A66] hover:text-[#0F1E28] transition-surface cursor-pointer"
            title="Clear all done and skipped marks"
          >
            <ArrowCounterClockwise size={12} aria-hidden="true" />
            <span>Reset</span>
          </button>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[13px] tabular-nums">
        <span className="font-semibold text-[#265C42] whitespace-nowrap">{done} done</span>
        {skipped > 0 && (
          <>
            <span className="text-[#C5CAC1]" aria-hidden="true">
              ·
            </span>
            <span className="font-medium text-[#4A5A66] whitespace-nowrap">
              {skipped} skipped
            </span>
          </>
        )}
        <span className="text-[#C5CAC1]" aria-hidden="true">
          ·
        </span>
        <span className="text-[#4A5A66] whitespace-nowrap">{total} total</span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-[#ECEEE9] flex">
        <div
          className="h-full bg-[#265C42] transition-surface"
          style={{
            width: `${total > 0 ? (done / total) * 100 : 0}%`,
          }}
        />
        <div
          className="h-full bg-[#C5CAC1] transition-surface"
          style={{
            width: `${total > 0 ? (skipped / total) * 100 : 0}%`,
          }}
        />
      </div>
      <div className="text-[13px] text-[#4A5A66] tabular-nums">
        {handledPct}% resolved ({total - done - skipped} remaining) · Check off completed stops or
        mark skipped to update day map loops
      </div>
    </div>
  );
}
