'use client';

import { useState } from 'react';
import { mockPosts, type MockPost } from '@/data/mockFeed';
import { Button } from '@/components/ui/button';

interface PostSelectorProps {
  onAnalyze: (post: MockPost) => void;
  isLoading: boolean;
}

export function PostSelector({ onAnalyze, isLoading }: PostSelectorProps) {
  const [selectedPostId, setSelectedPostId] = useState<string>(mockPosts[0]?.id || '');

  const selectedPost = mockPosts.find(p => p.id === selectedPostId);

  const handleAnalyze = () => {
    if (selectedPost && !isLoading) {
      onAnalyze(selectedPost);
    }
  };

  return (
    <div className="flex flex-col gap-4 p-4 border rounded-lg bg-card">
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
        <div className="flex-1 w-full">
          <label htmlFor="post-select" className="block text-sm font-medium mb-2">选择测试内容</label>
          <select
            id="post-select"
            value={selectedPostId}
            onChange={(e) => setSelectedPostId(e.target.value)}
            disabled={isLoading}
            className="w-full p-2 border rounded-md bg-background text-foreground text-sm"
          >
            {mockPosts.map(post => (
              <option key={post.id} value={post.id}>
                {post.title} - {post.content.substring(0, 30)}...
              </option>
            ))}
          </select>
        </div>
        <div className="sm:mt-7 w-full sm:w-auto">
          <Button 
            onClick={handleAnalyze} 
            disabled={!selectedPost || isLoading}
            className="w-full sm:w-auto"
          >
            {isLoading ? '分析中...' : '开始分析'}
          </Button>
        </div>
      </div>
      
      {selectedPost && (
        <div className="mt-2 text-sm p-3 bg-muted rounded-md text-muted-foreground whitespace-pre-wrap">
          <span className="font-semibold">{selectedPost.author}: </span>
          {selectedPost.content}
        </div>
      )}
    </div>
  );
}
