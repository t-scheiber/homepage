"use client";

import { useEffect, useRef } from "react";
import { useTheme } from "@/lib/theme";

const COUNT = 6;
const LINK_DISTANCE = 130;
const REPULSE_DISTANCE = 120;
const between = (min: number, max: number) => min + Math.random() * (max - min);

interface Dot {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  opacity: number;
}

// A few slow dots behind the page. Click adds two, the pointer pushes them away.
// ParticlesLoader decides whether this loads at all.
export default function Particles() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const theme = useTheme();
  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    const color = theme === "light" ? "#365f59" : "#b8d6d4";
    const maxOpacity = theme === "light" ? 0.42 : 0.34;
    const linkOpacity = theme === "light" ? 0.15 : 0.12;
    let width = 0;
    let height = 0;
    let frame = 0;
    let pointer: { x: number; y: number } | null = null;

    const createDot = (x: number, y: number): Dot => {
      const angle = between(0, Math.PI * 2);
      const speed = between(0.1, 0.6);
      return {
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        radius: between(1, 3),
        opacity: between(0.15, maxOpacity),
      };
    };
    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    };
    resize();
    let dots = Array.from({ length: COUNT }, () =>
      createDot(between(0, width), between(0, height)),
    );

    const draw = () => {
      context.clearRect(0, 0, width, height);
      context.fillStyle = color;
      context.strokeStyle = color;
      dots.forEach((dot, index) => {
        dot.x += dot.vx;
        dot.y += dot.vy;
        if (pointer) {
          const dx = dot.x - pointer.x;
          const dy = dot.y - pointer.y;
          const distance = Math.hypot(dx, dy);
          if (distance > 0 && distance < REPULSE_DISTANCE) {
            const push = (1 - distance / REPULSE_DISTANCE) * 6;
            dot.x += (dx / distance) * push;
            dot.y += (dy / distance) * push;
          }
        }
        // Leave on one side, return on the other.
        if (dot.x < -5) dot.x = width + 5;
        else if (dot.x > width + 5) dot.x = -5;
        if (dot.y < -5) dot.y = height + 5;
        else if (dot.y > height + 5) dot.y = -5;

        for (const other of dots.slice(index + 1)) {
          const distance = Math.hypot(dot.x - other.x, dot.y - other.y);
          if (distance >= LINK_DISTANCE) continue;
          context.globalAlpha = linkOpacity * (1 - distance / LINK_DISTANCE);
          context.beginPath();
          context.moveTo(dot.x, dot.y);
          context.lineTo(other.x, other.y);
          context.stroke();
        }
        context.globalAlpha = dot.opacity;
        context.beginPath();
        context.arc(dot.x, dot.y, dot.radius, 0, Math.PI * 2);
        context.fill();
      });
      frame = window.requestAnimationFrame(draw);
    };
    const move = (event: PointerEvent) => {
      pointer = { x: event.clientX, y: event.clientY };
    };
    const leave = () => {
      pointer = null;
    };
    const add = (event: MouseEvent) => {
      // Keyboard activation reports 0,0; only real pointer clicks add dots.
      if (!event.detail) return;
      dots = [
        ...dots,
        createDot(event.clientX, event.clientY),
        createDot(event.clientX, event.clientY),
      ].slice(-40);
    };
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    window.addEventListener("click", add);
    frame = window.requestAnimationFrame(draw);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
      window.removeEventListener("click", add);
    };
  }, [theme]);
  return <canvas ref={canvasRef} />;
}
