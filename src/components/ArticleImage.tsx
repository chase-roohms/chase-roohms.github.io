import { useLayoutEffect, useRef, useState, type ComponentPropsWithoutRef } from 'react';
import { createPortal } from 'react-dom';
import { FiExternalLink, FiMaximize2, FiMinus, FiPlus, FiX } from 'react-icons/fi';

interface ViewerProps {
  src: string;
  preview?: string;
  alt: string;
  width: number;
  height: number;
  caption: string;
  onClose: () => void;
}

function ImageViewer({ src, preview, alt, width, height, caption, onClose }: ViewerProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const image = useRef<HTMLImageElement>(null);
  const description = useRef<HTMLParagraphElement>(null);
  // Browsers keep the current image visible while the next source loads.
  const [source, setSource] = useState<'preview' | 'original' | 'fallback'>(preview ? 'preview' : 'original');
  const [scrollableCaption, setScrollableCaption] = useState(false);
  const [fit, setFit] = useState(width);
  const [zoom, setZoom] = useState(1);
  const center = useRef({ x: .5, y: .5 });
  const drag = useRef<{ x: number; y: number; left: number; top: number } | null>(null);
  const moved = useRef(false);
  const maxZoom = Math.max(2, width / fit);
  const size = Math.min(zoom, maxZoom) * fit;

  useLayoutEffect(() => {
    const panel = viewport.current!;
    const text = description.current;
    dialog.current?.showModal();
    closeButton.current?.focus({ preventScroll: true });
    let firstMeasure = true;
    const measure = () => {
      const available = Math.min(panel.clientWidth, panel.clientHeight * width / height);
      if (!available) return;
      if (text) setScrollableCaption(text.scrollHeight > text.clientHeight);
      setFit(Math.min(width, available));
      // On a phone, fitting the entire image would repeat the thumbnail.
      if (firstMeasure && panel.clientWidth < 600) {
        setZoom(Math.max(1, Math.min(3, width / available, panel.clientHeight * width / height / available)));
      }
      firstMeasure = false;
    };
    const observer = new ResizeObserver(measure);
    observer.observe(panel);
    if (text) observer.observe(text);
    measure();
    return () => observer.disconnect();
  }, [width, height]);

  useLayoutEffect(() => {
    const panel = viewport.current!;
    panel.scrollLeft = panel.scrollWidth * center.current.x - panel.clientWidth / 2;
    panel.scrollTop = panel.scrollHeight * center.current.y - panel.clientHeight / 2;
  }, [size]);

  function zoomTo(next: number, x?: number, y?: number) {
    const bounds = image.current!.getBoundingClientRect();
    const panel = viewport.current!.getBoundingClientRect();
    center.current = {
      x: ((x ?? panel.left + panel.width / 2) - bounds.left) / bounds.width,
      y: ((y ?? panel.top + panel.height / 2) - bounds.top) / bounds.height,
    };
    setZoom(Math.max(1, Math.min(next, maxZoom)));
  }

  return createPortal(
    <dialog
      ref={dialog} className="image-viewer" aria-label="Image viewer" onClose={onClose}
      onKeyDown={event => {
        if (event.ctrlKey || event.metaKey || event.altKey) return;
        if (event.key === '+' || event.key === '=') zoomTo(zoom * 2);
        if (event.key === '-') zoomTo(zoom / 2);
        if (event.key === '0') zoomTo(1);
        if (event.key.startsWith('Arrow')) {
          event.preventDefault();
          const dx = Number(event.key === 'ArrowRight') - Number(event.key === 'ArrowLeft');
          const dy = Number(event.key === 'ArrowDown') - Number(event.key === 'ArrowUp');
          // WebKit needs explicit keyboard scrolling for both regions.
          const region = event.target === description.current ? description.current : viewport.current;
          region?.scrollBy(48 * dx, 48 * dy);
        }
      }}
    >
      <div className="viewer-tools">
        <a href={src} target="_blank" rel="noopener noreferrer" className="icon-button col-start-1 row-start-1"
          aria-label="Open original image in a new tab" title="Open original image in a new tab">
          <FiExternalLink size={19} aria-hidden="true" />
        </a>
        <div className="col-start-2 row-start-1 flex items-center rounded-full bg-white/10">
          <button type="button" className="icon-button" aria-label="Zoom out" title="Zoom out (−)"
            disabled={zoom === 1} onClick={() => zoomTo(zoom / 2)}>
            <FiMinus size={19} aria-hidden="true" />
          </button>
          <span role="status" className="text-center font-mono text-sm">
            {Math.round(size / width * 100)}%
          </span>
          <button type="button" className="icon-button" aria-label="Zoom in" title="Zoom in (+)"
            disabled={zoom >= maxZoom} onClick={() => zoomTo(zoom * 2)}>
            <FiPlus size={19} aria-hidden="true" />
          </button>
          <span className="h-5 w-px bg-white/25" />
          <button type="button" className="viewer-fit rounded-full text-sm font-medium hover:bg-white/15"
            title="Fit image (0)" aria-label="Fit image" onClick={() => zoomTo(1)}>Fit</button>
        </div>
        <button type="button" ref={closeButton} className="icon-button col-start-3 row-start-1 justify-self-end"
          aria-label="Close image" title="Close (Esc)" onClick={() => dialog.current?.close()}>
          <FiX size={23} aria-hidden="true" />
        </button>
      </div>
      <div
        ref={viewport}
        className="viewer-canvas" tabIndex={0} role="region" aria-label="Image detail"
        onClick={event => {
          if (moved.current) return;
          if (event.target === event.currentTarget) dialog.current?.close();
          else zoomTo(zoom > 1 ? 1 : 2, event.clientX, event.clientY);
        }}
        onPointerDown={event => {
          moved.current = false;
          if (event.pointerType !== 'mouse' || event.button !== 0 || zoom === 1) return;
          const panel = event.currentTarget;
          drag.current = { x: event.clientX, y: event.clientY, left: panel.scrollLeft, top: panel.scrollTop };
          (event.target as Element).setPointerCapture(event.pointerId);
        }}
        onPointerMove={event => {
          if (!drag.current) return;
          const { x, y, left, top } = drag.current;
          if (Math.hypot(x - event.clientX, y - event.clientY) < 3) return;
          moved.current = true;
          event.currentTarget.scrollTo(left + x - event.clientX, top + y - event.clientY);
        }}
        onLostPointerCapture={() => { drag.current = null; }}
      >
        <img ref={image} src={source === 'original' ? src : preview} alt={alt} width={width} height={height}
          onLoad={() => { if (source === 'preview') setSource('original'); }}
          onError={() => {
            if (source === 'preview') setSource('original');
            else if (preview) setSource('fallback');
          }}
          draggable={false} style={{ width: size, aspectRatio: `${width} / ${height}` }}
          className={zoom === 1 ? 'cursor-zoom-in' : 'cursor-grab active:cursor-grabbing'} />
      </div>
      {(caption || source === 'fallback') && (
        <p ref={description} tabIndex={scrollableCaption ? 0 : undefined} className="viewer-caption">
          {source === 'fallback' && <span role="status" className="block">Showing the preview. The original couldn’t load.</span>}
          {caption}
        </p>
      )}
    </dialog>,
    document.body,
  );
}

export default function ArticleImage({ src, alt = '', width, height, className, style, ...props }: ComponentPropsWithoutRef<'img'>) {
  const [viewer, setViewer] = useState<{ caption: string; preview?: string }>();
  return (
    <>
      <a
        href={src} aria-haspopup="dialog" aria-label={`Enlarge image: ${alt}`}
        className={`article-image not-prose ${className ?? ''}`} style={style}
        onClick={event => {
          if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
          event.preventDefault();
          // Give the native dialog a return target even on touch in Safari.
          event.currentTarget.focus({ preventScroll: true });
          const figure = event.currentTarget.closest('figure');
          const thumbnail = event.currentTarget.querySelector('img');
          setViewer({
            caption: figure?.querySelector('figcaption')?.textContent?.trim() ?? alt,
            preview: thumbnail?.naturalWidth && thumbnail.currentSrc !== thumbnail.src ? thumbnail.currentSrc : undefined,
          });
        }}
      >
        <img src={src} alt={alt} width={width} height={height} {...props} />
        <span aria-hidden="true" className="no-print"><FiMaximize2 size={15} /></span>
      </a>
      {viewer && src && (
        <ImageViewer src={src} alt={alt} width={Number(width)} height={Number(height)} {...viewer}
          onClose={() => setViewer(undefined)} />
      )}
    </>
  );
}
