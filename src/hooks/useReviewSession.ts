import { useState } from 'react';
import { useThoughtStore } from '../store/thoughtStore';

export function useReviewSession() {
  const thoughts = useThoughtStore(s => s.thoughts);
  // Capture the initial count when the hook first mounts (review starts)
  const [initialCount] = useState(() => thoughts.length);

  const actionedCount = Math.max(0, initialCount - thoughts.length);
  const isDone = thoughts.length === 0;

  return {
    thoughts,
    actionedCount,
    totalCount: initialCount,
    isDone,
  };
}
