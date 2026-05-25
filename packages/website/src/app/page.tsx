import Link from 'next/link'
import type { Metadata } from 'next'
import { Container } from '@/components/layout'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

export const metadata: Metadata = {
  title: 'MindLens 心镜 — 守护青少年的内心世界',
  description: '用 AI 模拟青少年思维，实时拦截有害内容',
}

const personas = [
  { name: '小月', type: '自我价值敏感型', desc: '对"我不够好"类内容高度敏感，容易产生自我否定' },
  { name: '小宇', type: '社交比较型', desc: '容易受他人成就影响自我评价，产生嫉妒与自卑' },
  { name: '小然', type: '完美主义型', desc: '对失败 and 不完美极度焦虑，害怕犯错' },
  { name: '小晨', type: '情绪化型', desc: '情绪波动大，容易被负面内容感染和放大' },
  { name: '小荷', type: '归属感渴望型', desc: '渴望被接纳，害怕孤独和被排斥' },
]

const steps = [
  { num: '01', title: '内容检测', desc: 'AI 实时扫描用户正在浏览的社交媒体内容' },
  { num: '02', title: '五人格分析', desc: '5 个 AI 人格并行模拟青少年思维，输出内心独白与危险评分' },
  { num: '03', title: '智能拦截', desc: '危险分 ≥ 7 且 ≥ 3 个人格触发时，立即弹出正向金句覆盖层' },
]

export default function HomePage() {
  return (
    <main>
      {/* Hero */}
      <section className="bg-gradient-to-br from-primary/10 to-accent/10 py-24 text-center">
        <Container>
          <h1 className="text-4xl md:text-6xl font-bold text-primary mb-4">MindLens 心镜</h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            守护青少年的内心世界 — 用 AI 模拟青少年思维，实时拦截有害内容
          </p>
          <div className="flex gap-4 justify-center flex-wrap">
            <Link href="/demo" className="inline-flex items-center justify-center rounded-lg bg-primary text-primary-foreground px-6 py-2.5 text-sm font-medium transition-colors hover:bg-primary/80">
              立即体验 →
            </Link>
            <Link href="/admin" className="inline-flex items-center justify-center rounded-lg border border-border bg-background px-6 py-2.5 text-sm font-medium transition-colors hover:bg-muted">
              查看管理面板
            </Link>
          </div>
        </Container>
      </section>

      {/* How it works */}
      <section className="py-20 bg-background">
        <Container>
          <h2 className="text-3xl font-bold text-center mb-12">五人格并行分析机制</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {steps.map((step) => (
              <div key={step.num} className="text-center">
                <div className="w-16 h-16 rounded-full bg-primary/10 text-primary text-2xl font-bold flex items-center justify-center mx-auto mb-4">
                  {step.num}
                </div>
                <h3 className="text-xl font-semibold mb-2">{step.title}</h3>
                <p className="text-muted-foreground">{step.desc}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* Personas */}
      <section className="py-20 bg-muted/30">
        <Container>
          <h2 className="text-3xl font-bold text-center mb-12">五个 AI 人格</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {personas.map((p) => (
              <Card key={p.name} className="text-center">
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg">{p.name}</CardTitle>
                  <Badge variant="secondary" className="mx-auto text-xs">{p.type}</Badge>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">{p.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </Container>
      </section>

      {/* Screenshots */}
      <section className="py-20 bg-background">
        <Container>
          <h2 className="text-3xl font-bold text-center mb-12">产品截图</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="rounded-xl bg-primary/20 h-48 flex items-center justify-center text-primary font-medium">
              模拟小红书 Feed
            </div>
            <div className="rounded-xl bg-danger/20 h-48 flex items-center justify-center font-medium">
              实时拦截覆盖层
            </div>
            <div className="rounded-xl bg-accent/20 h-48 flex items-center justify-center font-medium">
              五人格分析面板
            </div>
          </div>
        </Container>
      </section>

      {/* Architecture */}
      <section className="py-20 bg-muted/30">
        <Container>
          <h2 className="text-3xl font-bold text-center mb-12">技术架构</h2>
          <div className="flex flex-wrap items-center justify-center gap-3 text-sm font-medium">
            <div className="px-4 py-2 bg-primary/10 rounded-lg text-primary">社交媒体内容</div>
            <span className="text-muted-foreground">→</span>
            <div className="px-4 py-2 bg-accent/10 rounded-lg">PersonaEngine</div>
            <span className="text-muted-foreground">→</span>
            <div className="px-4 py-2 bg-accent/10 rounded-lg">DecisionEngine</div>
            <span className="text-muted-foreground">→</span>
            <div className="px-4 py-2 bg-green-100 rounded-lg text-green-700">放行</div>
            <span className="text-muted-foreground">/</span>
            <div className="px-4 py-2 bg-danger/10 rounded-lg">拦截 + 金句</div>
          </div>
        </Container>
      </section>

      {/* Disclaimer */}
      <section className="py-8 bg-background border-t">
        <Container>
          <p className="text-center text-sm text-muted-foreground">
            演示数据仅用于实时分析，不存储、不训练。LLM 由 OpenRouter 提供。
          </p>
        </Container>
      </section>
    </main>
  )
}
