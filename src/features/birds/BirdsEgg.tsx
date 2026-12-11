"use client";

import { useRef, useState, type CSSProperties, type MouseEvent as ReactMouseEvent } from "react";
import { LetterButton } from "@/components/ui/letter/LetterButton";
import { W, H, type Bird } from "@/content/scene-layout";
import { birdCopy, birdLetters } from "@/content/bird-egg";
import { playBirdCatch, playFlockComplete } from "./birds-sound";
import "./birds.css";

// Easter egg on the menu's flock (scene-layout backdrop "birds"). The five birds fly as usual; click one to catch it.
// Each bird carries a feather with a letter: catch all five and they spell BUILD. Then the flock's letter pops in.
// The menu backdrop sits under the intro until it lands, so nothing is catchable before that (src/features/main-menu).

type Vars = CSSProperties & Record<`--${string}`, string | number>;
const dir = "/intro/layers/";
const pct = (v: number, of: number) => `${(100 * v) / of}%`;

const menuReady = () => !!document.querySelector(".opening.done");

type Burst = { id: number; x: number; y: number; letter: string };

export function BirdsEgg({ birds, onOpen }: { birds: Bird[]; onOpen: (from: DOMRect) => boolean }) {
  const total = Math.min(birds.length, birdLetters.length);
  const [caught, setCaught] = useState<boolean[]>(() => birds.map(() => false));
  const [burst, setBurst] = useState<Burst | null>(null);
  // Updated only inside the click handler, so two quick catches cannot lose one another.
  const caughtRef = useRef<boolean[]>(caught);
  const burstId = useRef(0);

  const count = caught.slice(0, total).filter(Boolean).length;
  const complete = total > 0 && count === total;

  const catchBird = (event: ReactMouseEvent<HTMLButtonElement>, index: number) => {
    if (!menuReady() || caughtRef.current[index]) return;
    const art = event.currentTarget.closest<HTMLElement>(".living-art");
    if (art) {
      const box = art.getBoundingClientRect();
      setBurst({
        id: burstId.current++,
        x: ((event.clientX - box.left) / box.width) * 100,
        y: ((event.clientY - box.top) / box.height) * 100,
        letter: birdLetters[index],
      });
    }
    const next = caughtRef.current.map((seen, i) => (i === index ? true : seen));
    caughtRef.current = next;
    setCaught(next);
    playBirdCatch(index);
    if (next.slice(0, total).every(Boolean)) {
      playFlockComplete();
      // Seam for the future passport: it can listen for this and count the find.
      window.dispatchEvent(new CustomEvent("hn8:egg", { detail: { id: "birds" } }));
    }
  };

  return (
    <div className="bird-egg">
      {birds.map(([sprite, top, width, dur, phase], index) => {
        if (index < total && caught[index]) return null;
        return (
          <div
            key={index}
            className="living-bird"
            style={{
              top: pct(top, H),
              "--dur": `${dur}s`,
              "--delay": `${-dur * phase}s`,
              "--start": `${phase * 120 - 10}%`,
              "--bob": `${(dur / 13).toFixed(2)}s`,
              "--flap": `${(1.6 + (index % 3) * 0.35).toFixed(2)}s`,
            } as Vars}
          >
            <span className="living-bob" style={{ width: pct(width, W) }}>
              <button
                type="button"
                className="bird-hit"
                onClick={(event) => catchBird(event, index)}
                title={index < total ? `Catch the ${birdLetters[index]}` : "Catch the bird"}
                aria-label={index < total ? `Catch the bird carrying ${birdLetters[index]}` : "Catch the bird"}
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- decorative CSS-animated sprite, like LivingScene */}
                <img src={`${dir}bird-${sprite}.webp`} alt="" width={160} height={120} />
              </button>
            </span>
          </div>
        );
      })}

      {burst && (
        <span
          key={burst.id}
          className="bird-feather-pop"
          style={{ left: `${burst.x}%`, top: `${burst.y}%` }}
          onAnimationEnd={() => setBurst(null)}
          aria-hidden="true"
        >
          <i />
          <b>{burst.letter}</b>
        </span>
      )}

      {count > 0 && (
        <div className={`bird-tray${complete ? " is-complete" : ""}`} aria-hidden="true">
          <span className="bird-tray-label">
            {birdCopy.trayLabel} · {count}/{total}
          </span>
          <span className="bird-feathers">
            {birdLetters.slice(0, total).map((letter, index) => (
              <span key={letter} className={`bird-slot${caught[index] ? " is-on" : ""}`}>
                <i className="bird-feather" />
                <b>{letter}</b>
              </span>
            ))}
          </span>
        </div>
      )}

      {complete && (
        <LetterButton
          className="bird-letter"
          onOpen={onOpen}
          label="Read the flock's note"
          style={{ left: "50%", top: "13.5%", width: "clamp(52px, 4vw, 80px)" }}
        />
      )}
    </div>
  );
}
