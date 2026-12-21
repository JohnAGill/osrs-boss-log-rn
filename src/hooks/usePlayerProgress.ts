import { useContext } from 'react';
import { ProgressContext } from '../context/progress';

export default function usePlayerProgress() {
  const progress = useContext(ProgressContext);
  if (!progress) {
    throw new Error('usePlayerProgress must be used within ProgressProvider');
  }
  return progress;
}
