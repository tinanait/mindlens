'use client';

import type { DecisionResult } from '@teen-content-guardian/shared';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface DecisionCardProps {
  decision?: DecisionResult;
  isLoading: boolean;
}

export function DecisionCard({ decision, isLoading }: DecisionCardProps) {
  return (
    <Card className="border-2 lg:col-span-2">
      <CardHeader className="pb-3 bg-muted/30">
        <CardTitle className="text-lg font-bold">最终决策</CardTitle>
      </CardHeader>
      <CardContent className="pt-4 flex flex-col gap-4">
        {isLoading && !decision && (
          <div className="flex items-center justify-center p-8">
            <div className="animate-pulse flex items-center gap-3">
              <div className="h-6 w-6 rounded-full bg-primary/20 animate-spin" />
              <span className="text-muted-foreground font-medium">生成决策中...</span>
            </div>
          </div>
        )}

        {!isLoading && !decision && (
          <div className="text-center p-8 text-muted-foreground">
            准备好后将显示决策结果
          </div>
        )}

        {decision && (
          <div className="flex flex-col md:flex-row gap-6">
            <div className="flex-shrink-0 flex flex-col items-center justify-center p-6 rounded-xl border bg-card">
              <div className="text-sm font-semibold text-muted-foreground mb-2">行动</div>
              <Badge 
                variant="outline" 
                className={`px-6 py-2 text-xl font-black border-2 ${
                  decision.action === 'INTERCEPT' 
                    ? 'border-red-500 text-red-600 bg-red-50 dark:bg-red-950/20' 
                    : 'border-green-500 text-green-600 bg-green-50 dark:bg-green-950/20'
                }`}
              >
                {decision.action === 'INTERCEPT' ? '拦截干预' : '正常放行'}
              </Badge>
            </div>

            <div className="flex-1 flex flex-col justify-center gap-3">
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col">
                  <span className="text-sm font-semibold text-muted-foreground">平均危险指数</span>
                  <span className="text-lg font-bold">{decision.averageDangerScore.toFixed(2)}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-semibold text-muted-foreground">触发角色数</span>
                  <span className="text-lg font-bold">{decision.triggeredPersonas.length}</span>
                </div>
              </div>

              {decision.action === 'INTERCEPT' && decision.recommendedQuoteCategory && (
                <div className="flex flex-col mt-2">
                  <span className="text-sm font-semibold text-muted-foreground mb-1">推荐语录类别</span>
                  <Badge variant="secondary" className="w-fit text-sm">
                    {decision.recommendedQuoteCategory}
                  </Badge>
                </div>
              )}
            </div>
            
            <div className="flex-1 border-l pl-4 md:pl-6 flex flex-col">
              <span className="text-sm font-semibold text-muted-foreground mb-2">决策推理</span>
              <p className="text-sm">
                {decision.cognitiveDistortionSummary}
              </p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
