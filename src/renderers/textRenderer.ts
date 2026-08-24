import { marked } from 'marked';

export class TextRenderer {
  private container: HTMLElement;

  constructor(container: HTMLElement) {
    this.container = container;
  }

  public async renderMarkdown(text: string): Promise<number> {
    const startTime = performance.now();
    this.container.innerHTML = '';

    const htmlContent = await marked.parse(text);

    const docView = document.createElement('div');
    docView.className = 'text-document-view markdown-body';
    docView.innerHTML = htmlContent;

    this.container.appendChild(docView);
    return performance.now() - startTime;
  }

  public renderPlainText(text: string): number {
    const startTime = performance.now();
    this.container.innerHTML = '';

    const docView = document.createElement('div');
    docView.className = 'text-document-view';

    const pre = document.createElement('pre');
    pre.textContent = text;
    docView.appendChild(pre);

    this.container.appendChild(docView);
    return performance.now() - startTime;
  }

  public renderHtml(html: string): number {
    const startTime = performance.now();
    this.container.innerHTML = '';

    const docView = document.createElement('div');
    docView.className = 'text-document-view';
    docView.innerHTML = html;

    this.container.appendChild(docView);
    return performance.now() - startTime;
  }

  public destroy(): void {
    this.container.innerHTML = '';
  }
}
