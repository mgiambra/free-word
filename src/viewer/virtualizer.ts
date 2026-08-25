/**
 * Free Word: High-Performance Viewport Virtualizer
 * Renders only visible elements into DOM/Canvas to maintain
 * lightning-fast speeds and constant low memory regardless of document size.
 */

export interface VirtualItem {
  id: string | number;
  height: number;
  width: number;
  render: (container: HTMLElement) => Promise<void> | void;
  destroy?: (container: HTMLElement) => void;
}

export class DocumentVirtualizer {
  private container: HTMLElement;
  private observer: IntersectionObserver;
  private itemWrappers = new Map<HTMLElement, VirtualItem>();

  constructor(container: HTMLElement) {
    this.container = container;
    this.observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const el = entry.target as HTMLElement;
          const item = this.itemWrappers.get(el);
          if (!item) continue;

          if (entry.isIntersecting) {
            if (!el.dataset.rendered) {
              el.dataset.rendered = 'true';
              item.render(el);
            }
          } else {
            // Reclaim resources when scrolled out of view
            if (el.dataset.rendered) {
              delete el.dataset.rendered;
              if (item.destroy) {
                item.destroy(el);
              }
            }
          }
        }
      },
      {
        root: null,
        rootMargin: '500px 0px 500px 0px', // 500px prefetch buffer
        threshold: 0.01,
      }
    );
  }

  public setItems(items: VirtualItem[]): void {
    this.clear();

    // Use DocumentFragment for zero layout thrashing
    const fragment = document.createDocumentFragment();

    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      const wrapper = document.createElement('div');
      wrapper.className = 'pdf-page-wrapper';
      wrapper.style.width = `${item.width}px`;
      wrapper.style.height = `${item.height}px`;
      wrapper.style.minHeight = `${item.height}px`;
      wrapper.style.flexShrink = '0';
      wrapper.dataset.index = String(i);

      // Light placeholder while not intersected
      const placeholder = document.createElement('div');
      placeholder.className = 'pdf-page-placeholder';
      placeholder.textContent = `Page ${i + 1}`;
      wrapper.appendChild(placeholder);

      this.itemWrappers.set(wrapper, item);
      this.observer.observe(wrapper);
      fragment.appendChild(wrapper);
    }

    this.container.appendChild(fragment);
  }

  public clear(): void {
    this.observer.disconnect();
    for (const [el, item] of this.itemWrappers.entries()) {
      if (el.dataset.rendered && item.destroy) {
        item.destroy(el);
      }
    }
    this.itemWrappers.clear();
    this.container.innerHTML = '';
  }
}
