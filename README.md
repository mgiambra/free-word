<div align="center">

<img src="public/icon.png" width="120" height="120" alt="Free Word Logo" />

# FREE WORD

**Ultra-Fast Document Viewer, PDF Reader, Word Document Viewer & Pure Presentation Engine**

[![GitLab](https://img.shields.io/badge/GitLab-Repository-orange?logo=gitlab)](https://gitlab.com/mgiambra/free-word)
[![Platform](https://img.shields.io/badge/Platform-Windows%2010%20%2F%2011-blue?logo=windows)](https://dotnet.microsoft.com/)
[![License](https://img.shields.io/badge/License-MIT-green)](LICENSE)

</div>

---

## 📸 Visual Showcase

<div align="center">

### Free-Floating Starter Square & Desktop Dropzone
<img src="docs/images/freewordpic.JPG" width="340" alt="Free Word Free-Floating Starter Square" />
<p><i>Minimalist 200px × 200px etched square with unified black frame and dual-tone Serif Century branding.</i></p>

<br />

### Authentic Full-Page Document Presentation
<img src="docs/images/freewordpic2.JPG" width="480" alt="Free Word Reader Mode" />
&nbsp;&nbsp;&nbsp;&nbsp;
<img src="docs/images/freewordpic3.JPG" width="480" alt="Free Word Text Flow & Margins" />
<p><i>Clean physical paper sheets floating over dark desk canvas with pure jet-black typography and zero white bleed.</i></p>

<br />

### Official Application Identity
<img src="docs/images/watermarked_img_4198247345467674997.jpg" width="260" alt="Free Word Artwork" />
<p><i>Official brushwork icon artwork embedded in FreeWord.exe and Windows Explorer.</i></p>

</div>

---

## 🪶 What is Free Word?

**Free Word** is an instantaneous, zero-bloat desktop **Document Viewer**, **PDF Reader**, and **Word Document Viewer** engineered for pure readability and extreme performance. Designed from the ground up to replace heavy, slow word processors and PDF viewers, Free Word launches in milliseconds, consumes virtually no background resources, and displays your documents as clean, unencumbered physical paper sheets.

---

## 🔲 The Free-Floating Import Window

At resting state, Free Word sits on your desktop as a sleek, minimalist **free-floating square window**:

- **Floating Square Canvas**: A dark, etched square dropzone (`200px × 200px`) featuring subtle micro-grid geometry (`8px × 8px` cells) and an interactive reactive cursor highlight.
- **Unified Black Frame**: The entire square is enclosed in a solid black desktop frame with 100% reliable native window dragging on both the top bar and the surrounding black border.
- **Dual-Tone Serif Century Branding**: The top bar features the signature brand title — <span style="color:#f97316; font-weight:bold;">FREE</span> in vibrant orange and <span style="color:#a855f7; font-weight:bold;">WORD</span> in purple in Serif Century all-caps.
- **Morphing Window Architecture**:
  - **Instant Expansion**: Dropping or selecting any document immediately morphs the window into a full-height, authentic portrait reading sheet (standard 8.5" × 11" Letter / A4 paper proportions).
  - **Smart Collapse**: Closing the active document collapses the window back into the compact starter square without closing the program. Only closing the starter square exits the application.

---

## 📄 Supported File Formats

Free Word provides universal, high-fidelity rendering across all standard document and media types:

### 1. Microsoft Word Documents (`.docx`, `.doc`) — *Word Document Viewer*
- **Native XML Architecture**: Decompresses `word/document.xml` using JSZip and parses document structure via Mammoth.
- **Authentic Page Breaks**: Preserves Word XML `<w:br w:type="page"/>` and `<w:lastRenderedPageBreak/>` elements, rendering them as clean, solid 1px dividers across the page.
- **Pure Jet-Black Typography**: Text and headings render in crisp `#000000` with geometric precision, eliminating font bleeding on white paper.

### 2. Adobe PDF Documents (`.pdf`) — *High-DPI PDF Reader*
- **Off-Thread Web Worker Decoding**: PDF rendering is executed off the main UI thread via dedicated PDF.js web workers for instantaneous parsing.
- **3.0× High-DPI Supersampling**: Canvases are rendered with a 3.0× high-density backing store, ensuring text, tables, and vector lines remain razor-sharp with zero blur when zoomed in.
- **Non-Overlapping Virtualized Sheets**: Multi-page documents render in a vertical block stream with individual drop shadows, providing natural page-by-page reading.

### 3. Markdown Documents (`.md`, `.markdown`) — *Markdown Reader*
- **Instant GitHub-Flavored Markdown**: Parses headings, bold/italic text, tables, blockquotes, lists, and syntax-highlighted code blocks with zero lag.

### 4. Code & Plain Text Files (`.txt`, `.json`, `.csv`, `.log`, `.js`, `.ts`, `.py`, `.c`, `.cpp`, `.cs`, `.html`, `.css`, `.xml`, `.yaml`, `.sql`, etc.) — *Code & Text Viewer*
- **Universal Text Fallback**: Opens any plain text or source code file instantly with clean formatting and monospace typography.

### 5. Image Documents (`.png`, `.jpg`, `.jpeg`, `.webp`, `.svg`, `.bmp`, `.gif`) — *Image Viewer*
- **Zero-Lag Image Inspection**: Renders high-resolution images instantly with automatic centering and smooth viewport scaling.

---

## ⚡ Speed, Performance & Utility

| Metric | Free Word Benchmark | Industry Standard (e.g. MS Word / Acrobat) |
|---|---|---|
| **Cold Startup Time** | **< 30 ms** | 2,000 – 5,000 ms |
| **Initial Bundle Size (Starter Mode)** | **6.69 kB** (JS) + **6.92 kB** (CSS) | 150 – 500 MB |
| **Memory Footprint (Resting)** | **~95 MB** | 300 – 800 MB |
| **Code Splitting** | **100% Dynamic Imports** | Monolithic loading |
| **Document Load Latency** | **Instantaneous** (typically < 50 ms) | 1,000 – 3,000 ms |

### Key Utility Features:
- **Zero Framework Bloat**: Pure vanilla TypeScript frontend bundled with Vite; native C# WPF desktop shell utilizing Evergreen WebView2.
- **Center-Anchored Zooming**: Zooming in (`Ctrl + Wheel` / `Ctrl + +/-`) anchors symmetrically around the center axis of the document.
- **Starter Square Zoom Lock**: Zoom is locked to 1.0× on the starter square so it never distorts.
- **Native 4-Border Edge Pulling**: Integrated Win32 `WM_NCHITTEST` message hooks allow resizing and pulling all 4 window borders and all 4 corners freely.

---

## ⌨️ Keyboard & Navigation Controls

| Key / Action | Function |
|---|---|
| **`A`** or **`←` (Left Arrow)** | Pan left (when zoomed in) |
| **`D`** or **`→` (Right Arrow)** | Pan right (when zoomed in) |
| **`W`** or **`↑` (Up Arrow)** | Scroll up |
| **`S`** or **`↓` (Down Arrow)** | Scroll down |
| **`PageUp`** / **`Shift + Space`** | Scroll page up |
| **`PageDown`** / **`Space`** | Scroll page down |
| **`Home`** | Jump to document start |
| **`End`** | Jump to document end |
| **`Ctrl + Wheel`** / **`Ctrl + +/-`** | Zoom in / out (centered on document) |
| **`Esc`** or **`✕` (Top-Right Button)** | Close open document and return to starter square |
| **`✕` (on Starter Square)** | Exit program |
| **Double-Click Top Bar** | Maximize / Restore window |
| **Drag Window Borders / Corners** | Pull window edges to resize |

---

## 🛠️ Building & Development

### Prerequisites
- [Node.js](https://nodejs.org/) (v18+)
- [.NET 8.0 SDK](https://dotnet.microsoft.com/download/dotnet/8.0) (for Windows desktop build)

### Quick Start
```bash
# Clone the repository
git clone https://gitlab.com/mgiambra/free-word.git
cd free-word/Free\ Word

# Install dependencies
npm install

# Start local web dev server
npm run dev

# Build production bundle & compile desktop executable
npm run build
dotnet build desktop -c Release
```

---

## 🔒 Zero Unnecessary Files & Clean Shipping Policy

Free Word maintains a strict zero-bloat policy:
- **No Telemetry / No Tracking**: Free Word does not send data anywhere.
- **No Background Daemon Services**: Free Word exits completely when closed.
- **Zero Dead Weight**: All dependencies and assets are verified for active production utility.

---

<div align="center">
<b>FREE WORD</b> — Simple. Instant. Pure.
</div>
