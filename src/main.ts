// Free Word: Instantaneous Document Display Entry Point

const emptyState = document.getElementById('empty-state') as HTMLElement;
const dropZone = document.getElementById('drop-zone') as HTMLElement;
const viewerContainer = document.getElementById('viewer-container') as HTMLElement;
const documentViewport = document.getElementById('document-viewport') as HTMLElement;
const fileInput = document.getElementById('file-input') as HTMLInputElement;
const closeBtn = document.getElementById('close-btn') as HTMLButtonElement;
const speedBadge = document.getElementById('speed-badge') as HTMLElement;
const sampleDemoBtn = document.getElementById('sample-demo-btn') as HTMLButtonElement;

let currentRendererCleanup: (() => void) | null = null;
let badgeTimer: number | null = null;

function showSpeed(ms: number) {
  if (badgeTimer) clearTimeout(badgeTimer);
  speedBadge.textContent = `⚡ Rendered in ${ms.toFixed(1)}ms`;
  speedBadge.classList.add('show');
  badgeTimer = window.setTimeout(() => {
    speedBadge.classList.remove('show');
  }, 2200);
}

function openViewer() {
  emptyState.style.display = 'none';
  viewerContainer.classList.remove('hidden');
  document.body.classList.add('viewer-active');
  viewerContainer.scrollTop = 0;
}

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
}

// Close button and Escape key handlers
closeBtn.addEventListener('click', closeDocument);

window.addEventListener('keydown', (e: KeyboardEvent) => {
  if (e.key === 'Escape') {
    closeDocument();
    return;
  }

  // Keyboard navigation when document is active
  if (!viewerContainer.classList.contains('hidden')) {
    if (e.key === 'j' || e.key === 'ArrowDown') {
      viewerContainer.scrollBy({ top: 120, behavior: 'smooth' });
    } else if (e.key === 'k' || e.key === 'ArrowUp') {
      viewerContainer.scrollBy({ top: -120, behavior: 'smooth' });
    } else if (e.key === ' ' || e.key === 'PageDown') {
      e.preventDefault();
      viewerContainer.scrollBy({ top: window.innerHeight * 0.8, behavior: 'smooth' });
    } else if (e.key === 'PageUp') {
      e.preventDefault();
      viewerContainer.scrollBy({ top: -window.innerHeight * 0.8, behavior: 'smooth' });
    } else if (e.key === 'Home') {
      viewerContainer.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (e.key === 'End') {
      viewerContainer.scrollTo({ top: viewerContainer.scrollHeight, behavior: 'smooth' });
    }
  }
});

// Route and display file
async function handleFile(file: File) {
  const fileName = file.name.toLowerCase();
  openViewer();

  try {
    if (fileName.endsWith('.pdf')) {
      const { PdfRenderer } = await import('./renderers/pdfRenderer');
      const renderer = new PdfRenderer(documentViewport);
      currentRendererCleanup = () => renderer.destroy();

      const arrayBuffer = await file.arrayBuffer();
      const timeTaken = await renderer.render(arrayBuffer);
      showSpeed(timeTaken);
    } else if (fileName.endsWith('.docx') || fileName.endsWith('.doc')) {
      const { DocxRenderer } = await import('./renderers/docxRenderer');
      const renderer = new DocxRenderer(documentViewport);
      currentRendererCleanup = () => renderer.destroy();

      const arrayBuffer = await file.arrayBuffer();
      const timeTaken = await renderer.render(arrayBuffer);
      showSpeed(timeTaken);
    } else if (fileName.endsWith('.md') || fileName.endsWith('.markdown')) {
      const { TextRenderer } = await import('./renderers/textRenderer');
      const renderer = new TextRenderer(documentViewport);
      currentRendererCleanup = () => renderer.destroy();

      const text = await file.text();
      const timeTaken = await renderer.renderMarkdown(text);
      showSpeed(timeTaken);
    } else if (fileName.endsWith('.html') || fileName.endsWith('.htm')) {
      const { TextRenderer } = await import('./renderers/textRenderer');
      const renderer = new TextRenderer(documentViewport);
      currentRendererCleanup = () => renderer.destroy();

      const html = await file.text();
      const timeTaken = renderer.renderHtml(html);
      showSpeed(timeTaken);
    } else if (/\.(png|jpe?g|webp|gif|svg|bmp)$/i.test(fileName)) {
      const { ImageRenderer } = await import('./renderers/imageRenderer');
      const renderer = new ImageRenderer(documentViewport);
      const url = URL.createObjectURL(file);
      currentRendererCleanup = () => {
        renderer.destroy();
        URL.revokeObjectURL(url);
      };

      const timeTaken = renderer.render(url);
      showSpeed(timeTaken);
    } else {
      // Default to high-speed text display
      const { TextRenderer } = await import('./renderers/textRenderer');
      const renderer = new TextRenderer(documentViewport);
      currentRendererCleanup = () => renderer.destroy();

      const text = await file.text();
      const timeTaken = renderer.renderPlainText(text);
      showSpeed(timeTaken);
    }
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
    dropZone.classList.add('drag-over');
  });
});

['dragleave', 'drop'].forEach(eventName => {
  window.addEventListener(eventName, (e) => {
    e.preventDefault();
    e.stopPropagation();
    dropZone.classList.remove('drag-over');
  });
});

window.addEventListener('drop', (e: DragEvent) => {
  if (e.dataTransfer && e.dataTransfer.files.length > 0) {
    handleFile(e.dataTransfer.files[0]);
  }
});

// Sample Demo Button
sampleDemoBtn?.addEventListener('click', async () => {
  openViewer();
  const { TextRenderer } = await import('./renderers/textRenderer');
  const renderer = new TextRenderer(documentViewport);
  currentRendererCleanup = () => renderer.destroy();

  const sampleMarkdown = `
# Free Word: Lightning Fast Document Display

Welcome to **Free Word** — built for low computer intensity, instant loading, and zero UI clutter.

---

### Core Highlights
* **Zero Bloat**: No runtime framework overhead. Pure vanilla TypeScript and high-performance Web Workers.
* **Instant Opening**: Micro-chunked dynamic loaders ensure sub-millisecond initial boots.
* **Memory Virtualization**: Only currently visible pages are kept in DOM/Canvas.
* **Pure Focus**: Only your document and a minimal Close button.

### Keyboard Shortcuts
| Key | Action |
| --- | --- |
| \`Esc\` | Close current document |
| \`j\` / \`↓\` | Scroll down |
| \`k\` / \`↑\` | Scroll up |
| \`Space\` / \`PgDn\` | Scroll page down |
| \`PgUp\` | Scroll page up |
| \`Home\` / \`End\` | Jump to top / bottom |

> *"Simplicity is prerequisite for reliability."* — Edsger W. Dijkstra
`;

  const timeTaken = await renderer.renderMarkdown(sampleMarkdown);
  showSpeed(timeTaken);
});
