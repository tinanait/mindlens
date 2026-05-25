# MindLens 心镜 — Website

MindLens 心镜是一个基于 AI 的青少年内容安全守护系统。本项目是其 Web 站点，提供内容展示、实时拦截演示及多维度人格分析。

## 功能

- **Landing Page**: 品牌展示与功能介绍。
- **Demo (`/demo`)**: 模拟内容流 + AI 实时拦截演示。
- **Admin (`/admin`)**: 基于 SSE 的 5-人格分析面板，实时展示内容审计过程。

## 技术栈

- **框架**: Next.js 14 App Router
- **样式**: Tailwind CSS + shadcn/ui
- **LLM**: OpenRouter LLM
- **部署**: Vercel Serverless

## 本地开发

### 前置要求

- Node.js 18+
- npm

### 步骤

1. 安装依赖：
   ```bash
   npm install
   ```
2. 配置环境变量：
   ```bash
   cp packages/website/.env.example packages/website/.env.local
   ```
   编辑 `packages/website/.env.local` 填入你的 OpenRouter API Key。
3. 启动开发服务器：
   ```bash
   npm run dev -w packages/website
   ```

## 环境变量

| 变量名 | 说明 | 默认值 |
|--------|------|--------|
| `LLM_API_KEY` | OpenRouter API Key (必填) | - |
| `LLM_API_URL` | LLM API 接口地址 | `https://openrouter.ai/api/v1` |
| `LLM_API_MODEL` | 使用的 LLM 模型 | `deepseek/deepseek-v4-flash` |

## Vercel 部署

1. Fork 本仓库。
2. 在 Vercel 中导入项目。
3. 设置 **Root Directory** 为 `packages/website`。
4. 在 Environment Variables 中配置上述环境变量。
5. 点击 Deploy。

## API 端点

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/api/analyze` | 提交内容进行安全分析 |
| GET | `/api/analyze/stream` | 获取 SSE 实时人格分析流 |
| GET | `/api/health` | 服务健康检查 |

## 免责声明

演示数据仅用于实时分析，系统不存储任何用户输入，也不将其用于模型训练。LLM 服务由 OpenRouter 提供。
