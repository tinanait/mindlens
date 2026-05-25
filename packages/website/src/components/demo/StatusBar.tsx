import { Shield, ShieldAlert } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StatusBarProps {
  analyzedCount: number;
  interceptedCount: number;
}

export function StatusBar({ analyzedCount, interceptedCount }: StatusBarProps) {
  return (
    <div className="sticky top-0 z-40 w-full bg-background/80 backdrop-blur-md border-b">
      <div className="container mx-auto px-4 h-14 flex items-center justify-between">
        <div className="flex items-center gap-2 font-semibold text-primary">
          <Shield className="w-5 h-5" />
          <span>MindLens 守护中</span>
        </div>
        <div className="flex items-center gap-4 text-sm font-medium">
          <div className="flex items-center gap-1.5">
            <span className="text-muted-foreground">已分析:</span>
            <span className="tabular-nums">{analyzedCount} 条</span>
          </div>
          <div className={cn("flex items-center gap-1.5 transition-colors", interceptedCount > 0 ? "text-danger" : "text-muted-foreground")}>
            {interceptedCount > 0 && <ShieldAlert className="w-4 h-4" />}
            <span className={cn(interceptedCount === 0 && "text-muted-foreground")}>已拦截:</span>
            <span className={cn("tabular-nums", interceptedCount > 0 && "font-bold")}>{interceptedCount} 条</span>
          </div>
        </div>
      </div>
    </div>
  );
}
