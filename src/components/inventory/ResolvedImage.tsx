import { useEffect, useMemo, useState } from 'react';
import { resolveImageCandidate } from '@/services/skinImages';

interface ResolvedImageProps {
  candidates?: Array<string | null | undefined>;
  alt: string;
  className?: string;
  fallback?: React.ReactNode;
}

export default function ResolvedImage({ candidates = [], alt, className = '', fallback = null }: ResolvedImageProps) {
  const safeCandidates = useMemo(() => candidates.filter(Boolean) as string[], [candidates]);
  const [index, setIndex] = useState(0);
  const [src, setSrc] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setIndex(0);
  }, [safeCandidates]);

  useEffect(() => {
    let cancelled = false;
    if (!safeCandidates[index]) {
      setSrc(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    resolveImageCandidate(safeCandidates[index])
      .then((resolved) => {
        if (cancelled) return;
        if (resolved) {
          setSrc(resolved);
          return;
        }
        if (index < safeCandidates.length - 1) {
          setIndex((prev) => prev + 1);
        } else {
          setSrc(null);
        }
      })
      .catch(() => {
        if (cancelled) return;
        if (index < safeCandidates.length - 1) {
          setIndex((prev) => prev + 1);
        } else {
          setSrc(null);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [safeCandidates, index]);

  const advance = () => {
    if (index < safeCandidates.length - 1) {
      setIndex((prev) => prev + 1);
      return;
    }
    setSrc(null);
  };

  if (!src || loading) {
    return <>{fallback}</>;
  }

  return <img src={src} alt={alt} className={className} loading="lazy" onError={advance} />;
}
