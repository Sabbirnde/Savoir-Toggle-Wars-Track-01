"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "./use-auto-cycle";

type TrailPoint = { x: number; y: number };

type AgentOrb = {
  orbitR: number;
  tiltX: number;
  tiltZ: number;
  speed: number;
  angle: number;
  size: number;
  color: string;
  label: string;
  trail: TrailPoint[];
};

type SwarmDrone = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  phase: number;
  baseSpeed: number;
  size: number;
  hue: number;
  trail: TrailPoint[];
};

type StarNode = {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  r: number;
  hue: number;
};

type PulsePacket = {
  agentIdx: number;
  t: number;
  speed: number;
  inbound: boolean;
};

const DARK_COLORS = ["#10a37f", "#60a5fa", "#f59e0b", "#22d3ee", "#d97757", "#818cf8"];
const LIGHT_COLORS = ["#4878B4", "#FC6018", "#F06C9C", "#C03000", "#FCC054", "#90A8A8"];

const AGENT_DEFS = [
  { orbitR: 0.34, tiltX: 0.58, tiltZ: -0.22, speed: 1.55, angle: 0.2,  size: 6.0, label: "ChatGPT" },
  { orbitR: 0.44, tiltX: -0.48, tiltZ: 0.32, speed: -1.32, angle: 1.9, size: 5.5, label: "Gemini" },
  { orbitR: 0.28, tiltX: 0.72, tiltZ: 0.44,  speed: 1.95, angle: 3.4,  size: 5.2, label: "AI Overviews" },
  { orbitR: 0.50, tiltX: 0.35, tiltZ: -0.52, speed: 1.18, angle: 4.6,  size: 5.0, label: "Perplexity" },
  { orbitR: 0.38, tiltX: -0.62, tiltZ: -0.18, speed: -1.68, angle: 5.5, size: 5.2, label: "Claude" },
  { orbitR: 0.46, tiltX: 0.22, tiltZ: 0.64,  speed: 1.44, angle: 2.8,  size: 4.8, label: "Crawler" },
];

export function AgenticFieldCanvas({ scope = "hero" }: { scope?: "hero" | "cta" }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const parent = canvas.parentElement;
    if (!parent) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = 0;
    let lastTime = performance.now();
    let isDark = document.documentElement.classList.contains("dark");
    let visible = true;
    let pointerX = 0;
    let pointerY = 0;
    let pointerActive = false;
    let pointerSpeedBoost = 0;
    let smoothX = 0;
    let smoothY = 0;

    const starCount = scope === "hero" ? 80 : 40;
    const stars: StarNode[] = Array.from({ length: starCount }, (_, i) => ({
      x: ((i * 73) % 200) / 100 - 1,
      y: ((i * 137) % 200) / 100 - 1,
      z: ((i * 53) % 100) / 100,
      vx: ((i % 7) - 3) * 0.014,
      vy: (((i + 3) % 5) - 2) * 0.011,
      vz: 0.18 + (i % 5) * 0.055,
      r: 1.4 + (i % 3) * 0.7,
      hue: i % 6,
    }));

    const agents: AgentOrb[] = AGENT_DEFS.map((a, idx) => ({
      ...a,
      color: (isDark ? DARK_COLORS : LIGHT_COLORS)[idx % 6],
      trail: [],
    }));

    const droneCount = scope === "hero" ? 14 : 6;
    const drones: SwarmDrone[] = Array.from({ length: droneCount }, (_, i) => {
      const theta = (i / droneCount) * Math.PI * 2;
      const speed = 240 + (i % 5) * 60;
      return {
        x: 0.1 + ((i * 17) % 80) / 100,
        y: 0.05 + ((i * 29) % 88) / 100,
        vx: Math.cos(theta) * speed,
        vy: Math.sin(theta) * speed,
        phase: i * 1.05,
        baseSpeed: speed,
        size: 4.0 + (i % 3) * 1.2,
        hue: i % 6,
        trail: [],
      };
    });

    const pulses: PulsePacket[] = AGENT_DEFS.flatMap((_, idx) => [
      { agentIdx: idx, t: (idx * 0.19) % 1,            speed: 1.3  + (idx % 3) * 0.35, inbound: idx % 2 === 0 },
      { agentIdx: idx, t: ((idx * 0.19) + 0.5) % 1,    speed: 1.5  + (idx % 2) * 0.4,  inbound: idx % 2 !== 0 },
    ]);

    const shockwaves: { x: number; y: number; r: number; maxR: number; color: string }[] = [];

    let dronesInitialized = false;
    const resize = () => {
      const rect = parent.getBoundingClientRect();
      const prevW = width || rect.width;
      const prevH = height || rect.height;
      width  = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width  = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);

      if (!dronesInitialized && width > 10 && height > 10) {
        dronesInitialized = true;
        for (const drone of drones) {
          drone.x *= width;
          drone.y *= height;
        }
      } else if (dronesInitialized && prevW > 10 && prevH > 10) {
        for (const drone of drones) {
          drone.x = (drone.x / prevW) * width;
          drone.y = (drone.y / prevH) * height;
        }
      }
    };

    const project3D = (x3: number, y3: number, z3: number, cx: number, cy: number, scale: number) => {
      const fov = 2.2;
      const depth = Math.max(0.45, fov + z3);
      const factor = fov / depth;
      return {
        sx: cx + (x3 * scale + smoothX * 36 * (1 - z3 * 0.4)) * factor,
        sy: cy + (y3 * scale + smoothY * 24 * (1 - z3 * 0.4)) * factor,
        scale: factor,
      };
    };

    const orbitPoint = (radius: number, theta: number, tiltX: number, tiltZ: number) => {
      const px = Math.cos(theta) * radius;
      const py = Math.sin(theta) * radius;
      const y1 = py * Math.cos(tiltX);
      const z1 = py * Math.sin(tiltX);
      const x2 = px * Math.cos(tiltZ) - y1 * Math.sin(tiltZ);
      const y2 = px * Math.sin(tiltZ) + y1 * Math.cos(tiltZ);
      return { x: x2, y: y2, z: z1 };
    };

    const drawFrame = (dt: number, elapsed: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const palette = isDark ? DARK_COLORS : LIGHT_COLORS;
      const baseAlpha = isDark ? 1 : 0.95;

      // Centre orbital system in the middle of the hero (not the very top)
      const cx = width * 0.5;
      const cy = scope === "hero" ? height * 0.5 : height * 0.5;
      const radiusScale =
        scope === "hero"
          ? Math.min(width * 0.42, Math.min(height * 0.72, 460))
          : Math.min(width, height) * 0.78;

      smoothX += (pointerX - smoothX) * Math.min(1, dt * 6);
      smoothY += (pointerY - smoothY) * Math.min(1, dt * 6);
      pointerSpeedBoost = Math.max(0, pointerSpeedBoost - dt * 1.4);
      const velocityMult = 1 + pointerSpeedBoost * 1.0;

      // ── 1. Volumetric core glow ──────────────────────────────────────────
      const coreGlow = ctx.createRadialGradient(
        cx + smoothX * 48, cy + smoothY * 32, 10,
        cx, cy, radiusScale * 1.1,
      );
      if (isDark) {
        coreGlow.addColorStop(0,    "rgba(126, 195, 255, 0.28)");
        coreGlow.addColorStop(0.42, "rgba(63, 182, 139, 0.14)");
        coreGlow.addColorStop(1,    "rgba(17, 19, 21, 0)");
      } else {
        coreGlow.addColorStop(0,    "rgba(72, 120, 180, 0.28)");
        coreGlow.addColorStop(0.35, "rgba(240, 108, 156, 0.20)");
        coreGlow.addColorStop(0.68, "rgba(252, 96, 24, 0.16)");
        coreGlow.addColorStop(1,    "rgba(240, 240, 240, 0)");
      }
      ctx.fillStyle = coreGlow;
      ctx.fillRect(0, 0, width, height);

      // ── 2. Sweeping aurora wave streams across full hero ─────────────────
      if (scope === "hero") {
        const waveCount = 4;
        for (let w = 0; w < waveCount; w++) {
          const baseY = height * (0.2 + w * 0.2);
          const amp   = 32 + w * 12 + pointerSpeedBoost * 14;
          const spd   = 1.4 + w * 0.5;
          ctx.beginPath();
          for (let x = 0; x <= width; x += 20) {
            const norm = x / width;
            const y =
              baseY +
              Math.sin(norm * Math.PI * 3.5 - elapsed * spd + w * 1.6) * amp +
              Math.cos(norm * Math.PI * 2.1 + elapsed * 1.1 + w) * 18 +
              smoothY * (18 + w * 5);
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.strokeStyle = palette[w % palette.length];
          ctx.globalAlpha = (isDark ? 0.22 : 0.28) * baseAlpha;
          ctx.lineWidth = 1.8;
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }

      // ── 3. 3D Z-warp data nodes with motion streaks ──────────────────────
      for (const star of stars) {
        const prevZ = star.z;
        if (!reducedMotion) {
          star.z -= star.vz * velocityMult * dt;
          star.x += star.vx * dt;
          star.y += star.vy * dt;
          if (star.z <= 0.02) {
            star.z = 1;
            star.x = Math.sin(elapsed * 2.1 + star.hue * 1.7) * 0.9;
            star.y = Math.cos(elapsed * 1.6 + star.hue * 2.3) * 0.75;
          }
        }
        const zFactor = 1 / (0.22 + star.z * 1.4);
        const sx = cx + star.x * width  * 0.48 * zFactor + smoothX * (1 - star.z) * 36;
        const sy = cy + star.y * height * 0.48 * zFactor + smoothY * (1 - star.z) * 26;
        if (sx < -24 || sx > width + 24 || sy < -24 || sy > height + 24) continue;

        const alpha = Math.min(0.80, (1 - star.z) * 0.78) * baseAlpha;
        ctx.fillStyle   = palette[star.hue];
        ctx.strokeStyle = palette[star.hue];
        ctx.globalAlpha = alpha;

        // Motion streak
        if (!reducedMotion && star.z < 0.55 && prevZ > star.z) {
          const prevFactor = 1 / (0.22 + Math.min(1, prevZ + 0.03) * 1.4);
          const px = cx + star.x * width  * 0.48 * prevFactor + smoothX * (1 - star.z) * 36;
          const py = cy + star.y * height * 0.48 * prevFactor + smoothY * (1 - star.z) * 26;
          ctx.lineWidth = Math.max(1.0, star.r * 0.9);
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(sx, sy);
          ctx.stroke();
        }

        ctx.beginPath();
        ctx.arc(sx, sy, star.r * Math.min(2.0, zFactor * 0.78), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // ── 4. Gyroscopic orbit rings ────────────────────────────────────────
      for (let i = 0; i < agents.length; i++) {
        const agent = agents[i];
        agent.color = palette[i % palette.length];
        const dynamicTiltX = agent.tiltX + Math.sin(elapsed * 0.85 + i) * 0.14 + smoothY * 0.16;
        const dynamicTiltZ = agent.tiltZ + Math.cos(elapsed * 0.55 + i) * 0.07 + smoothX * 0.14;

        ctx.beginPath();
        const segments = 64;
        for (let s = 0; s <= segments; s++) {
          const theta = (s / segments) * Math.PI * 2;
          const p3 = orbitPoint(agent.orbitR, theta, dynamicTiltX, dynamicTiltZ);
          const proj = project3D(p3.x, p3.y, p3.z, cx, cy, radiusScale);
          if (s === 0) ctx.moveTo(proj.sx, proj.sy);
          else ctx.lineTo(proj.sx, proj.sy);
        }
        ctx.strokeStyle = agent.color;
        ctx.globalAlpha = (isDark ? 0.26 : 0.32) * baseAlpha;
        ctx.lineWidth = 1.4;
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      // ── 5. Brand Core ripple rings + shockwaves ──────────────────────────
      const coreProj = project3D(0, 0, 0, cx, cy, radiusScale);

      // Pulsing core dot
      const coreGlowR = 12 + Math.sin(elapsed * 2.4) * 4;
      ctx.beginPath();
      ctx.arc(coreProj.sx, coreProj.sy, coreGlowR * 2.5, 0, Math.PI * 2);
      const coreFill = ctx.createRadialGradient(coreProj.sx, coreProj.sy, 0, coreProj.sx, coreProj.sy, coreGlowR * 2.5);
      coreFill.addColorStop(0, isDark ? "rgba(100,180,255,0.42)" : "rgba(72,120,180,0.40)");
      coreFill.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = coreFill;
      ctx.globalAlpha = 1;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(coreProj.sx, coreProj.sy, coreGlowR * 0.6, 0, Math.PI * 2);
      ctx.fillStyle = isDark ? "#a0d4ff" : "#4878B4";
      ctx.globalAlpha = 0.9;
      ctx.fill();

      for (let r = 0; r < 4; r++) {
        const rippleT  = (elapsed * 0.75 + r * 0.25) % 1;
        const rippleR  = 14 + rippleT * (scope === "hero" ? 130 : 85);
        ctx.beginPath();
        ctx.arc(coreProj.sx, coreProj.sy, rippleR, 0, Math.PI * 2);
        ctx.strokeStyle = isDark ? "#7ec3ff" : r % 2 === 0 ? "#4878B4" : "#FC6018";
        ctx.globalAlpha = (1 - rippleT) * (isDark ? 0.38 : 0.42);
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }

      for (let s = shockwaves.length - 1; s >= 0; s--) {
        const sw = shockwaves[s];
        if (!reducedMotion) sw.r += 280 * dt;
        const remain = 1 - sw.r / sw.maxR;
        if (remain <= 0) { shockwaves.splice(s, 1); continue; }
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
        ctx.strokeStyle = sw.color;
        ctx.globalAlpha = remain * 0.5 * baseAlpha;
        ctx.lineWidth = 2.0;
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      // ── 6. Orbital AI agents with long tapering trails ───────────────────
      const projectedAgents = agents.map((agent, i) => {
        if (!reducedMotion) {
          const surge = 1 + 0.4 * Math.sin(elapsed * 2.1 + i * 1.4);
          agent.angle += agent.speed * surge * velocityMult * dt;
        }
        const dynamicTiltX = agent.tiltX + Math.sin(elapsed * 0.85 + i) * 0.14 + smoothY * 0.16;
        const dynamicTiltZ = agent.tiltZ + Math.cos(elapsed * 0.55 + i) * 0.07 + smoothX * 0.14;
        const p3   = orbitPoint(agent.orbitR, agent.angle, dynamicTiltX, dynamicTiltZ);
        const proj = project3D(p3.x, p3.y, p3.z, cx, cy, radiusScale);
        if (!reducedMotion) {
          agent.trail.push({ x: proj.sx, y: proj.sy });
          if (agent.trail.length > 22) agent.trail.shift();
        }
        return { ...proj, z: p3.z, agent };
      });

      for (let i = 0; i < projectedAgents.length; i++) {
        const node = projectedAgents[i];
        const depthAlpha = Math.max(0.28, Math.min(0.98, 0.78 - node.z * 0.42));
        const ctrlX = (coreProj.sx + node.sx) * 0.5 + (i % 2 === 0 ? 40 : -40);
        const ctrlY = (coreProj.sy + node.sy) * 0.5 - 32;

        // Long tapering motion trail
        const trail = node.agent.trail;
        if (trail.length > 1) {
          for (let k = 1; k < trail.length; k++) {
            const p0 = trail[k - 1];
            const p1 = trail[k];
            const progress = k / trail.length;
            ctx.beginPath();
            ctx.moveTo(p0.x, p0.y);
            ctx.lineTo(p1.x, p1.y);
            ctx.strokeStyle = node.agent.color;
            ctx.globalAlpha = progress * progress * 0.72 * depthAlpha * baseAlpha;
            ctx.lineWidth = Math.max(1.2, node.agent.size * 1.0 * progress);
            ctx.lineCap = "round";
            ctx.stroke();
          }
        }

        // Neural filament to core
        ctx.beginPath();
        ctx.moveTo(coreProj.sx, coreProj.sy);
        ctx.quadraticCurveTo(ctrlX, ctrlY, node.sx, node.sy);
        ctx.strokeStyle = node.agent.color;
        ctx.globalAlpha = 0.34 * depthAlpha * baseAlpha;
        ctx.lineWidth = 1.3;
        ctx.stroke();

        // Cross-agent beam
        const neighbor = projectedAgents[(i + 2) % projectedAgents.length];
        ctx.beginPath();
        ctx.moveTo(node.sx, node.sy);
        ctx.lineTo(neighbor.sx, neighbor.sy);
        ctx.strokeStyle = isDark ? "#82c4ff" : "#4878B4";
        ctx.globalAlpha = (isDark ? 0.20 : 0.26) * depthAlpha;
        ctx.lineWidth = 1.1;
        ctx.stroke();

        // Halo + bright core dot
        ctx.fillStyle = node.agent.color;
        ctx.globalAlpha = 0.28 * depthAlpha * baseAlpha;
        ctx.beginPath();
        ctx.arc(node.sx, node.sy, node.agent.size * 3.0 * node.scale, 0, Math.PI * 2);
        ctx.fill();

        ctx.globalAlpha = 0.98 * depthAlpha * baseAlpha;
        ctx.beginPath();
        ctx.arc(node.sx, node.sy, node.agent.size * node.scale, 0, Math.PI * 2);
        ctx.fill();
      }

      // Signal packets along filaments
      for (const pulse of pulses) {
        if (!reducedMotion) {
          pulse.t = (pulse.t + pulse.speed * velocityMult * dt) % 1;
        }
        const i    = pulse.agentIdx;
        const node = projectedAgents[i];
        if (!node) continue;
        const depthAlpha = Math.max(0.28, Math.min(0.98, 0.78 - node.z * 0.42));
        const ctrlX = (coreProj.sx + node.sx) * 0.5 + (i % 2 === 0 ? 40 : -40);
        const ctrlY = (coreProj.sy + node.sy) * 0.5 - 32;
        const pt  = pulse.inbound ? 1 - pulse.t : pulse.t;
        const inv = 1 - pt;
        const px  = inv * inv * coreProj.sx + 2 * inv * pt * ctrlX + pt * pt * node.sx;
        const py  = inv * inv * coreProj.sy + 2 * inv * pt * ctrlY + pt * pt * node.sy;

        ctx.globalAlpha = 1.0 * depthAlpha * baseAlpha;
        ctx.fillStyle   = node.agent.color;
        ctx.beginPath();
        ctx.arc(px, py, 3.4 * node.scale, 0, Math.PI * 2);
        ctx.fill();
      }

      // ── 7. Autonomous swarm drones ───────────────────────────────────────
      const pointerPxX = (pointerX * 0.5 + 0.5) * width;
      const pointerPxY = (pointerY * 0.5 + 0.5) * height;
      const pad = 28;

      for (let i = 0; i < drones.length; i++) {
        const d     = drones[i];
        const color = palette[d.hue % palette.length];

        if (!reducedMotion && dt > 0) {
          // Organic steering + turbulence
          const turn     = Math.sin(elapsed * 2.8 + d.phase) * 1.6;
          const curAngle = Math.atan2(d.vy, d.vx) + turn * dt;
          const spd      = d.baseSpeed * velocityMult;
          d.vx = Math.cos(curAngle) * spd;
          d.vy = Math.sin(curAngle) * spd;

          // Pointer attraction
          if (pointerActive) {
            const dx = pointerPxX - d.x;
            const dy = pointerPxY - d.y;
            const dist = Math.hypot(dx, dy);
            if (dist > 36 && dist < 340) {
              d.vx += (dx / dist) * 130 * dt;
              d.vy += (dy / dist) * 130 * dt;
            }
          }

          d.x += d.vx * dt;
          d.y += d.vy * dt;

          // Edge wrap
          if (d.x < -pad)          { d.x = width + pad;  d.trail = []; }
          else if (d.x > width + pad) { d.x = -pad;         d.trail = []; }
          if (d.y < -pad)          { d.y = height + pad; d.trail = []; }
          else if (d.y > height + pad) { d.y = -pad;         d.trail = []; }

          d.trail.push({ x: d.x, y: d.y });
          if (d.trail.length > 18) d.trail.shift();
        }

        // Long streak trail
        for (let k = 1; k < d.trail.length; k++) {
          const p0   = d.trail[k - 1];
          const p1   = d.trail[k];
          const frac = k / d.trail.length;
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.strokeStyle  = color;
          ctx.globalAlpha  = frac * frac * 0.65 * baseAlpha;
          ctx.lineWidth    = Math.max(1.1, d.size * 0.9 * frac);
          ctx.lineCap      = "round";
          ctx.stroke();
        }

        // Telemetry link to nearest orbital agent
        const targetNode = projectedAgents[i % projectedAgents.length];
        if (targetNode) {
          const dist = Math.hypot(targetNode.sx - d.x, targetNode.sy - d.y);
          if (dist < radiusScale * 0.6) {
            ctx.beginPath();
            ctx.moveTo(d.x, d.y);
            ctx.lineTo(targetNode.sx, targetNode.sy);
            ctx.strokeStyle = color;
            ctx.globalAlpha = (1 - dist / (radiusScale * 0.6)) * 0.40 * baseAlpha;
            ctx.lineWidth   = 1.1;
            ctx.stroke();
          }
        }

        // Drone halo + bright dot
        ctx.fillStyle   = color;
        ctx.globalAlpha = 0.28 * baseAlpha;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.size * 2.6, 0, Math.PI * 2);
        ctx.fill();

        ctx.globalAlpha = 0.95 * baseAlpha;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      if (visible && document.visibilityState === "visible") {
        drawFrame(dt, now / 1000);
      }
      if (!reducedMotion) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = parent.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = ((e.clientX - rect.left) / rect.width  - 0.5) * 2;
      const ny = ((e.clientY - rect.top)  / rect.height - 0.5) * 2;
      const moved = Math.hypot(nx - pointerX, ny - pointerY);
      pointerSpeedBoost = Math.min(1.6, pointerSpeedBoost + moved * 1.6);
      pointerX = nx;
      pointerY = ny;
      pointerActive =
        e.clientX >= rect.left && e.clientX <= rect.right &&
        e.clientY >= rect.top  && e.clientY <= rect.bottom;
    };

    const onPointerDown = (e: PointerEvent) => {
      if (reducedMotion) return;
      const rect = parent.getBoundingClientRect();
      if (e.clientX < rect.left || e.clientX > rect.right ||
          e.clientY < rect.top  || e.clientY > rect.bottom) return;
      const palette = isDark ? DARK_COLORS : LIGHT_COLORS;
      pointerSpeedBoost = Math.min(1.8, pointerSpeedBoost + 1.0);
      shockwaves.push({
        x:    e.clientX - rect.left,
        y:    e.clientY - rect.top,
        r:    10,
        maxR: scope === "hero" ? 220 : 140,
        color: palette[shockwaves.length % palette.length],
      });
    };

    const onTheme = () => {
      isDark = document.documentElement.classList.contains("dark");
      drawFrame(0, performance.now() / 1000);
    };

    const observer =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => { if (entries[0]) visible = entries[0].isIntersecting; },
            { threshold: 0.01 },
          )
        : null;
    observer?.observe(parent);

    const resizeObserver =
      typeof ResizeObserver !== "undefined" ? new ResizeObserver(resize) : null;
    resizeObserver?.observe(parent);

    resize();
    drawFrame(0, performance.now() / 1000);
    if (!reducedMotion) {
      rafId = requestAnimationFrame(tick);
    }

    window.addEventListener("pointermove",    onPointerMove, { passive: true });
    window.addEventListener("pointerdown",    onPointerDown, { passive: true });
    window.addEventListener("savoir-theme",   onTheme);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      observer?.disconnect();
      resizeObserver?.disconnect();
      window.removeEventListener("pointermove",  onPointerMove);
      window.removeEventListener("pointerdown",  onPointerDown);
      window.removeEventListener("savoir-theme", onTheme);
    };
  }, [reducedMotion, scope]);

  return (
    <canvas
      ref={canvasRef}
      className="agentic-canvas"
      aria-hidden="true"
    />
  );
}
