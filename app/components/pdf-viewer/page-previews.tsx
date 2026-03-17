import { useEffect, useRef } from "react";

import type { RenderedPage } from "./types";

type PagePreviewsProps = {
  renderedPages: RenderedPage[];
};

type CanvasPageProps = {
  page: RenderedPage;
};

function CanvasPage({ page }: CanvasPageProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;

    if (!canvas) {
      return;
    }

    const context = canvas.getContext("2d", { alpha: false });

    if (!context) {
      return;
    }

    context.putImageData(page.imageData, 0, 0);
  }, [page.imageData]);

  return (
    <canvas
      aria-label={`Dark-mode preview of page ${page.pageNumber}`}
      className="h-auto w-full rounded-lg border border-white/6 bg-[#1a1a1a] object-contain"
      height={page.pixelHeight}
      ref={canvasRef}
      width={page.pixelWidth}
    />
  );
}

export function PagePreviews({ renderedPages }: PagePreviewsProps) {
  return (
    <section className="mx-auto grid w-full max-w-5xl gap-5 pb-6">
      {renderedPages.length === 0 ? (
        <div className="rounded-xl border border-white/10 bg-[#121212] px-6 py-14 text-center text-stone-400">
          <p className="text-lg text-stone-200">Dark-mode previews will appear here.</p>
          <p className="mt-2 text-sm leading-6 text-stone-500">
            The viewer keeps the work on-device and applies a custom dark remap to
            every rendered page.
          </p>
        </div>
      ) : (
        renderedPages.map((page) => (
          <article
            className="overflow-hidden rounded-xl border border-white/10 bg-[#1a1a1a] p-3"
            key={page.pageNumber}
          >
            <div className="mb-3 flex items-center justify-between gap-4 px-2 pt-1 text-sm text-stone-400">
              <span>Page {page.pageNumber}</span>
              <span>
                {page.displayWidth} x {page.displayHeight}
              </span>
            </div>
            <CanvasPage page={page} />
          </article>
        ))
      )}
    </section>
  );
}