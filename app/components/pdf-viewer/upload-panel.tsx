import type { ChangeEventHandler, DragEventHandler } from "react";

type UploadPanelProps = {
  errorMessage: string | null;
  isDragActive: boolean;
  isPending: boolean;
  isRendering: boolean;
  onDrop: DragEventHandler<HTMLLabelElement>;
  onDragEnter: DragEventHandler<HTMLLabelElement>;
  onDragLeave: DragEventHandler<HTMLLabelElement>;
  onDragOver: DragEventHandler<HTMLLabelElement>;
  onFileChange: ChangeEventHandler<HTMLInputElement>;
  pageCount: number;
  pdfName: string | null;
  renderProgress: number;
  statusLabel: string;
};

export function UploadPanel({
  errorMessage,
  isDragActive,
  isPending,
  isRendering,
  onDrop,
  onDragEnter,
  onDragLeave,
  onDragOver,
  onFileChange,
  pageCount,
  pdfName,
  renderProgress,
  statusLabel,
}: UploadPanelProps) {
  return (
    <div className="rounded-xl border border-white/10 bg-[#161616] p-4 sm:p-5">
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-4 rounded-lg border border-white/10 bg-[#121212] px-4 py-3">
          <div>
            <p className="text-xs tracking-[0.2em] text-stone-500">STATUS</p>
            <p className="mt-1 text-sm text-stone-200">{statusLabel}</p>
          </div>
          <div className="rounded-full border border-emerald-400/25 bg-emerald-400/10 px-3 py-1 text-xs font-medium text-emerald-200">
            Local only
          </div>
        </div>

        <label
          className={`group flex cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border border-dashed px-6 py-10 text-center transition ${
            isDragActive
              ? "border-teal-300/60 bg-teal-500/10"
              : "border-white/20 bg-[#121212] hover:border-white/35"
          }`}
          onDrop={onDrop}
          onDragEnter={onDragEnter}
          onDragLeave={onDragLeave}
          onDragOver={onDragOver}
        >
          <span className="inline-flex h-14 w-14 items-center justify-center rounded-lg bg-white/10 text-2xl transition group-hover:scale-[1.03]">
            PDF
          </span>
          <div className="space-y-2">
            <p className="text-lg font-medium text-stone-50">
              Drop PDF here or click to choose
            </p>
            <p className="text-sm leading-6 text-stone-400">Local processing only.</p>
          </div>
          <span className="rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm font-medium text-stone-100">
            Select file
          </span>
          <input
            accept="application/pdf,.pdf"
            className="sr-only"
            onChange={onFileChange}
            type="file"
          />
        </label>

        <div className="grid gap-3 rounded-lg border border-white/10 bg-[#121212] p-4 text-sm text-stone-300 sm:grid-cols-2">
          <div>
            <p className="text-xs tracking-[0.2em] text-stone-500">
              Background
            </p>
            <p className="mt-1 text-stone-100">#1a1a1a</p>
          </div>
          <div>
            <p className="text-xs tracking-[0.2em] text-stone-500">
              Current file
            </p>
            <p className="mt-1 truncate text-stone-100">
              {pdfName ?? "Nothing loaded yet"}
            </p>
          </div>
        </div>

        {errorMessage ? (
          <p className="rounded-lg border border-rose-400/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-100">
            {errorMessage}
          </p>
        ) : null}

        {(isRendering || isPending) && pageCount > 0 ? (
          <div className="space-y-3">
            <div className="h-2 overflow-hidden rounded-full bg-white/8">
              <div
                className="h-full rounded-full bg-teal-300 transition-[width] duration-300"
                style={{
                  width: `${Math.max(8, (renderProgress / pageCount) * 100)}%`,
                }}
              />
            </div>
            <p className="text-sm text-stone-400">
              Rendering pages in your browser.
            </p>
          </div>
        ) : null}
      </div>
    </div>
  );
}