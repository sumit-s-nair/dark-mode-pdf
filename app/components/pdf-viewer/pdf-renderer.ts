import type { PDFDocumentProxy } from "pdfjs-dist";

import { applySmartDarkMode, clampScale } from "./smart-dark-mode";
import type { RenderedPage } from "./types";

const PREVIEW_WIDTH = 1240;
const MAX_DEVICE_PIXEL_RATIO = 2.5;
const RENDER_SUPERSAMPLE = 2;
const MAX_RENDER_SCALE = 6;

let pdfJsModulePromise: Promise<typeof import("pdfjs-dist")> | null = null;

export async function getPdfJsModule() {
  if (!pdfJsModulePromise) {
    pdfJsModulePromise = import("pdfjs-dist").then((module) => {
      module.GlobalWorkerOptions.workerSrc = new URL(
        "pdfjs-dist/build/pdf.worker.min.mjs",
        import.meta.url,
      ).toString();

      return module;
    });
  }

  return pdfJsModulePromise;
}

export async function renderDocumentPages(
  pdfDocument: PDFDocumentProxy,
  onPageRendered: (page: RenderedPage) => void,
  isCancelled: () => boolean,
) {
  for (let pageNumber = 1; pageNumber <= pdfDocument.numPages; pageNumber += 1) {
    if (isCancelled()) {
      break;
    }

    const page = await pdfDocument.getPage(pageNumber);
    const baseViewport = page.getViewport({ scale: 1 });
    const displayScale = clampScale(PREVIEW_WIDTH / baseViewport.width, 1.25, 2.4);
    const deviceScale = clampScale(
      window.devicePixelRatio || 1,
      1,
      MAX_DEVICE_PIXEL_RATIO,
    );
    const renderScale = clampScale(
      displayScale * deviceScale * RENDER_SUPERSAMPLE,
      displayScale,
      MAX_RENDER_SCALE,
    );
    const viewport = page.getViewport({ scale: renderScale });
    const displayViewport = page.getViewport({ scale: displayScale });
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d", {
      alpha: false,
      willReadFrequently: true,
    });

    if (!context) {
      throw new Error("Could not create a canvas context for PDF rendering.");
    }

    canvas.width = Math.floor(viewport.width);
    canvas.height = Math.floor(viewport.height);

    await page.render({ canvas, canvasContext: context, viewport }).promise;

    if (isCancelled()) {
      break;
    }

    const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
    applySmartDarkMode(imageData);

    onPageRendered({
      displayHeight: Math.floor(displayViewport.height),
      displayWidth: Math.floor(displayViewport.width),
      imageData,
      pageNumber,
      pixelHeight: canvas.height,
      pixelWidth: canvas.width,
    });

    await new Promise<void>((resolve) => {
      requestAnimationFrame(() => resolve());
    });
  }
}