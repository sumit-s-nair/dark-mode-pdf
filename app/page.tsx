"use client";

import { ChangeEvent, DragEvent, useRef, useState, useTransition } from "react";
import { PagePreviews } from "./components/pdf-viewer/page-previews";
import { getPdfJsModule, renderDocumentPages } from "./components/pdf-viewer/pdf-renderer";
import type { RenderedPage } from "./components/pdf-viewer/types";
import { UploadPanel } from "./components/pdf-viewer/upload-panel";
import { ViewerIntro } from "./components/pdf-viewer/viewer-intro";

export default function Home() {
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isDragActive, setIsDragActive] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [isRendering, setIsRendering] = useState(false);
  const [pageCount, setPageCount] = useState(0);
  const [pdfName, setPdfName] = useState<string | null>(null);
  const [renderedPages, setRenderedPages] = useState<RenderedPage[]>([]);
  const [renderProgress, setRenderProgress] = useState(0);
  const renderRunRef = useRef(0);

  function clearRenderedPages() {
    setRenderedPages([]);
    setPageCount(0);
    setRenderProgress(0);
  }

  async function loadPdf(file: File) {
    const renderId = renderRunRef.current + 1;
    renderRunRef.current = renderId;
    clearRenderedPages();
    setErrorMessage(null);
    setIsRendering(true);
    setPdfName(file.name);

    try {
      const pdfJs = await getPdfJsModule();
      const documentData = new Uint8Array(await file.arrayBuffer());
      const loadingTask = pdfJs.getDocument({
        data: documentData,
        isEvalSupported: false,
        useWorkerFetch: false,
      });
      const pdfDocument = await loadingTask.promise;

      if (renderId !== renderRunRef.current) {
        await loadingTask.destroy();
        return;
      }

      setPageCount(pdfDocument.numPages);

      await renderDocumentPages(
        pdfDocument,
        (page) => {
          if (renderId !== renderRunRef.current) {
            return;
          }

          startTransition(() => {
            setRenderedPages((currentPages) => [...currentPages, page]);
            setRenderProgress(page.pageNumber);
          });
        },
        () => renderId !== renderRunRef.current,
      );

      await loadingTask.destroy();
    } catch (error) {
      clearRenderedPages();
      setPdfName(null);
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "The PDF could not be opened in the browser.",
      );
    } finally {
      if (renderId === renderRunRef.current) {
        setIsRendering(false);
      }
    }
  }

  function handlePickedFile(file: File | undefined) {
    if (!file) {
      return;
    }

    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      setErrorMessage("Please choose a valid PDF file.");
      return;
    }

    void loadPdf(file);
  }

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    handlePickedFile(event.target.files?.[0]);
    event.target.value = "";
  }

  function handleDragOver(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    event.dataTransfer.dropEffect = "copy";
    setIsDragActive(true);
  }

  function handleDragEnter(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    setIsDragActive(true);
  }

  function handleDragLeave(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    setIsDragActive(false);
  }

  function handleDrop(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    setIsDragActive(false);
    handlePickedFile(event.dataTransfer.files?.[0]);
  }

  const statusLabel = isRendering
    ? pageCount > 0
      ? `Rendering ${renderProgress}/${pageCount} pages locally`
      : "Opening PDF locally"
    : renderedPages.length > 0
      ? `${renderedPages.length} pages ready`
      : "No document loaded";

  return (
    <main className="min-h-screen bg-[#0f0f10] px-4 py-6 text-stone-100 sm:px-6">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
        <section className="rounded-2xl border border-white/10 bg-[#1a1a1a] p-5 sm:p-6">
          <div className="grid gap-5">
            <ViewerIntro />

            <UploadPanel
              errorMessage={errorMessage}
              isDragActive={isDragActive}
              isPending={isPending}
              isRendering={isRendering}
              onDrop={handleDrop}
              onDragEnter={handleDragEnter}
              onDragLeave={handleDragLeave}
              onDragOver={handleDragOver}
              onFileChange={handleFileChange}
              pageCount={pageCount}
              pdfName={pdfName}
              renderProgress={renderProgress}
              statusLabel={statusLabel}
            />
          </div>
        </section>

        <PagePreviews renderedPages={renderedPages} />
      </div>
    </main>
  );
}
