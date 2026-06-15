'use client';

import { useEffect, useRef } from 'react';

export default function HeroCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    // Generate floating geometry
    const shapes = Array.from({ length: 55 }, (_, i) => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      size: Math.random() * 70 + 15,
      opacity: Math.random() * 0.13 + 0.02,
      rotation: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.006,
      type: i % 3,
      isGold: Math.random() < 0.28,
      depth: Math.random() * 0.6 + 0.4,
    }));

    let mouseX = canvas.width / 2,
      mouseY = canvas.height / 2;
    canvas.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
    });

    const drawShape = (s: (typeof shapes)[0]) => {
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(s.rotation);
      ctx.globalAlpha = s.opacity * s.depth;
      ctx.strokeStyle = s.isGold ? '#c8a96e' : 'rgba(255,255,255,0.8)';
      ctx.lineWidth = s.isGold ? 1.2 : 0.7;

      if (s.type === 0) {
        const w = s.size,
          h = s.size * 1.35;
        ctx.strokeRect(-w / 2, -h / 2, w, h);
        ctx.beginPath();
        ctx.moveTo(-w / 2, 0);
        ctx.lineTo(w / 2, 0);
        ctx.stroke();
      } else if (s.type === 1) {
        ctx.beginPath();
        ctx.moveTo(0, -s.size / 2);
        ctx.lineTo(s.size / 2, 0);
        ctx.lineTo(0, s.size / 2);
        ctx.lineTo(-s.size / 2, 0);
        ctx.closePath();
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, s.size / 2, 0, Math.PI * 2);
        ctx.stroke();
        if (s.isGold) {
          ctx.beginPath();
          ctx.arc(0, 0, s.size / 4, 0, Math.PI * 2);
          ctx.globalAlpha = s.opacity * 0.4;
          ctx.stroke();
        }
      }
      ctx.restore();
    };

    const drawGrid = () => {
      ctx.save();
      ctx.globalAlpha = 0.035;
      ctx.strokeStyle = '#c8a96e';
      ctx.lineWidth = 0.5;
      const sp = 90;
      for (let x = 0; x < canvas.width; x += sp) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
      }
      for (let y = 0; y < canvas.height; y += sp) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
      }
      ctx.restore();
    };

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#06060a';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      drawGrid();

      const mx = (mouseX / canvas.width - 0.5) * 0.6;
      const my = (mouseY / canvas.height - 0.5) * 0.6;

      shapes.forEach((s) => {
        s.x += s.vx + mx * s.depth * 0.25;
        s.y += s.vy + my * s.depth * 0.25;
        s.rotation += s.rotSpeed;
        if (s.x < -120) s.x = canvas.width + 120;
        if (s.x > canvas.width + 120) s.x = -120;
        if (s.y < -120) s.y = canvas.height + 120;
        if (s.y > canvas.height + 120) s.y = -120;
        drawShape(s);
      });

      const grd = ctx.createRadialGradient(
        canvas.width / 2,
        canvas.height / 2,
        0,
        canvas.width / 2,
        canvas.height / 2,
        canvas.width * 0.45
      );
      grd.addColorStop(0, 'rgba(200,169,110,0.07)');
      grd.addColorStop(0.6, 'rgba(200,169,110,0.02)');
      grd.addColorStop(1, 'transparent');
      ctx.fillStyle = grd;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      requestAnimationFrame(animate);
    };
    animate();

    return () => {
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 z-0"
      style={{ display: 'block' }}
    />
  );
}
