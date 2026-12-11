"use client";

import { useEffect, useRef } from "react";
import { LetterReveal } from "@/components/ui/letter/LetterReveal";
import { bridgeCopy } from "@/content/bridge-lights";
import "./bridge.css";

// The bridge keeper's note. Like the metro's, it is portalled to <body> so the intro's wordmark mask cannot clip it.
export function BridgeLetter({ from, onClose }: { from: DOMRect | null; onClose: () => void }) {
  const back = useRef<HTMLButtonElement>(null);
  const close = useRef(onClose);

  useEffect(() => {
    close.current = onClose;
  }, [onClose]);

  useEffect(() => {
    // The intro is scroll-driven: hold it still while the note is being read, then put it back exactly.
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close.current();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      root.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  return (
    <div className="bridge-letter-layer">
      <LetterReveal
        className="scene info-scene bridge-letter"
        from={from}
        seal="8"
        aria-labelledby="bridge-title"
        onOpened={() => back.current?.focus({ preventScroll: true })}
      >
        <button ref={back} type="button" className="back" onClick={onClose}>
          ← BACK TO THE CITY <kbd>ESC</kbd>
        </button>
        <p className="eyebrow">{bridgeCopy.eyebrow}</p>
        <h2 id="bridge-title">{bridgeCopy.title}</h2>
        <article className="info-card bridge-note" data-letter-card>
          <span className="bridge-note-plate" aria-hidden="true">
            8
          </span>
          <h3>{bridgeCopy.heading}</h3>
          <p>{bridgeCopy.body}</p>
          <div className="bridge-bits" aria-label="1 0 0 0, which is 8">
            {["1", "0", "0", "0"].map((bit, index) => (
              <span key={index} className={bit === "1" ? "is-on" : undefined}>
                {bit}
              </span>
            ))}
          </div>
          <p className="bridge-note-foot">{bridgeCopy.foot}</p>
        </article>
      </LetterReveal>
    </div>
  );
}
