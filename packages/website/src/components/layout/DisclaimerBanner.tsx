"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Container } from "./Container";

export function DisclaimerBanner() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const dismissed = localStorage.getItem("mindlens-disclaimer-dismissed");
    if (!dismissed) {
      setIsVisible(true);
    }
  }, []);

  if (!isVisible) return null;

  const handleDismiss = () => {
    localStorage.setItem("mindlens-disclaimer-dismissed", "true");
    setIsVisible(false);
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 border-t bg-quote text-black shadow-md">
      <Container>
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 py-3 sm:py-4">
          <p className="text-sm font-medium">
            演示数据仅用于实时分析，不存储、不训练。LLM 由 OpenRouter 提供。
          </p>
          <Button
            variant="ghost"
            size="icon"
            onClick={handleDismiss}
            className="h-8 w-8 shrink-0 rounded-full hover:bg-black/10 hover:text-black"
            aria-label="Dismiss disclaimer"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      </Container>
    </div>
  );
}
