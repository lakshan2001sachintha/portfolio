import React, { useState, useEffect } from 'react';
import two from '../assets/two.png';

// Classic Grey Alien Portrait SVG (Matching the classic sepia grey alien head with almond eyes)
const CLASSIC_GREY_ALIEN_SVG = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="100%" height="100%"><defs><radialGradient id="bg" cx="50%" cy="40%" r="60%"><stop offset="0%" stop-color="%236e6557"/><stop offset="100%" stop-color="%231a1816"/></radialGradient><radialGradient id="headGrad" cx="45%" cy="30%" r="55%"><stop offset="0%" stop-color="%23e3dcc8"/><stop offset="60%" stop-color="%238c8472"/><stop offset="100%" stop-color="%233b372f"/></radialGradient><radialGradient id="eyeGloss" cx="35%" cy="35%" r="50%"><stop offset="0%" stop-color="%23ffffff" stop-opacity="0.8"/><stop offset="30%" stop-color="%23111111"/><stop offset="100%" stop-color="%23000000"/></radialGradient></defs><rect width="400" height="400" fill="url(%23bg)"/><path d="M 160 300 C 160 350 140 400 120 400 L 280 400 C 260 400 240 350 240 300 Z" fill="%23474238"/><path d="M 165 260 L 165 330 L 235 330 L 235 260 Z" fill="%236e6557"/><path d="M 200 35 C 295 35 340 115 325 210 C 310 280 250 310 200 310 C 150 310 90 280 75 210 C 60 115 105 35 200 35 Z" fill="url(%23headGrad)"/><ellipse cx="148" cy="200" rx="46" ry="34" fill="%23050505" transform="rotate(-18 148 200)"/><ellipse cx="252" cy="200" rx="46" ry="34" fill="%23050505" transform="rotate(18 252 200)"/><ellipse cx="142" cy="192" rx="40" ry="28" fill="url(%23eyeGloss)" transform="rotate(-18 142 192)"/><ellipse cx="258" cy="192" rx="40" ry="28" fill="url(%23eyeGloss)" transform="rotate(18 258 192)"/><circle cx="135" cy="185" r="5" fill="%23ffffff" opacity="0.7"/><circle cx="265" cy="185" r="5" fill="%23ffffff" opacity="0.7"/><ellipse cx="193" cy="252" rx="3.5" ry="6" fill="%232b2721"/><ellipse cx="207" cy="252" rx="3.5" ry="6" fill="%232b2721"/><path d="M 182 278 Q 200 282 218 278" stroke="%232b2721" stroke-width="3.5" stroke-linecap="round" fill="none"/></svg>`;

const GlitchAvatar = () => {
  const [isGlitching, setIsGlitching] = useState(false);
  const [showAlien, setShowAlien] = useState(false);

  // Trigger Glitch Sequence
  const triggerGlitch = () => {
    if (isGlitching) return;
    setIsGlitching(true);

    // Swap to classic grey alien picture at frame ~100ms
    const alienTimer = setTimeout(() => {
      setShowAlien(true);
    }, 100);

    // Swap back from alien at ~240ms
    const resolveAlienTimer = setTimeout(() => {
      setShowAlien(false);
    }, 240);

    // Complete glitch at ~420ms
    const endTimer = setTimeout(() => {
      setIsGlitching(false);
    }, 420);

    return () => {
      clearTimeout(alienTimer);
      clearTimeout(resolveAlienTimer);
      clearTimeout(endTimer);
    };
  };

  // Periodic subtle auto-glitch trigger every 7 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      triggerGlitch();
    }, 7000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div
      className={`glitch-container ${isGlitching ? 'is-glitching' : ''}`}
      onMouseEnter={triggerGlitch}
      title="Pilot Viewport — Hover to trigger alien glitch scan"
    >
      {/* Main Profile / Alien Image Display */}
      <img
        src={showAlien ? CLASSIC_GREY_ALIEN_SVG : two}
        alt="Sachintha Lakshan Pilot Viewport"
        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
      />

      {/* RGB Split Cyan Copy */}
      {isGlitching && (
        <img
          src={showAlien ? CLASSIC_GREY_ALIEN_SVG : two}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover glitch-layer-cyan"
        />
      )}

      {/* RGB Split Magenta Copy */}
      {isGlitching && (
        <img
          src={showAlien ? CLASSIC_GREY_ALIEN_SVG : two}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover glitch-layer-red"
        />
      )}

      {/* Scanline Jitter Overlay */}
      <div className="glitch-scanlines"></div>

      {/* Transmission Glitch Indicator Text */}
      {isGlitching && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <span className="text-[0.65rem] font-mono font-bold tracking-widest text-[var(--star-gold)] bg-black/85 px-2.5 py-1 rounded border border-[var(--star-gold)] animate-pulse shadow-lg">
            {showAlien ? 'EXTRATERRESTRIAL DETECTED 👽' : 'SIGNAL_INTERCEPT // SCANNING'}
          </span>
        </div>
      )}
    </div>
  );
};

export default GlitchAvatar;
