import { Metadata } from 'next';
import { DemoClient } from '@/components/demo/DemoClient';

export const metadata: Metadata = {
  title: '在线体验 | MindLens 心镜',
  description: '模拟小红书信息流体验 MindLens 心镜的内容干预功能',
};

export default function DemoPage() {
  return <DemoClient />;
}
