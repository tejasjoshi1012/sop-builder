"use client";
import { useEffect, useRef, useState } from "react";
import { Loader2 } from "lucide-react";

/**
 * Draws every page of a PDF Blob onto <canvas> elements (via pdf.js).
 * Unlike an <iframe>, this works in every browser, on phones, and inside sandboxed frames.
 */
export function PdfPages({ blob }: { blob: Blob | null }) {
  const host = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"idle" | "busy" | "error">("idle");

  useEffect(() => {
    if (!blob || !host.current) return;
    let cancelled = false;
    const el = host.current;
    (async () => {
      setState("busy");
      try {
        const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
        pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdf.worker.min.mjs", document.baseURI).href;
        const doc = await pdfjs.getDocument({ data: new Uint8Array(await blob.arrayBuffer()) }).promise;
        if (cancelled) return;
        el.replaceChildren();
        const width = Math.min(el.clientWidth - 24, 900);
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        for (let n = 1; n <= doc.numPages; n++) {
          const page = await doc.getPage(n);
          if (cancelled) return;
          const base = page.getViewport({ scale: 1 });
          const scale = (width / base.width) * dpr;
          const vp = page.getViewport({ scale });
          const canvas = document.createElement("canvas");
          canvas.width = Math.floor(vp.width);
          canvas.height = Math.floor(vp.height);
          canvas.style.width = `${Math.floor(vp.width / dpr)}px`;
          canvas.style.height = `${Math.floor(vp.height / dpr)}px`;
          canvas.className = "mx-auto mb-3 block rounded bg-white shadow-md";
          canvas.setAttribute("aria-label", `Page ${n}`);
          el.appendChild(canvas);
          await page.render({ canvas, canvasContext: canvas.getContext("2d")!, viewport: vp }).promise;
        }
        if (!cancelled) setState("idle");
      } catch (e) {
        console.error(e);
        if (!cancelled) setState("error");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [blob]);

  return (
    <div className="relative h-[75vh] min-h-[480px] overflow-auto rounded-xl border border-slate-300 bg-slate-200 p-3">
      {state === "busy" ? (
        <div className="sticky top-0 z-10 mb-2 flex justify-center">
          <Loader2 className="animate-spin text-slate-500" size={18} />
        </div>
      ) : null}
      {state === "error" ? <p className="p-4 text-sm text-red-700">Preview unavailable — the PDF can still be downloaded.</p> : null}
      <div ref={host} />
    </div>
  );
}
