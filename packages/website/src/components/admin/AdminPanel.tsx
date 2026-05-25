'use client';

import { useState, useEffect, useRef } from 'react';
import type { MockPost } from '@/data/mockFeed';
import type { PersonaResponse, DecisionResult } from '@teen-content-guardian/shared';
import { PostSelector } from './PostSelector';
import { PersonaCard } from './PersonaCard';
import { DecisionCard } from './DecisionCard';

const PERSONAS = [
  { id: 'xiaoyue', name: '小月 (容貌焦虑)' },
  { id: 'xiaoyu', name: '小雨 (社交排斥)' },
  { id: 'xiaoran', name: '小然 (自我价值)' },
  { id: 'xiaochen', name: '小晨 (学业压力)' },
  { id: 'xiaohe', name: '小禾 (复合脆弱)' },
];

export function AdminPanel() {
  const [isLoading, setIsLoading] = useState(false);
  const [personaResponses, setPersonaResponses] = useState<Record<string, PersonaResponse>>({});
  const [decision, setDecision] = useState<DecisionResult | undefined>(undefined);
  const eventSourceRef = useRef<EventSource | null>(null);

  useEffect(() => {
    return () => {
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
      }
    };
  }, []);

  const handleAnalyze = (post: MockPost) => {
    setPersonaResponses({});
    setDecision(undefined);
    setIsLoading(true);

    if (eventSourceRef.current) {
      eventSourceRef.current.close();
    }

    const encodedText = encodeURIComponent(post.title + '\n' + post.content);
    const encodedImages = post.images?.length 
      ? `&imageUrls=${encodeURIComponent(post.images.join(','))}` 
      : '';

    const url = `/api/analyze/stream?text=${encodedText}${encodedImages}`;
    const sse = new EventSource(url);
    eventSourceRef.current = sse;

    sse.addEventListener('persona', (e) => {
      try {
        const data = JSON.parse(e.data) as PersonaResponse;
        setPersonaResponses(prev => ({
          ...prev,
          [data.personaId]: data
        }));
      } catch (err) {
        console.error('Failed to parse persona event', err);
      }
    });

    sse.addEventListener('decision', (e) => {
      try {
        const data = JSON.parse(e.data) as DecisionResult;
        setDecision(data);
      } catch (err) {
        console.error('Failed to parse decision event', err);
      }
    });

    sse.addEventListener('error', (e: Event) => {
      try {
        if ('data' in e && typeof e.data === 'string') {
          const data = JSON.parse(e.data);
          console.error('Stream error:', data);
        }
      } catch (err) {
        console.error('EventSource connection error');
      }
    });

    sse.addEventListener('done', () => {
      sse.close();
      setIsLoading(false);
      eventSourceRef.current = null;
    });
  };

  return (
    <div className="flex flex-col gap-6">
      <PostSelector onAnalyze={handleAnalyze} isLoading={isLoading} />
      
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {PERSONAS.map(p => (
          <PersonaCard 
            key={p.id}
            personaId={p.id}
            personaName={p.name}
            response={personaResponses[p.id]}
            isLoading={isLoading}
          />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <DecisionCard decision={decision} isLoading={isLoading} />
      </div>
    </div>
  );
}
