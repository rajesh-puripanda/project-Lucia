"use client";

import { useRef } from "react";
import { LetterReveal } from "@/components/ui/letter/LetterReveal";
import { birdCopy, birdLetters } from "@/content/bird-egg";
import "./birds.css";

// The flock's note, opened from the envelope under the five collected feathers. It uses the shared letter
// animation and the main menu's info-scene styles, like the coconut puzzle and the bug report.
export function BirdLetter({ from, onClose }: { from: DOMRect | null; onClose: () => void }) {
  const back = useRef<HTMLButtonElement>(null);

  return (
    <LetterReveal
      className="scene info-scene bird-letter-page"
      from={from}
      seal="B"
      aria-labelledby="bird-title"
      onOpened={() => back.current?.focus({ preventScroll: true })}
    >
      <button ref={back} type="button" className="back" onClick={onClose}>
        ← MAIN MENU <kbd>ESC</kbd>
      </button>
      <p className="eyebrow">{birdCopy.eyebrow}</p>
      <h2 id="bird-title">{birdCopy.title}</h2>
      <article className="info-card bird-note" data-letter-card>
        <span className="bird-note-stamp" aria-hidden="true">
          FLOCK
          <br />
          5/5
        </span>
        <h3>{birdCopy.heading}</h3>
        <p>{birdCopy.body}</p>
        <div className="bird-word" aria-label="B U I L D">
          {birdLetters.map((letter) => (
            <span key={letter} className="bird-word-letter">
              <i className="bird-feather" aria-hidden="true" />
              <b>{letter}</b>
            </span>
          ))}
        </div>
        <p className="bird-note-foot">{birdCopy.foot}</p>
      </article>
    </LetterReveal>
  );
}
