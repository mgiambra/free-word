import * as mammoth from 'mammoth';

export class DocxRenderer {
  private container: HTMLElement;

  constructor(container: HTMLElement) {
    this.container = container;
  }

  public async render(arrayBuffer: ArrayBuffer): Promise<number> {
    const startTime = performance.now();
    this.container.innerHTML = '';

    const options = {
      styleMap: [
        "p[style-name='page break'] => div.docx-page-break",
        "p[style-name='Page Break'] => div.docx-page-break",
        "r[style-name='page break'] => div.docx-page-break",
        "r[style-name='Page Break'] => div.docx-page-break"
      ]
    };

    const result = await mammoth.convertToHtml({ arrayBuffer }, options);
    const htmlContent = result.value;

    // Check for explicit page break tags or <hr> delimiters
    const pageBreakRegex = /<div class="docx-page-break"><\/div>|<hr\s*\/?>/i;

    if (pageBreakRegex.test(htmlContent)) {
      const pageSections = htmlContent.split(pageBreakRegex);
      const fragment = document.createDocumentFragment();

      pageSections.forEach((sectionHtml) => {
        const trimmed = sectionHtml.trim();
        if (trimmed.length > 0) {
          const pageView = document.createElement('div');
          pageView.className = 'text-document-view docx-page';
          pageView.innerHTML = trimmed;
          fragment.appendChild(pageView);
        }
      });

      this.container.appendChild(fragment);
    } else {
      const docView = document.createElement('div');
      docView.className = 'text-document-view docx-page';
      docView.innerHTML = htmlContent;
      this.container.appendChild(docView);
    }

    return performance.now() - startTime;
  }

  public destroy(): void {
    this.container.innerHTML = '';
  }
}
