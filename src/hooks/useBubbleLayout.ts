import { useMemo } from 'react';
import { Thought } from '../types';

export interface BubblePosition {
  id: string;
  x: number;      // center x
  y: number;      // center y
  radius: number;
}

function seededRandom(seed: string) {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash << 5) - hash + seed.charCodeAt(i);
    hash |= 0;
  }
  return () => {
    hash ^= hash << 13;
    hash ^= hash >> 17;
    hash ^= hash << 5;
    return (hash >>> 0) / 4294967296;
  };
}

function getRadius(textLength: number): number {
  if (textLength <= 15) return 44;
  if (textLength <= 40) return 56;
  return 68;
}

function applyRepulsion(
  positions: BubblePosition[],
  width: number,
  height: number,
  iterations = 25
): BubblePosition[] {
  const PADDING = 12;
  const result = positions.map(p => ({ ...p }));

  for (let iter = 0; iter < iterations; iter++) {
    for (let i = 0; i < result.length; i++) {
      for (let j = i + 1; j < result.length; j++) {
        const a = result[i];
        const b = result[j];
        const minDist = a.radius + b.radius + 10;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dist = Math.sqrt(dx * dx + dy * dy) || 0.01;

        if (dist < minDist) {
          const push = (minDist - dist) / 2;
          const nx = dx / dist;
          const ny = dy / dist;
          a.x -= nx * push;
          a.y -= ny * push;
          b.x += nx * push;
          b.y += ny * push;
        }
      }

      // Clamp to container bounds
      const r = result[i].radius;
      result[i].x = Math.max(PADDING + r, Math.min(width - PADDING - r, result[i].x));
      result[i].y = Math.max(PADDING + r, Math.min(height - PADDING - r, result[i].y));
    }
  }

  return result;
}

export function useBubbleLayout(
  thoughts: Thought[],
  containerWidth: number,
  containerHeight: number
): BubblePosition[] {
  // Recompute only when thought IDs or container size changes
  const idKey = thoughts.map(t => t.id).join(',');

  return useMemo(() => {
    if (containerWidth === 0 || containerHeight === 0 || thoughts.length === 0) return [];

    const PADDING = 12;
    const positions: BubblePosition[] = thoughts.map(thought => {
      const rand = seededRandom(thought.id);
      const radius = getRadius(thought.text.length);
      const x = PADDING + radius + rand() * (containerWidth - 2 * (PADDING + radius));
      const y = PADDING + radius + rand() * (containerHeight - 2 * (PADDING + radius));
      return { id: thought.id, x, y, radius };
    });

    return applyRepulsion(positions, containerWidth, containerHeight);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idKey, containerWidth, containerHeight]);
}
