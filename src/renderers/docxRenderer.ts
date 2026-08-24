import * as mammoth from 'mammoth';

export class DocxRenderer {
  private container: HTMLElement;

  constructor(container: HTMLElement) {
    this.container = container;
  }

  public async render(arrayBuffer: ArrayBuffer): Promise<number> {
    const startTime = performance.now();
    this.container.innerHTML = '';

    const result = await mammoth.convertToHtml({ arrayBuffer });
    const htmlContent = result.value;

    const docView = document.createElement('div');
    docView.className = 'text-document-view docx-body';
    docView.innerHTML = htmlContent;

    this.container.appendChild(docView);
    return performance.now() - startTime;
  }

  public destroy(): void {
    this.container.innerHTML = '';
  }
}
