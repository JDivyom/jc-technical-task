"use client";

import { useEffect, useRef, useState } from "react";

interface TruncatedPreviewProps {
  text: string;
  ariaLabel: string;
  className?: string;
}

export function TruncatedPreview({ text, ariaLabel, className = "" }: TruncatedPreviewProps) {
  const textRef = useRef<HTMLDivElement | null>(null);
  const [isTruncated, setIsTruncated] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  useEffect(() => {
    const node = textRef.current;
    if (!node) {
      return;
    }

    const updateTruncation = () => {
      const truncated = node.scrollWidth > node.clientWidth;
      setIsTruncated(truncated);
      if (!truncated) {
        setShowPreview(false);
      }
    };

    updateTruncation();

    const observer = new ResizeObserver(updateTruncation);
    observer.observe(node);
    return () => observer.disconnect();
  }, [text]);

  return (
    <div className="relative w-full min-w-0">
      <div
        ref={textRef}
        role="textbox"
        tabIndex={0}
        aria-readonly="true"
        aria-label={ariaLabel}
        onMouseEnter={() => isTruncated && setShowPreview(true)}
        onMouseLeave={() => setShowPreview(false)}
        onFocus={() => isTruncated && setShowPreview(true)}
        onBlur={() => setShowPreview(false)}
        className={`h-12 w-full min-w-0 overflow-hidden truncate rounded-md border border-slate-300 bg-slate-100 px-3 py-2 text-slate-700 ${className}`}
      >
        {text}
      </div>

      {showPreview && isTruncated && (
        <div className="pointer-events-none absolute left-0 top-full z-30 mt-1 w-full max-w-[min(92vw,56rem)] rounded-md border border-[#b9cfef] bg-[#eef5ff] px-3 py-2 text-xs font-normal leading-5 text-[#1b3558] shadow-lg whitespace-normal break-words">
          {text}
        </div>
      )}
    </div>
  );
}
