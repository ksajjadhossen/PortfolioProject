"use client";

import { useEffect, useRef } from "react";

type Point = { x: number; y: number };
type Segment = { aKey: string; bKey: string; a: Point; b: Point };

const edgeCorners = [[0, 1], [1, 2], [3, 2], [0, 3]] as const;

function traceIsoline(context: CanvasRenderingContext2D, values: Float32Array, columns: number, rows: number, step: number, level: number, levelIndex: number, width: number) {
  const segments: Segment[] = [];
  const adjacency = new Map<string, number[]>();

  const connect = (first: number, second: number, x: number, y: number, corners: Point[], cornerValues: number[]) => {
    const crossing = (edge: number) => {
      const [aIndex, bIndex] = edgeCorners[edge];
      const a = corners[aIndex];
      const b = corners[bIndex];
      const aValue = cornerValues[aIndex];
      const bValue = cornerValues[bIndex];
      const ratio = Math.max(0, Math.min(1, (level - aValue) / (bValue - aValue || 1)));
      const key = edge === 0 ? `h:${x}:${y}`
        : edge === 1 ? `v:${x + 1}:${y}`
          : edge === 2 ? `h:${x}:${y + 1}`
            : `v:${x}:${y}`;
      return { key, point: { x: a.x + (b.x - a.x) * ratio, y: a.y + (b.y - a.y) * ratio } };
    };

    const a = crossing(first);
    const b = crossing(second);
    const index = segments.push({ aKey: a.key, bKey: b.key, a: a.point, b: b.point }) - 1;
    adjacency.set(a.key, [...(adjacency.get(a.key) ?? []), index]);
    adjacency.set(b.key, [...(adjacency.get(b.key) ?? []), index]);
  };

  for (let y = 0; y < rows - 1; y += 1) {
    for (let x = 0; x < columns - 1; x += 1) {
      const topLeft = values[y * columns + x];
      const topRight = values[y * columns + x + 1];
      const bottomRight = values[(y + 1) * columns + x + 1];
      const bottomLeft = values[(y + 1) * columns + x];
      const mask = (topLeft >= level ? 1 : 0)
        | (topRight >= level ? 2 : 0)
        | (bottomRight >= level ? 4 : 0)
        | (bottomLeft >= level ? 8 : 0);
      if (mask === 0 || mask === 15) continue;

      const cornerValues = [topLeft, topRight, bottomRight, bottomLeft];
      const corners = [
        { x: x * step, y: y * step },
        { x: (x + 1) * step, y: y * step },
        { x: (x + 1) * step, y: (y + 1) * step },
        { x: x * step, y: (y + 1) * step },
      ];
      let pairs: number[][];
      const centerIsHigh = (topLeft + topRight + bottomRight + bottomLeft) * 0.25 >= level;
      switch (mask) {
        case 1: pairs = [[3, 0]]; break;
        case 2: pairs = [[0, 1]]; break;
        case 3: pairs = [[3, 1]]; break;
        case 4: pairs = [[1, 2]]; break;
        case 5: pairs = centerIsHigh ? [[0, 1], [2, 3]] : [[3, 0], [1, 2]]; break;
        case 6: pairs = [[0, 2]]; break;
        case 7: pairs = [[3, 2]]; break;
        case 8: pairs = [[2, 3]]; break;
        case 9: pairs = [[0, 2]]; break;
        case 10: pairs = centerIsHigh ? [[3, 0], [1, 2]] : [[0, 1], [2, 3]]; break;
        case 11: pairs = [[1, 2]]; break;
        case 12: pairs = [[1, 3]]; break;
        case 13: pairs = [[0, 1]]; break;
        case 14: pairs = [[3, 0]]; break;
        default: pairs = [];
      }

      for (const [first, second] of pairs) connect(first, second, x, y, corners, cornerValues);
    }
  }

  const used = new Uint8Array(segments.length);
  const smoothPath = (points: Point[], closed: boolean) => {
    if (points.length < 2) return;
    context.beginPath();
    if (closed && points.length > 2) {
      const last = points[points.length - 1];
      const first = points[0];
      context.moveTo((last.x + first.x) / 2, (last.y + first.y) / 2);
      for (let index = 0; index < points.length; index += 1) {
        const point = points[index];
        const next = points[(index + 1) % points.length];
        context.quadraticCurveTo(point.x, point.y, (point.x + next.x) / 2, (point.y + next.y) / 2);
      }
      context.closePath();
    } else {
      context.moveTo(points[0].x, points[0].y);
      for (let index = 1; index < points.length - 1; index += 1) {
        const point = points[index];
        const next = points[index + 1];
        context.quadraticCurveTo(point.x, point.y, (point.x + next.x) / 2, (point.y + next.y) / 2);
      }
      const last = points[points.length - 1];
      context.lineTo(last.x, last.y);
    }

    const averageX = points.reduce((sum, point) => sum + point.x, 0) / points.length;
    const position = Math.max(0, Math.min(1, (averageX / width - 0.42) / 0.45));
    const softness = 0.2 + position * position * (3 - 2 * position) * 0.8;
    context.globalAlpha = softness;
    context.lineWidth = levelIndex % 4 === 0 ? 0.95 : 0.75;
    context.stroke();
    context.globalAlpha = 1;
  };

  for (let startSegment = 0; startSegment < segments.length; startSegment += 1) {
    if (used[startSegment]) continue;
    const firstSegment = segments[startSegment];
    const startKey = firstSegment.aKey;
    let currentKey = startKey;
    let currentSegment = startSegment;
    let closed = false;
    const points: Point[] = [];
    let guard = 0;

    while (guard <= segments.length) {
      guard += 1;
      const segment = segments[currentSegment];
      if (used[currentSegment]) break;
      used[currentSegment] = 1;
      const forward = segment.aKey === currentKey;
      points.push(forward ? segment.a : segment.b);
      const nextKey = forward ? segment.bKey : segment.aKey;
      points.push(forward ? segment.b : segment.a);
      if (nextKey === startKey) {
        closed = true;
        break;
      }

      currentKey = nextKey;
      const nextSegment = (adjacency.get(currentKey) ?? []).find((candidate) => !used[candidate]);
      if (nextSegment === undefined) break;
      currentSegment = nextSegment;
    }

    const compactPoints = points.filter((point, index) => index === 0 || point.x !== points[index - 1].x || point.y !== points[index - 1].y);
    if (closed && compactPoints.length > 2) {
      const first = compactPoints[0];
      const last = compactPoints[compactPoints.length - 1];
      if (first.x === last.x && first.y === last.y) compactPoints.pop();
    }
    if (compactPoints.length > 1) smoothPath(compactPoints, closed);
  }
}

type PointerMotion = { x: number; y: number; targetX: number; targetY: number; strength: number; targetStrength: number };

export function EngineeringPhilosophy({ variant = "card" }: { variant?: "card" | "about" }) {
  const cardRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointerRef = useRef<PointerMotion>({ x: 0, y: 0, targetX: 0, targetY: 0, strength: 0, targetStrength: 0 });

  useEffect(() => {
    const card = cardRef.current;
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!card || !canvas || !context) return;

    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const colorSchemePreference = window.matchMedia("(prefers-color-scheme: dark)");
    let width = 0;
    let height = 0;
    let pixelRatio = 1;
    let animationFrame = 0;
    let contourSoft = "rgba(138, 114, 72, .11)";
    let contourStrong = "rgba(138, 114, 72, .20)";
    let cursorGlow = "rgba(148, 106, 36, .1)";
    const formations = [
      [{ x: 0.72, y: 0.12 }, { x: 0.9, y: 0.3 }, { x: 0.76, y: 0.58 }, { x: 0.98, y: 0.72 }, { x: 0.82, y: 0.94 }],
      [{ x: 0.84, y: 0.13 }, { x: 0.69, y: 0.4 }, { x: 0.94, y: 0.48 }, { x: 0.78, y: 0.79 }, { x: 0.98, y: 0.9 }],
      [{ x: 0.67, y: 0.2 }, { x: 0.91, y: 0.15 }, { x: 0.82, y: 0.53 }, { x: 0.97, y: 0.83 }, { x: 0.71, y: 0.91 }],
    ];
    const poolProfiles = [
      { radiusX: 0.24, radiusY: 0.44, weight: 0.86 },
      { radiusX: 0.27, radiusY: 0.48, weight: 0.94 },
      { radiusX: 0.25, radiusY: 0.43, weight: 0.82 },
      { radiusX: 0.29, radiusY: 0.5, weight: 0.9 },
      { radiusX: 0.25, radiusY: 0.42, weight: 0.84 },
    ];
    let currentFormation = formations[0].map((center) => ({ ...center }));
    let morphFrom = currentFormation.map((center) => ({ ...center }));
    let morphTo = currentFormation.map((center) => ({ ...center }));
    let formationIndex = 0;
    let activeElapsed = 0;
    let lastFrameTimestamp = 0;
    let morphStartedAt = 0;
    let nextMorphAt = 5000;

    const draw = () => {
      context.clearRect(0, 0, width, height);
      if (!width || !height) return;

      const time = motionPreference.matches ? 0 : activeElapsed * 0.00012;
      const pointer = pointerRef.current;
      pointer.x += (pointer.targetX - pointer.x) * 0.075;
      pointer.y += (pointer.targetY - pointer.y) * 0.075;
      pointer.strength += (pointer.targetStrength - pointer.strength) * 0.09;

      if (pointer.strength > 0.003) {
        const glowRadius = Math.max(180, Math.min(width, height) * 0.55);
        const glow = context.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, glowRadius);
        glow.addColorStop(0, cursorGlow);
        glow.addColorStop(1, "rgba(0, 0, 0, 0)");
        context.globalAlpha = pointer.strength;
        context.fillStyle = glow;
        context.fillRect(0, 0, width, height);
        context.globalAlpha = 1;
      }

      const step = 16;
      const columns = Math.ceil(width / step) + 1;
      const rows = Math.ceil(height / step) + 1;
      const values = new Float32Array(columns * rows);
      const attractionRadius = Math.max(140, Math.min(width, height) * 0.36);
      const pools = currentFormation.map((center, index) => {
        const orbitX = motionPreference.matches ? 0 : Math.sin(time * 0.32 + index * 1.7) * 0.009;
        const orbitY = motionPreference.matches ? 0 : Math.cos(time * 0.25 + index * 1.3) * 0.016;
        let poolX = center.x + orbitX;
        let poolY = center.y + orbitY;

        if (pointer.strength > 0.003 && !motionPreference.matches) {
          const pointerX = pointer.x / Math.max(width, 1);
          const pointerY = pointer.y / Math.max(height, 1);
          const distance = Math.hypot((poolX - pointerX) * width, (poolY - pointerY) * height);
          const magnetism = Math.exp(-(distance * distance) / (2 * attractionRadius * attractionRadius)) * pointer.strength * 0.065;
          poolX += (pointerX - poolX) * magnetism;
          poolY += (pointerY - poolY) * magnetism;
        }

        return { ...poolProfiles[index], x: poolX, y: poolY };
      });
      const pointerRadius = Math.max(130, Math.min(width, height) * 0.38);

      for (let row = 0; row < rows; row += 1) {
        for (let column = 0; column < columns; column += 1) {
          const x = Math.min(width, column * step);
          const y = Math.min(height, row * step);
          const nx = x / Math.max(width, 1);
          const ny = y / Math.max(height, 1);
          let value = 0;

          pools.forEach((pool) => {
            const dx = (nx - pool.x) / pool.radiusX;
            const dy = (ny - pool.y) / pool.radiusY;
            const radius = Math.hypot(dx, dy);
            value += pool.weight * Math.exp(-radius * radius * 1.55);
          });

          value += Math.sin(nx * 3.2 + ny * 2.1 + time * 0.18)
            * Math.cos(ny * 2.4 - nx * 1.5 + time * 0.12) * 0.022;

          if (pointer.strength > 0.003 && !motionPreference.matches) {
            const distance = Math.hypot(x - pointer.x, y - pointer.y);
            const influence = Math.exp(-(distance * distance) / (2 * pointerRadius * pointerRadius));
            value += influence * pointer.strength * 0.065;
          }

          values[row * columns + column] = value;
        }
      }

      const levelCount = 15;
      for (let levelIndex = 0; levelIndex < levelCount; levelIndex += 1) {
        const level = 0.11 + levelIndex * 0.055;
        context.strokeStyle = levelIndex % 4 === 0 ? contourStrong : contourSoft;
        traceIsoline(context, values, columns, rows, step, level, levelIndex, width);
      }
    };

    const refreshPalette = () => {
      const styles = window.getComputedStyle(card);
      contourSoft = styles.getPropertyValue("--philosophy-contour-soft").trim() || contourSoft;
      contourStrong = styles.getPropertyValue("--philosophy-contour-strong").trim() || contourStrong;
      cursorGlow = styles.getPropertyValue("--philosophy-cursor-glow").trim() || cursorGlow;
      if (motionPreference.matches || document.visibilityState === "hidden") draw();
    };

    const render = (timestamp: number) => {
      if (motionPreference.matches || document.visibilityState === "hidden") {
        animationFrame = 0;
        lastFrameTimestamp = 0;
        draw();
        return;
      }

      if (lastFrameTimestamp > 0) activeElapsed += Math.min(timestamp - lastFrameTimestamp, 64);
      lastFrameTimestamp = timestamp;

      if (!morphStartedAt && activeElapsed >= nextMorphAt) {
        morphFrom = currentFormation.map((center) => ({ ...center }));
        formationIndex = (formationIndex + 1) % formations.length;
        morphTo = formations[formationIndex].map((center) => ({ ...center }));
        morphStartedAt = activeElapsed;
        nextMorphAt += 5000;
      }

      if (morphStartedAt) {
        const progress = Math.min(1, (activeElapsed - morphStartedAt) / 2200);
        const eased = progress * progress * progress * (progress * (progress * 6 - 15) + 10);
        currentFormation = morphFrom.map((center, index) => ({
          x: center.x + (morphTo[index].x - center.x) * eased,
          y: center.y + (morphTo[index].y - center.y) * eased,
        }));
        if (progress >= 1) {
          currentFormation = morphTo.map((center) => ({ ...center }));
          morphFrom = currentFormation.map((center) => ({ ...center }));
          morphStartedAt = 0;
        }
      }

      draw();
      animationFrame = window.requestAnimationFrame(render);
    };

    const startAnimation = () => {
      if (!animationFrame && !motionPreference.matches && document.visibilityState === "visible") {
        animationFrame = window.requestAnimationFrame(render);
      }
    };

    const resize = () => {
      const bounds = card.getBoundingClientRect();
      width = bounds.width;
      height = bounds.height;
      pixelRatio = window.devicePixelRatio || 1;
      canvas.width = Math.max(1, Math.round(width * pixelRatio));
      canvas.height = Math.max(1, Math.round(height * pixelRatio));
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      draw();
    };

    const updateMotionPreference = () => {
      window.cancelAnimationFrame(animationFrame);
      animationFrame = 0;
      lastFrameTimestamp = 0;
      if (motionPreference.matches) {
        pointerRef.current.strength = 0;
        pointerRef.current.targetStrength = 0;
        draw();
      } else startAnimation();
    };

    const updateVisibility = () => {
      if (document.visibilityState === "hidden") {
        window.cancelAnimationFrame(animationFrame);
        animationFrame = 0;
        lastFrameTimestamp = 0;
        pointerRef.current.strength = 0;
        pointerRef.current.targetStrength = 0;
        draw();
      } else startAnimation();
    };

    const themeRoot = card.closest(".site-shell") ?? card;
    const resizeObserver = new ResizeObserver(resize);
    const themeObserver = new MutationObserver(refreshPalette);
    resizeObserver.observe(card);
    themeObserver.observe(themeRoot, { attributes: true, attributeFilter: ["data-theme"] });
    motionPreference.addEventListener("change", updateMotionPreference);
    colorSchemePreference.addEventListener("change", refreshPalette);
    document.addEventListener("visibilitychange", updateVisibility);
    refreshPalette();
    resize();
    startAnimation();

    return () => {
      resizeObserver.disconnect();
      themeObserver.disconnect();
      motionPreference.removeEventListener("change", updateMotionPreference);
      colorSchemePreference.removeEventListener("change", refreshPalette);
      document.removeEventListener("visibilitychange", updateVisibility);
      window.cancelAnimationFrame(animationFrame);
    };
  }, []);

  const trackPointer = (clientX: number, clientY: number) => {
    const card = cardRef.current;
    if (!card || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const bounds = card.getBoundingClientRect();
    const pointer = pointerRef.current;
    pointer.targetX = clientX - bounds.left;
    pointer.targetY = clientY - bounds.top;
    pointer.targetStrength = 1;
  };

  const releasePointer = () => {
    pointerRef.current.targetStrength = 0;
  };

  if (variant === "about") {
    return (
      <section className="site-container site-section site-about-philosophy" aria-labelledby="philosophy-heading">
        <div className="site-about-philosophy-heading">
          <p className="site-label site-section-label">HOW I BUILD</p>
          <h2 id="philosophy-heading" className="site-heading">Architecture over <em>afterthought.</em></h2>
        </div>
        <div className="site-about-principles">
          <article><span className="site-philosophy-index">01</span><h3>Deterministic</h3><p>Typed contracts and strict validation before data touches persistence.</p></article>
          <article><span className="site-philosophy-index">02</span><h3>Idempotent</h3><p>Payment retries, webhooks, and background tasks never corrupt application state.</p></article>
          <article><span className="site-philosophy-index">03</span><h3>Self-documented</h3><p>Clear API specs and clean architecture the team can build upon.</p></article>
        </div>
      </section>
    );
  }

  return (
    <section className="site-container site-section" aria-labelledby="philosophy-heading">
      <div ref={cardRef} className="site-philosophy-card" onMouseMove={(event) => trackPointer(event.clientX, event.clientY)} onMouseLeave={releasePointer}>
        <canvas ref={canvasRef} className="site-philosophy-canvas" aria-hidden="true" />
        <div className="site-philosophy-content">
          <p className="site-label site-section-label">CORE ENGINEERING PHILOSOPHY</p>
          <h2 id="philosophy-heading" className="site-heading">Architecture over <em>afterthought.</em></h2>
          <p className="site-philosophy-intro">Predictable production software starts at the boundary: strict validation, zero schema drift, and clear error handling keep every service dependable as it grows.</p>
          <div className="site-philosophy-grid">
            <article>
              <h3><span className="site-philosophy-index">01</span>Deterministic</h3>
              <p>Typed contracts and strict validation before data touches persistence.</p>
            </article>
            <article>
              <h3><span className="site-philosophy-index">02</span>Idempotent</h3>
              <p>Payment retries, webhooks, and background tasks never corrupt application state.</p>
            </article>
            <article>
              <h3><span className="site-philosophy-index">03</span>Self-documented</h3>
              <p>Clear API specs and clean architecture the team can build upon.</p>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
}
