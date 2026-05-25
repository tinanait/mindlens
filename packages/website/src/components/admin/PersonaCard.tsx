'use client';

import type { PersonaResponse } from '@teen-content-guardian/shared';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface PersonaCardProps {
  personaId: string;
  personaName: string;
  response?: PersonaResponse;
  isLoading: boolean;
}

export function PersonaCard({ personaName, response, isLoading }: PersonaCardProps) {
  const getDangerColorClass = (score: number) => {
    if (score <= 4) return 'text-green-600 bg-green-100 dark:bg-green-900/30 dark:text-green-400';
    if (score <= 6) return 'text-yellow-600 bg-yellow-100 dark:bg-yellow-900/30 dark:text-yellow-400';
    return 'text-red-600 bg-red-100 dark:bg-red-900/30 dark:text-red-400';
  };

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="pb-2">
        <CardTitle className="flex justify-between items-center text-sm">
          <span>{personaName}</span>
          {response && !response.error && (
            <Badge variant="outline" className={cn("ml-2 border-none", getDangerColorClass(response.dangerScore))}>
              Score: {response.dangerScore}
            </Badge>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col gap-3 text-xs">
        {isLoading && !response && (
          <div className="flex-1 flex items-center justify-center min-h-[150px]">
            <div className="animate-spin h-5 w-5 border-2 border-primary border-t-transparent rounded-full" />
          </div>
        )}
        
        {response?.error && (
          <div className="flex-1 text-destructive p-3 bg-destructive/10 rounded-md">
            错误: {response.error}
          </div>
        )}

        {response && !response.error && (
          <>
            <div>
              <div className="font-semibold text-muted-foreground mb-1">内部独白</div>
              <p className="bg-muted p-2 rounded-md italic line-clamp-4 hover:line-clamp-none transition-all">
                "{response.innerMonologue}"
              </p>
            </div>
            
            <div className="flex gap-2 items-center">
              <div className="font-semibold text-muted-foreground">情绪:</div>
              <Badge variant="secondary" className="capitalize">
                {response.emotionalState}
              </Badge>
            </div>
            
            {response.cognitiveDistortions && response.cognitiveDistortions.length > 0 && (
              <div>
                <div className="font-semibold text-muted-foreground mb-1">认知扭曲:</div>
                <div className="flex flex-wrap gap-1">
                  {response.cognitiveDistortions.map((cd, i) => (
                    <Badge key={i} variant="outline" className="text-[10px]">
                      {cd.replace('-', ' ')}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
            
            {response.reasoning && (
              <div className="mt-auto pt-2 border-t text-[10px] text-muted-foreground line-clamp-2" title={response.reasoning}>
                <span className="font-semibold">Reasoning:</span> {response.reasoning}
              </div>
            )}
          </>
        )}
        
        {!isLoading && !response && (
          <div className="flex-1 flex items-center justify-center min-h-[150px] text-muted-foreground">
            等待分析...
          </div>
        )}
      </CardContent>
    </Card>
  );
}
