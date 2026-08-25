import * as pdfjsLib from 'pdfjs-dist';
import { DocumentVirtualizer, VirtualItem } from '../viewer/virtualizer';

// Fast web worker initialization for PDF decoding
pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url
).toString();

export class PdfRenderer {
  private virtualizer: DocumentVirtualizer;
  private currentDoc: pdfjsLib.PDFDocumentProxy | null = null;

  constructor(container: HTMLElement) {
    this.virtualizer = new DocumentVirtualizer(container);
  }

  public async render(data: ArrayBuffer): Promise<number> {
    const startTime = performance.now();

    const loadingTask = pdfjsLib.getDocument({
      data,
      cMapUrl: 'https://unpkg.com/pdfjs-dist/cmaps/',
      cMapPacked: true,
      standardFontDataUrl: 'https://unpkg.com/pdfjs-dist/standard_fonts/',
    });

    const pdfDoc = await loadingTask.promise;
    this.currentDoc = pdfDoc;
    const numPages = pdfDoc.numPages;

    // Set standard document paper target width (680px matches physical Letter/A4 sheet size)
    const maxTargetWidth = 680;

    const items: VirtualItem[] = [];

    for (let pageNum = 1; pageNum <= numPages; pageNum++) {
      const pageIndex = pageNum;
      const page = await pdfDoc.getPage(pageIndex);
      const unscaledViewport = page.getViewport({ scale: 1 });

      const scale = maxTargetWidth / unscaledViewport.width;
      const targetWidth = Math.round(unscaledViewport.width * scale);
      const targetHeight = Math.round(unscaledViewport.height * scale);

      items.push({
        id: pageIndex,
        width: targetWidth,
        height: targetHeight,
        render: async (wrapper: HTMLElement) => {
          if (!this.currentDoc) return;
          const pageObj = await this.currentDoc.getPage(pageIndex);
          const viewport = pageObj.getViewport({ scale });

          const dpr = Math.max((window.devicePixelRatio || 1) * 2, 3);
          const canvas = document.createElement('canvas');
          canvas.className = 'pdf-page-canvas';
          canvas.width = Math.floor(viewport.width * dpr);
          canvas.height = Math.floor(viewport.height * dpr);
          canvas.style.width = `${viewport.width}px`;
          canvas.style.height = `${viewport.height}px`;

          const ctx = canvas.getContext('2d', { alpha: false });
          if (!ctx) return;

          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';
          ctx.scale(dpr, dpr);

          const renderContext = {
            canvasContext: ctx,
            viewport: viewport,
          };

          await pageObj.render(renderContext).promise;

          wrapper.innerHTML = '';
          wrapper.appendChild(canvas);
        },
        destroy: (wrapper: HTMLElement) => {
          wrapper.innerHTML = '';
          const placeholder = document.createElement('div');
          placeholder.className = 'pdf-page-placeholder';
          placeholder.textContent = `Page ${pageIndex}`;
          wrapper.appendChild(placeholder);
        },
      });
    }

    this.virtualizer.setItems(items);
    return performance.now() - startTime;
  }

  public destroy(): void {
    if (this.currentDoc) {
      this.currentDoc.destroy();
      this.currentDoc = null;
    }
    this.virtualizer.clear();
  }
}
