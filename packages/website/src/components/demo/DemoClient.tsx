'use client';

import { useState } from 'react';
import { StatusBar } from './StatusBar';
import { FeedList } from './FeedList';
import { Container } from '@/components/layout';

export function DemoClient() {
  const [analyzedCount, setAnalyzedCount] = useState(0);
  const [interceptedCount, setInterceptedCount] = useState(0);

  return (
    <div className="bg-muted/30 pb-16">
      <StatusBar analyzedCount={analyzedCount} interceptedCount={interceptedCount} />
      <Container>
        <FeedList
          onStatsChange={(analyzed, intercepted) => {
            setAnalyzedCount(analyzed);
            setInterceptedCount(intercepted);
          }}
        />
      </Container>
    </div>
  );
}
