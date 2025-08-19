import React, { useCallback, useEffect, useRef, useState } from 'react';

// PUBLIC_INTERFACE
export default function SplitPane({ left, right, initialLeftWidth = 50, minLeft = 20, maxLeft = 80 }) {
  /** A horizontal resizable split pane. Left and right are React nodes. initialLeftWidth is in percent. */
  const containerRef = useRef(null);
  const [leftWidth, setLeftWidth] = useState(initialLeftWidth);
  const isDraggingRef = useRef(false);

  const onMouseDown = (e) => {
    e.preventDefault();
    isDraggingRef.current = true;
    document.body.style.userSelect = 'none';
    document.body.style.cursor = 'col-resize';
  };

  const onMouseMove = useCallback((e) => {
    if (!isDraggingRef.current || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    let percent = (x / rect.width) * 100;
    percent = Math.max(minLeft, Math.min(maxLeft, percent));
    setLeftWidth(percent);
  }, [minLeft, maxLeft]);

  const onMouseUp = useCallback(() => {
    if (isDraggingRef.current) {
      isDraggingRef.current = false;
      document.body.style.userSelect = '';
      document.body.style.cursor = '';
    }
  }, []);

  useEffect(() => {
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };
  }, [onMouseMove, onMouseUp]);

  return (
    <div
      ref={containerRef}
      className="split-pane"
      style={{ gridTemplateColumns: `${leftWidth}% 6px ${100 - leftWidth}%` }}
    >
      <div className="pane">{left}</div>
      <div className="divider" onMouseDown={onMouseDown} role="separator" aria-orientation="vertical" />
      <div className="pane">{right}</div>
    </div>
  );
}
