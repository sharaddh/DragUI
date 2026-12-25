import { useEffect, useRef, useState } from "react";

export default function Component() {
  // Keyframes: off -> flat (mid-rock) -> on. Same point count so they can be morphed.
  const n = (s) => s.split(" ").map(Number);
  const BODY = [
    n("238 305 238 270 265 248 305 243 355 238 380 226 425 225 500 228 562 258 562 305 562 338 540 361 505 361 290 361 260 361 238 338 238 305"),
    n("238 303 238 268 265 243 305 243 360 248 440 248 495 243 535 244 562 268 562 303 562 337 540 361 505 361 295 361 260 361 238 337 238 303"),
    n("238 305 238 258 300 228 375 225 420 226 445 238 495 243 535 248 562 270 562 305 562 338 540 361 510 361 295 361 260 361 238 338 238 305"),
  ];
  const FACE = [
    n("241 303 242 268 270 248 310 243 355 238 385 227 420 226 455 228 470 255 465 285 455 325 425 345 385 350 345 355 320 356 290 356 258 354 241 332 241 303"),
    n("272 300 272 265 285 245 305 243 360 248 440 248 495 243 520 247 530 275 528 300 525 335 500 350 460 350 410 351 380 351 340 350 295 350 272 330 272 300"),
    n("335 285 330 255 345 228 380 226 415 227 445 238 490 243 530 248 559 268 559 303 559 332 542 354 510 356 480 356 455 355 415 350 375 345 345 325 335 285"),
  ];

  const lerp = (a, b, t) => a + (b - a) * t;
  const mix = (frames, p) => {
    const [a, b, t] = p < 0.5 ? [frames[0], frames[1], p * 2] : [frames[1], frames[2], p * 2 - 1];
    return a.map((v, i) => lerp(v, b[i], t).toFixed(1));
  };
  const bodyPath = (p) => {
    const v = mix(BODY, p);
    return `M${v.slice(0, 2)} C${v.slice(2, 26)} L${v.slice(26, 28)} C${v.slice(28)}Z`;
  };
  const facePath = (p) => {
    const v = mix(FACE, p);
    return `M${v.slice(0, 2)} C${v.slice(2)}Z`;
  };

  const [on, setOn] = useState(false);
  const [p, setP] = useState(0);
  const current = useRef(0);

  useEffect(() => {
    const target = on ? 1 : 0;
    const from = current.current;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf, start;
    const tick = (now) => {
      start ??= now;
      const t = reduce ? 1 : Math.min((now - start) / 320, 1);
      const eased = t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
      current.current = lerp(from, target, eased);
      setP(current.current);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [on]);
  const body = bodyPath(p);
  const face = facePath(p);
  const lit = Math.min(Math.max((p - 0.3) * 4, 0), 1);
  const led = { cx: lerp(428, 514, p), cy: lerp(283, 302, p) };

  return (
    <div className="">
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-label="Power"
        onClick={() => setOn(!on)}
        className="w-full max-w-sm mx-auto mt-4 cursor-pointer select-none rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-green-400"
        style={{ WebkitTapHighlightColor: "transparent" }}
      >
        <svg viewBox="200 205 400 200" className="w-full h-auto" aria-hidden="true">
          <defs>
            <linearGradient id="rk-slot" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#141418" />
              <stop offset="1" stopColor="#060608" />
            </linearGradient>
            {/* highlight slides with the raised side */}
            <radialGradient id="rk-body" gradientUnits="userSpaceOnUse" cx={lerp(465, 310, p)} cy="220" r="190">
              <stop offset="0" stopColor="#55565d" />
              <stop offset="0.45" stopColor="#2e2f35" />
              <stop offset="1" stopColor="#1b1b20" />
            </radialGradient>
            <linearGradient id="rk-face" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#232429" />
              <stop offset="1" stopColor="#3d3e45" />
            </linearGradient>
            <linearGradient id="rk-rim" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#fff" stopOpacity="0.28" />
              <stop offset="0.5" stopColor="#fff" stopOpacity="0.02" />
              <stop offset="1" stopColor="#fff" stopOpacity="0.16" />
            </linearGradient>
            <radialGradient id="rk-glow">
              <stop offset="0.2" stopColor="#22ff44" stopOpacity="0.45" />
              <stop offset="1" stopColor="#22ff44" stopOpacity="0" />
            </radialGradient>
            <filter id="rk-blur" x="-50%" y="-100%" width="200%" height="300%">
              <feGaussianBlur stdDeviation="12" />
            </filter>
            <filter id="rk-soft">
              <feGaussianBlur stdDeviation="1.2" />
            </filter>
          </defs>

          <ellipse cx={lerp(435, 365, p)} cy="372" rx="125" ry="22" fill="#000" opacity="0.55" filter="url(#rk-blur)" />
          <rect x="219" y="230" width="362" height="137" rx="68" fill="#17171b" />
          <rect x="233" y="238" width="334" height="128" rx="64" fill="url(#rk-slot)" />

          <path d={body} fill="url(#rk-body)" />
          <path d={face} fill="url(#rk-face)" />
          <path d={face} fill="none" stroke="url(#rk-rim)" strokeWidth="2" filter="url(#rk-soft)" />

          <circle {...led} r="3.5" fill="#08080a" />
          <g opacity={lit}>
            <circle {...led} r="11" fill="url(#rk-glow)" />
            <circle {...led} r="3.5" fill="#35f23c" />
          </g>
        </svg>
      </button>
    </div>
  );
}