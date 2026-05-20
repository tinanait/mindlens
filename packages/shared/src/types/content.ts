export enum ContentSource {
  TIKTOK = 'tiktok',
  RED = 'xiaohongshu',
  WEIBO = 'weibo',
  INSTAGRAM = 'instagram',
  UNKNOWN = 'unknown',
}

export interface ContentItem {
  id: string;
  text: string;
  imageUrls: string[];
  source: ContentSource;
  sourceApp: string; // package name
  capturedAt: number; // timestamp
}

export interface ContentImage {
  url: string;
  base64?: string;
  width?: number;
  height?: number;
}
