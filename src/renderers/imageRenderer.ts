export class ImageRenderer {
  private container: HTMLElement;
  private cleanups: (() => void)[] = [];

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
    img.className = 'zoomable-image';

    let scale = 1.0;
    let isDragging = false;
    let startX = 0;
    let startY = 0;
    let translateX = 0;
    let translateY = 0;
    let didDrag = false;

    const updateTransform = () => {
      if (scale <= 1.0) {
        scale = 1.0;
        translateX = 0;
        translateY = 0;
        img.style.transform = '';
        img.style.cursor = 'zoom-in';
        wrap.classList.remove('is-zoomed');
      } else {
        img.style.transform = `translate(${translateX}px, ${translateY}px) scale(${scale})`;
        img.style.cursor = isDragging ? 'grabbing' : 'grab';
        wrap.classList.add('is-zoomed');
      }
    };

    const onClick = () => {
      if (didDrag) {
        didDrag = false;
        return;
      }
      if (scale === 1.0) {
        scale = 2.2;
      } else {
        scale = 1.0;
      }
      translateX = 0;
      translateY = 0;
      updateTransform();
    };

    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || wrap.classList.contains('is-zoomed')) {
        e.preventDefault();
        const delta = e.deltaY < 0 ? 0.25 : -0.25;
        scale = Math.min(Math.max(1.0, scale + delta), 6.0);
        if (scale === 1.0) {
          translateX = 0;
          translateY = 0;
        }
        updateTransform();
      }
    };

    const onMouseDown = (e: MouseEvent) => {
      if (scale > 1.0 && e.button === 0) {
        isDragging = true;
        didDrag = false;
        startX = e.clientX - translateX;
        startY = e.clientY - translateY;
        img.style.cursor = 'grabbing';
        e.preventDefault();
      }
    };

    const onMouseMove = (e: MouseEvent) => {
      if (isDragging && scale > 1.0) {
        const newX = e.clientX - startX;
        const newY = e.clientY - startY;
        if (Math.abs(newX - translateX) > 3 || Math.abs(newY - translateY) > 3) {
          didDrag = true;
        }
        translateX = newX;
        translateY = newY;
        updateTransform();
      }
    };

    const onMouseUp = () => {
      if (isDragging) {
        isDragging = false;
        img.style.cursor = scale > 1.0 ? 'grab' : 'zoom-in';
      }
    };

    img.addEventListener('click', onClick);
    wrap.addEventListener('wheel', onWheel, { passive: false });
    img.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);

    this.cleanups.push(() => {
      img.removeEventListener('click', onClick);
      wrap.removeEventListener('wheel', onWheel);
      img.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    });

    wrap.appendChild(img);
    this.container.appendChild(wrap);
    return performance.now() - startTime;
  }

  public destroy(): void {
    for (const c of this.cleanups) c();
    this.cleanups = [];
    this.container.innerHTML = '';
  }
}
