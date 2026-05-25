# 青少年内容守护者 (Teen Content Guardian)

AI-powered content safety monitor for minors. 基于 AI 的青少年内容安全守护系统，实时检测和过滤不适宜内容，保护未成年人上网安全。

## 项目结构

```
little-red-book/
├── packages/
│   ├── website/       # MindLens Web 站点 (Next.js)
│   ├── mobile/        # React Native 移动端应用
│   ├── backend/       # Express + TypeScript 后端服务
│   └── shared/        # 共享类型和工具
├── tsconfig.base.json # 共享 TypeScript 配置
└── package.json       # 根 monorepo 配置
```

## 快速开始

```bash
# 安装依赖
npm install

# 构建所有包
npm run build

# 开发模式
npm run dev -w packages/backend

# 运行所有测试
npm test
```

## 环境变量

参考 `.env.example` 配置环境变量。
