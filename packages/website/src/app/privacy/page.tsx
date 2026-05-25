import type { Metadata } from 'next'
import { Container } from '@/components/layout'

export const metadata: Metadata = { title: '隐私政策 | MindLens 心镜' }

export default function PrivacyPage() {
  return (
    <Container className="py-12 max-w-3xl">
      <h1 className="text-3xl font-bold mb-8">隐私政策</h1>
      <h2 className="text-xl font-semibold mb-2">数据收集</h2>
      <p className="mb-6 text-muted-foreground">本演示网站不收集、不存储任何用户数据。所有演示内容均为模拟数据，仅用于实时分析展示。</p>
      <h2 className="text-xl font-semibold mb-2">LLM 服务</h2>
      <p className="mb-6 text-muted-foreground">AI 分析功能由 OpenRouter 提供。分析请求不包含任何个人信息，不用于模型训练。</p>
      <h2 className="text-xl font-semibold mb-2">联系方式</h2>
      <p className="text-muted-foreground">如有疑问，请通过 GitHub Issues 联系我们。</p>
    </Container>
  )
}
