import type { Metadata } from 'next';
import { Container } from '@/components/layout';
import { AdminPanel } from '@/components/admin/AdminPanel';

export const metadata: Metadata = {
  title: '管理面板 | MindLens 心镜',
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminPage() {
  return (
    <div className="py-8 bg-muted/10 pb-16">
      <Container>
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight">管理面板</h1>
          <p className="text-muted-foreground mt-2">
            实时查看 MindLens 心镜多角色评估引擎的工作状态。
          </p>
        </div>
        
        <AdminPanel />
      </Container>
    </div>
  );
}
