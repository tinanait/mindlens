'use client';

import { useEffect, useState } from 'react';
import { QuoteCategory, type QuoteItem } from '@teen-content-guardian/shared';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { getQuote } from './getQuote';

interface InterceptOverlayProps {
  isVisible: boolean;
  category: QuoteCategory;
  onDismiss: () => void;
}

export function InterceptOverlay({
  isVisible,
  category,
  onDismiss,
}: InterceptOverlayProps) {
  const [quote, setQuote] = useState<QuoteItem | null>(null);

  useEffect(() => {
    if (isVisible) {
      setQuote(getQuote(category));
    }
  }, [isVisible, category]);

  return (
    <div
      className={cn(
        'fixed inset-0 z-50 flex items-center justify-center bg-black/70 transition-opacity duration-500',
        isVisible ? 'opacity-100' : 'pointer-events-none opacity-0'
      )}
      aria-hidden={!isVisible}
    >
      <Card
        className={cn(
          'w-[90%] max-w-lg border-none bg-background/95 backdrop-blur shadow-2xl transition-all duration-500',
          isVisible ? 'scale-100 translate-y-0' : 'scale-95 translate-y-4'
        )}
      >
        <CardContent className="pt-10 pb-6 px-8">
          <div className="flex flex-col items-center space-y-6 text-center">
            {quote && (
              <>
                <p className="text-2xl font-serif font-medium leading-relaxed text-quote sm:text-3xl">
                  "{quote.text}"
                </p>
                <p className="text-base text-muted-foreground">— {quote.author}</p>
              </>
            )}
          </div>
        </CardContent>
        <CardFooter className="flex justify-center pb-8">
          <Button
            variant="outline"
            onClick={onDismiss}
            className="w-full sm:w-auto min-w-[120px]"
          >
            继续浏览
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
