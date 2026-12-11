"use client";

import { useRef, useState, type CSSProperties, type ReactElement } from "react";
import { createPortal } from "react-dom";
import { LetterButton } from "@/components/ui/letter/LetterButton";
import { bridgeBits, bridgeCopy, bridgeGarland, bridgeGoal, bridgeLamps, bridgeStart } from "@/content/bridge-lights";
import { BridgeLetter } from "./BridgeLetter";
import { playLamp, playSpanLit } from "./bridge-sound";
import "./bridge.css";

// Easter egg on the opening scene's bridge (scene-layout scene "bridge"). Four lanterns are the bits 8, 4, 2, 1.
// They start at 0101 (five). Toggle them until the bridge reads 1000 (eight): the string of bulbs hung along the
// bridge's own rim lights up from the left and the keeper's letter appears. Positions are % of the bridge image.

// The garland in the bridge sprite's own pixels, so the SVG tracks the image at every scale.
const SPRITE_W = 2560, SPRITE_H = 848;
const px = (x: number) => ((x / 100) * SPRITE_W).toFixed(1);
const py = (y: number) => ((y / 100) * SPRITE_H).toFixed(1);
const GARLAND = bridgeGarland.map(([x, y], i) => `${i ? "L" : "M"}${px(x)} ${py(y)}`).join(" ");

export function BridgeEgg({ img, box }: { img: ReactElement<{ src: string }>; box: CSSProperties }) {
  const [bits, setBits] = useState<boolean[]>([...bridgeStart]);
  const [touched, setTouched] = useState(false);
  const [hint, setHint] = useState(false);
  const [solved, setSolved] = useState(false);
  const [letter, setLetter] = useState(false);
  const [from, setFrom] = useState<DOMRect | null>(null);
  const solvedRef = useRef(false);

  const value = bits.reduce((sum, on, index) => sum + (on ? bridgeBits[index] : 0), 0);
  const showPanel = touched || hint || solved;
  const introShowing = () => !document.querySelector(".opening")?.classList.contains("done");

  const toggle = (index: number) => {
    if (solvedRef.current || !introShowing()) return;
    setTouched(true);
    const next = bits.map((on, i) => (i === index ? !on : on));
    setBits(next);
    playLamp(bridgeBits[index], next[index]);
    const total = next.reduce((sum, on, i) => sum + (on ? bridgeBits[i] : 0), 0);
    if (total === bridgeGoal) {
      solvedRef.current = true;
      setSolved(true);
      playSpanLit();
      // Seam for the future passport: it can listen for this and count the find.
      window.dispatchEvent(new CustomEvent("hn8:egg", { detail: { id: "bridge", note: "1000" } }));
    }
  };

  return (
    <div className={`bridge-egg${solved ? " is-solved" : ""}`} style={box}>
      {img}

      {/* The garland: bare wire always, unlit glass bulbs, and a warm lit strand that sweeps open when solved. */}
      <svg className="bridge-strand" viewBox={`0 0 ${SPRITE_W} ${SPRITE_H}`} preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <mask id="bridge-strand-reveal" maskUnits="userSpaceOnUse" x="0" y="0" width={SPRITE_W} height={SPRITE_H}>
            <path className="bridge-strand-mask" d={GARLAND} pathLength="100" />
          </mask>
        </defs>
        <path className="bridge-wire" d={GARLAND} vectorEffect="non-scaling-stroke" />
        <path className="bridge-bulbs" d={GARLAND} pathLength="620" vectorEffect="non-scaling-stroke" />
        <g mask="url(#bridge-strand-reveal)">
          <path className="bridge-halo" d={GARLAND} pathLength="620" vectorEffect="non-scaling-stroke" />
          <path className="bridge-lit" d={GARLAND} pathLength="620" vectorEffect="non-scaling-stroke" />
        </g>
      </svg>

      <span className="bridge-airglow" aria-hidden="true" />

      {bridgeLamps.map(({ x, y }, index) => (
        <button
          key={bridgeBits[index]}
          type="button"
          className={`bridge-lamp${bits[index] ? " is-on" : ""}`}
          style={{ left: `${x}%`, top: `${y}%` }}
          aria-pressed={bits[index]}
          aria-label={`Bit ${bridgeBits[index]}: ${bits[index] ? "on" : "off"}`}
          data-bit={bridgeBits[index]}
          disabled={solved}
          onClick={() => toggle(index)}
          onPointerEnter={() => setHint(true)}
          onPointerLeave={() => setHint(false)}
          onFocus={() => setHint(true)}
          onBlur={() => setHint(false)}
        >
          <span className="bridge-hanger" aria-hidden="true" />
          <span className="bridge-lantern" aria-hidden="true" />
        </button>
      ))}

      <div className={`bridge-panel${showPanel ? " is-visible" : ""}`} aria-hidden="true">
        <span className="bridge-panel-kicker">{bridgeCopy.panelKicker}</span>
        <strong>
          {bits.map((on) => (on ? "1" : "0")).join("")} <em>= {value}</em>
        </strong>
        <span className="bridge-panel-goal">{solved ? bridgeCopy.solvedKicker : bridgeCopy.panelGoal}</span>
      </div>

      {solved && <LetterButton className="bridge-envelope" onOpen={(rect) => { setFrom(rect); setLetter(true); }} label="Read the bridge keeper's note" seal="8" />}

      {letter && createPortal(<BridgeLetter from={from} onClose={() => setLetter(false)} />, document.body)}
    </div>
  );
}
