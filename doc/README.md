# VStar — AI Director Studio

> 从创意到成片的一站式 AI 视频创作平台

---

## 📁 项目结构

```
vstar/
├── frontend/              # React 18 + Vite + TailwindCSS 4 前端
│   └── src/
│       ├── pages/         # 页面组件
│       │   ├── LandingPage.tsx    # 落地页/首页
│       │   ├── CreatePage.tsx     # 创建页
│       │   ├── StoryboardPage.tsx # 分镜工作室
│       │   ├── CharactersPage.tsx # 角色实验室
│       │   └── EditorPage.tsx     # 时间轴编辑器
│       ├── components/    # UI 组件
│       ├── stores/        # Zustand 状态管理
│       ├── services/      # API 客户端
│       └── styles/        # Design Token 系统
├── doc/                   # 设计文档
│   └── design/
│       ├── design-system.md           # Cinematic Design System
│       ├── vimax-architecture.md      # ViMax Pipeline 架构
│       ├── product-feature-mapping.md # 产品功能映射
│       └── landing-page-copy.md       # 落地页文案
├── design/sketches/       # 设计原型
│   └── 001-cinematic-studio/
│       └── index.html     # 完整设计原型(浏览器可直接打开)
└── vercel.json            # Vercel 部署配置
```

## 🚀 快速开始

```bash
cd vstar/frontend
yarn install
yarn dev          # 开发服务器 → http://localhost:5173
```

## 📖 文档

| 文档 | 内容 |
|------|------|
| [Design System](./design/design-system.md) | Token 定义、组件规范、排版系统 |
| [ViMax Architecture](./design/vimax-architecture.md) | Pipeline 架构、Agent 详解、API 端点 |
| [Feature Mapping](./design/product-feature-mapping.md) | ViMax Agent → 产品 UI 映射 |
| [Landing Page Copy](./design/landing-page-copy.md) | 首页/SEO/社交媒体文案 |

## 🎨 设计原型

浏览器打开 `design/sketches/001-cinematic-studio/index.html` 查看完整设计原型。

## 🏗️ 技术栈

- **前端**: React 18 + Vite + TailwindCSS 4 + shadcn/ui + Zustand + Motion
- **后端**: Kinkora (FastAPI + Supabase + ViMax Pipeline)
- **AI**: Seedance / Veo / Wavespeed / Replicate
- **部署**: Vercel (前端) + Docker (后端)
