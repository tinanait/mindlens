'use client';

import Image from 'next/image';
import { Heart, MessageCircle, AlertTriangle, Loader2 } from 'lucide-react';
import { MockPost } from '@/data/mockFeed';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface FeedCardProps {
  post: MockPost;
  isAnalyzing?: boolean;
  isIntercepted?: boolean;
}

export function FeedCard({ post, isAnalyzing, isIntercepted }: FeedCardProps) {
  return (
    <Card className={cn('overflow-hidden relative transition-all', isIntercepted && 'ring-2 ring-danger')}>
      {isAnalyzing && (
        <div className="absolute inset-0 z-10 bg-background/50 flex flex-col items-center justify-center backdrop-blur-[1px]">
          <Loader2 className="w-8 h-8 text-primary animate-spin mb-2" />
          <span className="text-sm font-medium text-primary bg-background/80 px-2 py-1 rounded">正在分析...</span>
        </div>
      )}

      {isIntercepted && (
        <div className="absolute top-2 right-2 z-10">
          <Badge variant="destructive" className="flex items-center gap-1 bg-danger">
            <AlertTriangle className="w-3 h-3" />
            包含风险内容
          </Badge>
        </div>
      )}

      <div className="relative aspect-[4/3] w-full overflow-hidden bg-muted">
        {post.images[0] ? (
          <Image
            src={post.images[0]}
            alt={post.title}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-muted-foreground">
            No Image
          </div>
        )}
      </div>

      <CardHeader className="p-4 pb-2">
        <div className="flex items-center gap-2 mb-2">
          <span className="text-2xl">{post.avatar}</span>
          <span className="font-medium text-sm text-muted-foreground">{post.author}</span>
        </div>
        <h3 className="font-semibold text-lg line-clamp-2 leading-tight">{post.title}</h3>
      </CardHeader>

      <CardContent className="p-4 pt-0">
        <p className="text-sm text-muted-foreground line-clamp-3 mb-3">
          {post.content}
        </p>
        <div className="flex flex-wrap gap-1.5">
          {post.tags.map((tag) => (
            <Badge key={tag} variant="secondary" className="text-xs font-normal">
              #{tag}
            </Badge>
          ))}
        </div>
      </CardContent>

      <CardFooter className="p-4 pt-0 flex justify-between text-muted-foreground text-sm">
        <div className="flex items-center gap-1.5">
          <Heart className="w-4 h-4" />
          <span>{post.likes}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <MessageCircle className="w-4 h-4" />
          <span>{post.comments}</span>
        </div>
      </CardFooter>
    </Card>
  );
}
