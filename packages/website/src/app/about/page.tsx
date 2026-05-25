import type { Metadata } from 'next'
import { Container } from '@/components/layout'

export const metadata: Metadata = { title: '关于 | MindLens 心镜' }

export default function AboutPage() {
  return (
    <Container className="py-12 max-w-3xl">
      <h1 className="text-3xl font-bold mb-8">关于 MindLens 心镜</h1>
      <h2 className="text-xl font-semibold mb-2">项目介绍</h2>
      <p className="mb-6 text-muted-foreground">MindLens 心镜是一款帮助青少年拦截负面内容的 AI 工具。不同于传统的关键词过滤，我们使用五个 AI 人格并行模拟青少年的内心反应，从认知层面识别有害内容。</p>
      <h2 className="text-xl font-semibold mb-2">技术栈</h2>
      <ul className="mb-6 text-muted-foreground list-disc list-inside space-y-1">
        <li>Next.js 14 App Router</li>
        <li>OpenRouter LLM API</li>
        <li>五人格并行分析引擎</li>
        <li>实时 SSE 流式传输</li>
      </ul>
      <h2 className="text-xl font-semibold mb-2">开源</h2>
      <p className="text-muted-foreground">本项目为开源项目，欢迎贡献代码。</p>
    </Container>
  )
}
