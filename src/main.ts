// Free Word: Reactive Minimalist Document Display

const emptyState = document.getElementById('empty-state') as HTMLElement;
const squareDropzone = document.getElementById('square-dropzone') as HTMLElement;
const fileInput = document.getElementById('file-input') as HTMLInputElement;
const viewerContainer = document.getElementById('viewer-container') as HTMLElement;
const documentViewport = document.getElementById('document-viewport') as HTMLElement;
const speedBadge = document.getElementById('speed-badge') as HTMLElement;

let currentRendererCleanup: (() => void) | null = null;
let badgeTimer: number | null = null;

// Speed indicator toast
declare global {
  interface Window {
    electronAPI?: {
      expandWindow: () => void;
      collapseWindow: () => void;
      closeWindow: () => void;
    };
    chrome?: {
      webview?: {
        postMessage: (message: string) => void;
      };
    };
  }
}

function showSpeed(ms: number) {
  if (badgeTimer) clearTimeout(badgeTimer);
  speedBadge.textContent = `⚡ Opened in ${ms.toFixed(1)}ms`;
  speedBadge.classList.add('show');
  badgeTimer = window.setTimeout(() => {
    speedBadge.classList.remove('show');
  }, 2000);
}

// Open Viewer shell
function openViewer() {
  emptyState.style.display = 'none';
  viewerContainer.classList.remove('hidden');
  document.body.classList.add('viewer-active');
  viewerContainer.scrollTop = 0;
  window.electronAPI?.expandWindow();
  window.chrome?.webview?.postMessage('window-expand');
}

// Close document and return to square
export function closeDocument() {
  if (currentRendererCleanup) {
    currentRendererCleanup();
    currentRendererCleanup = null;
  }
  documentViewport.innerHTML = '';
  viewerContainer.classList.add('hidden');
  document.body.classList.remove('viewer-active');
  emptyState.style.display = 'flex';
  fileInput.value = '';
  window.electronAPI?.collapseWindow();
  window.chrome?.webview?.postMessage('window-collapse');
}

(window as any).closeDocument = closeDocument;

// Expose direct file opening from native OS
export async function openFileDirect(base64Data: string, fileName: string) {
  try {
    const binaryString = atob(base64Data);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    const file = new File([bytes], fileName);
    await handleFile(file);
  } catch (err) {
    console.error('Failed to open file direct:', err);
  }
}

(window as any).openFileDirect = openFileDirect;

// Border dragging handler
emptyState.addEventListener('mousedown', (e: MouseEvent) => {
  if (e.target === emptyState) {
    window.chrome?.webview?.postMessage('drag-move');
  }
});

// Background dragging handler for Reader Window
viewerContainer.addEventListener('mousedown', (e: MouseEvent) => {
  if (e.target === viewerContainer || e.target === documentViewport) {
    window.chrome?.webview?.postMessage('drag-move');
  }
});

// Click square to trigger file dialog
squareDropzone.addEventListener('click', () => {
  fileInput.click();
});

squareDropzone.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    fileInput.click();
  }
});

// Interactive dynamic mouse tracking for inner etched highlight
squareDropzone.addEventListener('mousemove', (e: MouseEvent) => {
  const rect = squareDropzone.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;
  squareDropzone.style.setProperty('--mouse-x', `${x}px`);
  squareDropzone.style.setProperty('--mouse-y', `${y}px`);
});

// Auto center document horizontally
export function centerDocumentViewport() {
  requestAnimationFrame(() => {
    if (viewerContainer && viewerContainer.scrollWidth > viewerContainer.clientWidth) {
      viewerContainer.scrollLeft = (viewerContainer.scrollWidth - viewerContainer.clientWidth) / 2;
    }
  });
}

// Lock zoom on starter square & center zoom on document view
window.addEventListener('wheel', (e: WheelEvent) => {
  if (e.ctrlKey) {
    if (viewerContainer.classList.contains('hidden')) {
      e.preventDefault();
    } else {
      setTimeout(centerDocumentViewport, 20);
    }
  }
}, { passive: false });

window.addEventListener('resize', () => {
  if (!viewerContainer.classList.contains('hidden')) {
    centerDocumentViewport();
  }
});

// Keyboard navigation (W / S / A / D / Arrow keys / Esc)
window.addEventListener('keydown', (e: KeyboardEvent) => {
  // Prevent Ctrl +/- zoom on starter square
  if (e.ctrlKey && (e.key === '+' || e.key === '-' || e.key === '=' || e.key === '_')) {
    if (viewerContainer.classList.contains('hidden')) {
      e.preventDefault();
      return;
    } else {
      setTimeout(centerDocumentViewport, 50);
    }
  }

  if (e.key === 'Escape') {
    closeDocument();
    return;
  }

  // Active document reading navigation
  if (!viewerContainer.classList.contains('hidden')) {
    const key = e.key.toLowerCase();

    // Vertical Movement (W / S / Up / Down)
    if (key === 'w' || e.key === 'ArrowUp') {
      e.preventDefault();
      viewerContainer.scrollBy({ top: -140, behavior: 'smooth' });
    } else if (key === 's' || e.key === 'ArrowDown') {
      e.preventDefault();
      viewerContainer.scrollBy({ top: 140, behavior: 'smooth' });
    }
    // Horizontal Movement (A / D / Left / Right when zoomed in)
    else if (key === 'a' || e.key === 'ArrowLeft') {
      e.preventDefault();
      viewerContainer.scrollBy({ left: -140, behavior: 'smooth' });
    } else if (key === 'd' || e.key === 'ArrowRight') {
      e.preventDefault();
      viewerContainer.scrollBy({ left: 140, behavior: 'smooth' });
    }
    // Paging
    else if (e.key === 'PageUp' || (e.key === ' ' && e.shiftKey)) {
      e.preventDefault();
      viewerContainer.scrollBy({ top: -window.innerHeight * 0.85, behavior: 'smooth' });
    } else if (e.key === 'PageDown' || e.key === ' ') {
      e.preventDefault();
      viewerContainer.scrollBy({ top: window.innerHeight * 0.85, behavior: 'smooth' });
    } else if (e.key === 'Home') {
      viewerContainer.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
    } else if (e.key === 'End') {
      viewerContainer.scrollTo({ top: viewerContainer.scrollHeight, behavior: 'smooth' });
    }
  }
});

// Pre-warmed module references for instant 0.00ms dispatch
let pdfModule: typeof import('./renderers/pdfRenderer') | null = null;
let docxModule: typeof import('./renderers/docxRenderer') | null = null;
let textModule: typeof import('./renderers/textRenderer') | null = null;
let imageModule: typeof import('./renderers/imageRenderer') | null = null;

function prewarmRenderers() {
  const idle = (window as any).requestIdleCallback || ((cb: () => void) => setTimeout(cb, 50));
  idle(async () => {
    try {
      const [t, d, p, img] = await Promise.all([
        import('./renderers/textRenderer'),
        import('./renderers/docxRenderer'),
        import('./renderers/pdfRenderer'),
        import('./renderers/imageRenderer')
      ]);
      textModule = t;
      docxModule = d;
      pdfModule = p;
      imageModule = img;
    } catch { }
  });
}
prewarmRenderers();

// Open / Process Document (Single Document mode)
async function handleFile(file: File) {
  // Always close previous doc cleanly first
  if (currentRendererCleanup) {
    currentRendererCleanup();
    currentRendererCleanup = null;
  }

  openViewer();
  const fileName = file.name.toLowerCase();

  try {
    if (fileName.endsWith('.pdf')) {
      const { PdfRenderer } = pdfModule || await import('./renderers/pdfRenderer');
      const renderer = new PdfRenderer(documentViewport);
      currentRendererCleanup = () => renderer.destroy();

      const arrayBuffer = await file.arrayBuffer();
      const timeTaken = await renderer.render(arrayBuffer);
      showSpeed(timeTaken);
    } else if (fileName.endsWith('.docx') || fileName.endsWith('.doc')) {
      const { DocxRenderer } = docxModule || await import('./renderers/docxRenderer');
      const renderer = new DocxRenderer(documentViewport);
      currentRendererCleanup = () => renderer.destroy();

      const arrayBuffer = await file.arrayBuffer();
      const timeTaken = await renderer.render(arrayBuffer);
      showSpeed(timeTaken);
    } else if (fileName.endsWith('.md') || fileName.endsWith('.markdown')) {
      const { TextRenderer } = textModule || await import('./renderers/textRenderer');
      const renderer = new TextRenderer(documentViewport);
      currentRendererCleanup = () => renderer.destroy();

      const text = await file.text();
      const timeTaken = await renderer.renderMarkdown(text);
      showSpeed(timeTaken);
    } else if (fileName.endsWith('.html') || fileName.endsWith('.htm')) {
      const { TextRenderer } = textModule || await import('./renderers/textRenderer');
      const renderer = new TextRenderer(documentViewport);
      currentRendererCleanup = () => renderer.destroy();

      const html = await file.text();
      const timeTaken = renderer.renderHtml(html);
      showSpeed(timeTaken);
    } else if (/\.(png|jpe?g|webp|gif|svg|bmp)$/i.test(fileName)) {
      const { ImageRenderer } = imageModule || await import('./renderers/imageRenderer');
      const renderer = new ImageRenderer(documentViewport);
      const url = URL.createObjectURL(file);
      currentRendererCleanup = () => {
        renderer.destroy();
        URL.revokeObjectURL(url);
      };

      const timeTaken = renderer.render(url);
      showSpeed(timeTaken);
    } else {
      // Universal fast-path fallback for any text document (txt, json, csv, log, js, ts, py, etc.)
      const { TextRenderer } = textModule || await import('./renderers/textRenderer');
      const renderer = new TextRenderer(documentViewport);
      currentRendererCleanup = () => renderer.destroy();

      const text = await file.text();
      const timeTaken = renderer.renderPlainText(text);
      showSpeed(timeTaken);
    }
    centerDocumentViewport();
  } catch (err) {
    console.error('Failed to display document:', err);
    documentViewport.innerHTML = `
      <div class="text-document-view" style="color: #ef4444;">
        <h3>Unable to display document</h3>
        <p>${(err as Error).message}</p>
      </div>
    `;
  }
}

// File input handler
fileInput.addEventListener('change', (e: Event) => {
  const target = e.target as HTMLInputElement;
  if (target.files && target.files.length > 0) {
    handleFile(target.files[0]);
  }
});

// Drag and drop handlers
['dragenter', 'dragover'].forEach(eventName => {
  window.addEventListener(eventName, (e) => {
    e.preventDefault();
    e.stopPropagation();
    squareDropzone.classList.add('drag-over');
  });
});

['dragleave', 'drop'].forEach(eventName => {
  window.addEventListener(eventName, (e) => {
    e.preventDefault();
    e.stopPropagation();
    squareDropzone.classList.remove('drag-over');
  });
});

window.addEventListener('drop', (e: DragEvent) => {
  if (e.dataTransfer && e.dataTransfer.files.length > 0) {
    handleFile(e.dataTransfer.files[0]);
  }
});
