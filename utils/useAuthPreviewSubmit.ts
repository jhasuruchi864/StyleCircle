import { useEffect, useRef, useState } from 'react';

export interface AuthFeedbackState {
  variant: 'success' | 'error';
  title: string;
  message: string;
}

/**
 * Reusable frontend-only submission state hook (loading, feedback banner, and cleanup)
 * designed to be replaced or wired to real API calls in the backend integration step.
 */
export function useAuthPreviewSubmit(delayMs = 650) {
  const [isLoading, setIsLoading] = useState(false);
  const [feedback, setFeedback] = useState<AuthFeedbackState | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  const clearFeedback = () => {
    setFeedback(null);
  };

  const runPreview = (onComplete: () => AuthFeedbackState) => {
    if (isLoading) {
      return;
    }
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }

    setFeedback(null);
    setIsLoading(true);

    timerRef.current = setTimeout(() => {
      setIsLoading(false);
      setFeedback(onComplete());
      timerRef.current = null;
    }, delayMs);
  };

  return {
    isLoading,
    feedback,
    clearFeedback,
    runPreview,
  };
}
