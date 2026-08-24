export class ImageRenderer {
  private container: HTMLElement;

  constructor(container: HTMLElement) {
    this.container = container;
  }

  public render(url: string): number {
    const startTime = performance.now();
    this.container.innerHTML = '';

    const wrap = document.createElement('div');
    wrap.className = 'image-document-view';

    const img = document.createElement('img');
    img.src = url;
    img.alt = 'Document view';

    wrap.appendChild(img);
    this.container.appendChild(wrap);
    return performance.now() - startTime;
  }

  public destroy(): void {
    this.container.innerHTML = '';
  }
}
