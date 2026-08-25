import * as mammoth from 'mammoth';
import JSZip from 'jszip';

export class DocxRenderer {
  private container: HTMLElement;

  constructor(container: HTMLElement) {
    this.container = container;
  }

  public async render(arrayBuffer: ArrayBuffer): Promise<number> {
    const startTime = performance.now();
    this.container.innerHTML = '';

    let bufferToRender = arrayBuffer;

    try {
      // Preprocess DOCX XML to preserve Word page breaks and rendered page breaks
      const zip = await JSZip.loadAsync(arrayBuffer);
      const documentXmlFile = zip.file('word/document.xml');

      if (documentXmlFile) {
        let xmlContent = await documentXmlFile.async('string');

        // Match hard page breaks (<w:br w:type="page"/>) and rendered page breaks (<w:lastRenderedPageBreak/>)
        const pageBreakPattern = /<w:br\b[^>]*w:type="page"[^>]*\/?>|<w:lastRenderedPageBreak\b[^>]*\/?>/gi;

        if (pageBreakPattern.test(xmlContent)) {
          xmlContent = xmlContent.replace(
            pageBreakPattern,
            '<w:r><w:t>{{__FREEWORD_PAGE_BREAK__}}</w:t></w:r>'
          );

          zip.file('word/document.xml', xmlContent);
          bufferToRender = await zip.generateAsync({ type: 'arraybuffer' });
        }
      }
    } catch {
      // Fallback to original buffer if zip modification fails
      bufferToRender = arrayBuffer;
    }

    const result = await mammoth.convertToHtml({ arrayBuffer: bufferToRender });
    let htmlContent = result.value;

    const pageDividerHtml = `
      <div class="docx-page-divider">
        <div class="docx-page-divider-line"></div>
        <span class="docx-page-divider-label">Page Break</span>
      </div>
    `;

    // Replace page break tokens with thin visible page break line
    htmlContent = htmlContent.replace(
      /<p>\s*{{__FREEWORD_PAGE_BREAK__}}\s*<\/p>|{{__FREEWORD_PAGE_BREAK__}}/g,
      pageDividerHtml
    );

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
