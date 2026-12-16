"use client";
import { memo, useCallback, useEffect, useRef, useState } from "react";
import type { ReadingPassage } from "@/lib/types";

/**
 * Reading passage with text highlighting. Highlights are DOM <mark> elements, so the
 * passage is memoised and never re-rendered by React while the candidate works.
 */
export const Passage = memo(function Passage({ passage }: { passage: ReadingPassage }) {
  const ref = useRef<HTMLDivElement>(null);
  const [menu, setMenu] = useState<{ x: number; y: number; onMark: boolean } | null>(null);
  const markTarget = useRef<HTMLElement | null>(null);

  const onMouseUp = useCallback((e: React.MouseEvent) => {
    const sel = window.getSelection();
    const target = e.target as HTMLElement;
    if (target.tagName === "MARK" && (!sel || sel.isCollapsed)) {
      markTarget.current = target;
      setMenu({ x: e.clientX, y: e.clientY, onMark: true });
      return;
    }
    if (!sel || sel.isCollapsed || !ref.current?.contains(sel.anchorNode)) return setMenu(null);
    setMenu({ x: e.clientX, y: e.clientY, onMark: false });
  }, []);

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (!(e.target as HTMLElement).closest("[data-hl-menu]") && !ref.current?.contains(e.target as Node)) setMenu(null);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const highlight = () => {
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed) return;
    const range = sel.getRangeAt(0);
    // Wrap each text node inside the range separately so highlights can cross paragraphs.
    const walker = document.createTreeWalker(range.commonAncestorContainer, NodeFilter.SHOW_TEXT);
    const nodes: Text[] = [];
    while (walker.nextNode()) {
      const t = walker.currentNode as Text;
      if (range.intersectsNode(t) && t.textContent?.trim()) nodes.push(t);
    }
    if (nodes.length === 0 && range.startContainer.nodeType === Node.TEXT_NODE) nodes.push(range.startContainer as Text);
    for (const node of nodes) {
      let start = 0;
      let end = node.length;
      if (node === range.startContainer) start = range.startOffset;
      if (node === range.endContainer) end = range.endOffset;
      if (start >= end) continue;
      const mid = node.splitText(start);
      mid.splitText(end - start);
      const mark = document.createElement("mark");
      mark.className = "hl";
      mid.parentNode!.replaceChild(mark, mid);
      mark.appendChild(mid);
    }
    sel.removeAllRanges();
    setMenu(null);
  };

  const unwrap = (m: Element) => {
    const parent = m.parentNode!;
    while (m.firstChild) parent.insertBefore(m.firstChild, m);
    parent.removeChild(m);
    parent.normalize();
  };

  const clearOne = () => {
    if (markTarget.current) unwrap(markTarget.current);
    markTarget.current = null;
    setMenu(null);
  };
  const clearAll = () => {
    ref.current?.querySelectorAll("mark.hl").forEach(unwrap);
    setMenu(null);
  };

  return (
    <div>
      <div ref={ref} onMouseUp={onMouseUp} className="leading-relaxed">
        <h2 className="text-[1.35em] font-bold">{passage.title}</h2>
        {passage.subtitle && <p className="exam-muted mt-1 mb-4 text-[0.85em] text-slate-500 italic">{passage.subtitle}</p>}
        {passage.paragraphs.map((p, i) => (
          <p key={i} className="mb-4 flex gap-3">
            {p.label && <b className="shrink-0">{p.label}</b>}
            <span className="whitespace-pre-line">{p.text}</span>
          </p>
        ))}
      </div>
      {menu && (
        <div data-hl-menu className="fixed z-50 flex gap-1 rounded-lg bg-slate-900 p-1 text-xs text-white shadow-lg" style={{ left: menu.x + 8, top: menu.y + 8 }}>
          {menu.onMark ? (
            <button className="rounded px-2 py-1 hover:bg-white/15" onClick={clearOne}>Remove highlight</button>
          ) : (
            <button className="rounded px-2 py-1 hover:bg-white/15" onMouseDown={(e) => e.preventDefault()} onClick={highlight}>Highlight</button>
          )}
          <button className="rounded px-2 py-1 hover:bg-white/15" onClick={clearAll}>Clear all</button>
        </div>
      )}
    </div>
  );
});
