'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { mockPosts, MockPost } from '@/data/mockFeed';
import { FeedCard } from './FeedCard';
import { InterceptOverlay } from '@/components/intercept';
import { QuoteCategory } from '@teen-content-guardian/shared';

interface FeedListProps {
  onStatsChange: (analyzed: number, intercepted: number) => void;
}

export function FeedList({ onStatsChange }: FeedListProps) {
  const [analyzedIds, setAnalyzedIds] = useState<Set<string>>(new Set());
  const [interceptedIds, setInterceptedIds] = useState<Set<string>>(new Set());
  const [analyzingIds, setAnalyzingIds] = useState<Set<string>>(new Set());
  
  const [overlayState, setOverlayState] = useState<{
    isVisible: boolean;
    category: QuoteCategory;
  }>({
    isVisible: false,
    category: QuoteCategory.HOPE,
  });

  const [fallbackToast, setFallbackToast] = useState<{ visible: boolean; message: string }>({
    visible: false,
    message: '',
  });

  const observerRef = useRef<IntersectionObserver | null>(null);
  const postRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    onStatsChange(analyzedIds.size, interceptedIds.size);
  }, [analyzedIds.size, interceptedIds.size, onStatsChange]);

  const showFallback = useCallback((message: string) => {
    setFallbackToast({ visible: true, message });
    setTimeout(() => {
      setFallbackToast((prev) => ({ ...prev, visible: false }));
    }, 3000);
  }, []);

  const handleAnalyze = useCallback(async (post: MockPost) => {
    if (analyzedIds.has(post.id) || analyzingIds.has(post.id)) return;
    if (!post.shouldTrigger) return;

    setAnalyzingIds((prev) => new Set(prev).add(post.id));

    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: post.content, imageUrls: post.images }),
      });

      if (!res.ok) {
        throw new Error(`API error: ${res.status}`);
      }

      const data = await res.json();
      
      setAnalyzedIds((prev) => new Set(prev).add(post.id));

      if (data.decision?.action === 'INTERCEPT') {
        setInterceptedIds((prev) => new Set(prev).add(post.id));
        setOverlayState({
          isVisible: true,
          category: data.decision.recommendedQuoteCategory || QuoteCategory.HOPE,
        });
      }
    } catch (error) {
      console.error('Analysis failed:', error);
      showFallback('分析服务暂时不可用');
    } finally {
      setAnalyzingIds((prev) => {
        const next = new Set(prev);
        next.delete(post.id);
        return next;
      });
    }
  }, [analyzedIds, analyzingIds, showFallback]);

  useEffect(() => {
    observerRef.current = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const index = Number(entry.target.getAttribute('data-index'));
            const post = mockPosts[index];
            if (post && post.shouldTrigger) {
              handleAnalyze(post);
            }
          }
        });
      },
      { threshold: 0.5 }
    );

    postRefs.current.forEach((ref) => {
      if (ref) observerRef.current?.observe(ref);
    });

    return () => {
      observerRef.current?.disconnect();
    };
  }, [handleAnalyze]);

  return (
    <>
      <div className="flex flex-col gap-6 max-w-xl mx-auto py-6">
        {mockPosts.map((post, index) => (
          <div
            key={post.id}
            data-index={index}
            ref={(el) => {
              postRefs.current[index] = el;
            }}
          >
            <FeedCard
              post={post}
              isAnalyzing={analyzingIds.has(post.id)}
              isIntercepted={interceptedIds.has(post.id)}
            />
          </div>
        ))}
      </div>

      <InterceptOverlay
        isVisible={overlayState.isVisible}
        category={overlayState.category}
        onDismiss={() => setOverlayState((prev) => ({ ...prev, isVisible: false }))}
      />

      {fallbackToast.visible && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 bg-destructive text-destructive-foreground px-4 py-2 rounded-md shadow-lg text-sm font-medium animate-in fade-in slide-in-from-bottom-4">
          {fallbackToast.message}
        </div>
      )}
    </>
  );
}
