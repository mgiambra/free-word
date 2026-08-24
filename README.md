# Free Word

An ultra-lightweight, zero-bloat, instantaneous document display designed for minimal computer intensity.

## Principles

1. **Zero Framework Overhead**: Vanilla TypeScript and micro-bundle architecture with code-splitting.
2. **Instant Startup**: Viewport virtualization renders documents like a flash of lightning.
3. **Pure Document Presentation**: No unnecessary UI chrome — only your document and a sleek close button.
4. **Off-Thread Decoding**: PDF and document decompression is handled off the main UI thread.

## Supported Formats

- **PDF** (`.pdf`) via virtualized canvas streaming
- **Word Documents** (`.docx`, `.doc`)
- **Markdown** (`.md`, `.markdown`)
- **Plain Text / Code** (`.txt`, source files)
- **HTML / Rich Text** (`.html`, `.htm`, `.rtf`)
- **Images** (`.png`, `.jpg`, `.jpeg`, `.webp`, `.svg`)

## Getting Started

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

## Keyboard Shortcuts

- `Esc`: Close document
- `j` / `↓`: Scroll down
- `k` / `↑`: Scroll up
- `Space` / `PageDown`: Scroll page down
- `PageUp`: Scroll page up
- `Home` / `End`: Jump to top / bottom
