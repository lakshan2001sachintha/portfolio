import React, { useEffect, useRef } from 'react';

const Starfield = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let animationFrameId;

    // Handle screen resize
    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    handleResize();
    window.addEventListener('resize', handleResize);

    // Initialize 200 random stars
    const starCount = Math.min(Math.floor((window.innerWidth * window.innerHeight) / 6000), 220);
    const stars = [];

    const colors = ['#FFFFFF', '#F8FAFC', '#F5C451', '#38BDF8', '#C084FC'];

    for (let i = 0; i < starCount; i++) {
      stars.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        radius: Math.random() * 1.6 + 0.3,
        baseAlpha: Math.random() * 0.7 + 0.2,
        alpha: Math.random() * 0.7 + 0.2,
        twinkleSpeed: Math.random() * 0.02 + 0.005,
        twinkleDir: Math.random() > 0.5 ? 1 : -1,
        color: colors[Math.floor(Math.random() * colors.length)],
        parallaxFactor: Math.random() * 0.35 + 0.05, // Depth layer factor
      });
    }

    // Stardust cursor trail particles
    const particles = [];
    const maxParticles = 30;

    const handleMouseMove = (e) => {
      if (Math.random() > 0.4) return; // limit emission rate for performance
      particles.push({
        x: e.clientX,
        y: e.clientY + window.scrollY,
        vx: (Math.random() - 0.5) * 0.8,
        vy: (Math.random() - 0.5) * 0.8 - 0.3,
        radius: Math.random() * 2 + 0.8,
        alpha: 0.8,
        life: 1,
        color: Math.random() > 0.5 ? '#F5C451' : '#38BDF8',
      });
      if (particles.length > maxParticles) {
        particles.shift();
      }
    };

    window.addEventListener('mousemove', handleMouseMove);

    // Animation Loop
    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const scrollY = window.scrollY;

      // Render & update stars with parallax scroll shift
      for (let i = 0; i < stars.length; i++) {
        const star = stars[i];

        // Twinkle update
        star.alpha += star.twinkleSpeed * star.twinkleDir;
        if (star.alpha >= star.baseAlpha + 0.25) {
          star.twinkleDir = -1;
        } else if (star.alpha <= Math.max(0.1, star.baseAlpha - 0.25)) {
          star.twinkleDir = 1;
        }

        // Compute parallax Y position based on scroll offset
        let renderY = (star.y - scrollY * star.parallaxFactor) % canvas.height;
        if (renderY < 0) renderY += canvas.height;

        ctx.save();
        ctx.beginPath();
        ctx.arc(star.x, renderY, star.radius, 0, Math.PI * 2);
        ctx.fillStyle = star.color;
        ctx.globalAlpha = Math.max(0.05, Math.min(1, star.alpha));

        // Add soft starlight glow for larger stars
        if (star.radius > 1.3) {
          ctx.shadowBlur = 8;
          ctx.shadowColor = star.color;
        }

        ctx.fill();
        ctx.restore();
      }

      // Render stardust particles
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.alpha -= 0.02;
        p.radius *= 0.98;

        const pRenderY = p.y - scrollY;

        if (p.alpha <= 0 || pRenderY < -20 || pRenderY > canvas.height + 20) {
          particles.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.beginPath();
        ctx.arc(p.x, pRenderY, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.shadowBlur = 6;
        ctx.shadowColor = p.color;
        ctx.fill();
        ctx.restore();
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-0"
      aria-hidden="true"
    />
  );
};

export default Starfield;
