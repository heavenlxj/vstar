# AI Director Studio — 技术设计文档

> **产品需求文档**: [init_product.md](../init_product.md)
> **UI 设计稿**: [ai_director_platform_design](./ai_director_platform_design/)

---

## 一、需求与设计稿的映射分析

### 产品需求 → UI 设计稿覆盖度

| 需求模块 | 设计稿组件 | 覆盖度 | 需要补充 |
|---------|-----------|-------|---------|
| **Create 首页** (§七) | `CreateHero.tsx` + `FloatingControls.tsx` | ✅ 80% | 需补充：参考图上传、@角色/@场景/@风格 mention、第二层高级控制 (Voice, Environment, Character) |
| **Genre System** (§九) | `GenreSelector.tsx` — 9 种 | ⚠️ 60% | 需扩展至 14 种 (缺 Fantasy, Cyberpunk, Documentary, Luxury, Music Video) |
| **Color Palette** (§十) | `ColorPaletteSelector.tsx` — 6 种 | ⚠️ 60% | 需扩展至 10 种 (缺 Golden Sunset, Dream Pastel, Dark Horror, Vintage Cinema), 需要 LUT 风格 Hover Preview |
| **Lighting System** (§十一) | `LightingSelector.tsx` — 7 种 | ⚠️ 70% | 需扩展至 10 种 (缺 Contre Jour/Backlight→同一, Soft Cross, Studio Softbox, Rain Reflection) |
| **Camera Moveset** (§十二) | `CameraSelector.tsx` — 6 styles | ⚠️ 50% | 缺基础运镜 12 种 + 高级 Cinematic Moveset 11 种 + 速度曲线 |
| **Camera Settings** (§十三) | `CameraSettingsPanel.tsx` — body/lens/focal/aperture | ✅ 85% | 需扩展 Camera Body 为 6 种, Lens 补充 Telephoto Compression |
| **Storyboard Studio** (§十四) | `StoryboardStudio.tsx` + `ShotCard.tsx` | ✅ 75% | 缺 AI Panel (左侧), Timeline Preview (底部), Character 关联 |
| **Shot Card** (§十五) | `ShotCard.tsx` | ✅ 80% | 缺 Character 选择, Lock Character, Expand Advanced |
| **Storyboard AI** (§十六) | — | ❌ 0% | 全新功能：AI Director 对话、AI Continuity、AI Shot Suggestion |
| **Character Studio** (§十七) | `CharacterLab.tsx` | ✅ 70% | 缺 Emotion Pack, Voice Pack, Pose Library, Style Transfer, @mention 集成 |
| **Template Marketplace** (§十八) | — | ❌ 0% | 全新页面：分类浏览、模板结构 (Storyboard + Camera + Editing Rhythm + Music + Subtitle) |
| **Timeline Editor** (§十九) | `TimelineEditor.tsx` | ⚠️ 50% | 设计稿为简化版; 实际能力从 nano-banana VideoEditor 迁移 (5轨道、转场、字幕、音频) |
| **Workflow Pro** (§二十) | — | ❌ 0% | 高级功能, 从 nano-banana Canvas 迁移 Node Graph |
| **Prompt Compiler** (§二十二) | — | ❌ 0% | 后端新模块：Cinematic 参数 → Prompt 编译 |
| **Projects** (§六 导航) | `Navigation.tsx` 有 Projects 按钮 | ⚠️ 10% | 只有按钮，缺完整项目列表页 |
| **Assets** (§六 导航) | — | ❌ 0% | 全新页面 |

### 设计稿中已有但需求文档未详细展开的

| 设计稿组件 | 说明 | 处理建议 |
|-----------|------|---------|
| `AdvancedStylePanel.tsx` | Color Palette + Lighting + Camera Moveset 的 Modal 汇总面板 | 保留，作为第二层高级控制的入口 |
| `AspectRatioSelector.tsx` | 5 种比例 (16:9, 9:16, 1:1, 21:9, 4:5) | 直接采用 |
| `DurationSelector.tsx` | 5 种时长 (5s, 10s, 30s, 1min, 2min) | 直接采用 |
| `ImageWithFallback.tsx` | Figma 图片容错组件 | 可参考用于 Shot 预览 |

---

## 二、整体架构

### 产品层级映射（需求 §五）

```
Create Layer      → Page 1: Create 首页 (Prompt + Floating Director Panel)
    ↓
Storyboard Layer  → Page 2: Storyboard Studio (Shot Cards + AI Panel + Timeline Preview)
    ↓
Cinematic Layer   → 贯穿所有页面的 Cinematic System (Genre/Palette/Lighting/Camera/Motion)
    ↓
Generation Layer  → 后端: Prompt Compiler → Model Router → Clip Generator (Kinkora AI Model System)
    ↓
Editing Layer     → Page 4: Timeline Editor (迁移自 nano-banana VideoEditor)
    ↓
Publishing Layer  → Export + Publish (后端新增)
```

### 技术栈

```
┌─────────────────────────────────────────────────────────────┐
│                    AI Director Studio Frontend               │
│                 React 18 + Vite + TailwindCSS 4              │
│                                                              │
│  ┌──────────┐ ┌──────────────┐ ┌──────────────┐ ┌────────┐ │
│  │  Create   │ │  Storyboard  │ │  Character   │ │Timeline│ │
│  │  (设计稿) │ │  Studio      │ │  Studio      │ │Editor  │ │
│  │          │ │  (设计稿)    │ │  (设计稿)    │ │(迁移)  │ │
│  └──────────┘ └──────────────┘ └──────────────┘ └────────┘ │
│  ┌──────────┐ ┌──────────────┐ ┌──────────────┐ ┌────────┐ │
│  │Templates │ │  Projects    │ │  Assets      │ │Workflow│ │
│  │(新建)    │ │  (新建)      │ │  (新建)      │ │Pro     │ │
│  │          │ │              │ │              │ │(迁移)  │ │
│  └──────────┘ └──────────────┘ └──────────────┘ └────────┘ │
│                                                              │
│  共享: shadcn/ui + Radix UI + Motion + Zustand + Lucide      │
└──────────────────────┬──────────────────────────────────────┘
                       │ REST API + WebSocket
┌──────────────────────┴──────────────────────────────────────┐
│                   Kinkora Backend (复用 + 扩展)               │
│                                                              │
│  复用模块:                                                    │
│  ┌──────┐ ┌────────┐ ┌──────────┐ ┌──────────┐ ┌────────┐  │
│  │ Auth │ │ Stripe │ │ AI Model │ │ Workflow │ │ Task   │  │
│  │Supa  │ │ Sub    │ │ System   │ │ Engine   │ │ Mgmt   │  │
│  └──────┘ └────────┘ └──────────┘ └──────────┘ └────────┘  │
│                                                              │
│  新增模块:                                                    │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────────────┐ │
│  │ Story Planner│ │ Prompt       │ │ Director Studio API  │ │
│  │ (LLM 拆解)  │ │ Compiler     │ │ projects/storyboard/ │ │
│  │              │ │ (参数→Prompt)│ │ characters/templates │ │
│  └──────────────┘ └──────────────┘ └──────────────────────┘ │
│                                                              │
│  Supabase (DB + Storage + Auth + Realtime)                   │
└──────────────────────────────────────────────────────────────┘
```

---

## 三、前端复用策略

### 从设计稿 (ai_director_platform_design) 还原

直接迁移的组件（已有完整实现）：

| 设计稿组件 | 目标路径 | 改造要点 |
|-----------|---------|---------|
| `CreateHero.tsx` | `src/pages/Create.tsx` | 接入真实 API; 添加 @mention; 参考图上传 |
| `Navigation.tsx` | `src/components/Navigation.tsx` | 接入 React Router; 添加 Templates/Projects/Assets/Workflow Pro 导航 |
| `FloatingControls.tsx` | `src/components/FloatingControls.tsx` | 第一层新手 + 第二层高级双层; 状态提升到 projectStore |
| `StoryboardStudio.tsx` | `src/pages/StoryboardStudio.tsx` | 接入后端 API; 添加 AI Panel 左栏; Timeline Preview 底栏 |
| `ShotCard.tsx` | `src/components/storyboard/ShotCard.tsx` | 接入真实生成; Character 选择; Lock Character |
| `CharacterLab.tsx` | `src/pages/CharacterStudio.tsx` | 接入后端 CRUD; Face Lock 上传; 扩展 Voice/Emotion/Pose |
| `TimelineEditor.tsx` | `src/pages/TimelineEditor.tsx` | **替换为 nano-banana 迁移版本**，设计稿仅作 UI 参考 |
| `AdvancedStylePanel.tsx` | `src/components/panels/AdvancedStylePanel.tsx` | 扩展 Palette/Lighting/Moveset 选项数量 |
| `CameraSettingsPanel.tsx` | `src/components/panels/CameraSettingsPanel.tsx` | 扩展 Camera Body 选项 |
| `GenreSelector.tsx` | `src/components/controls/GenreSelector.tsx` | 扩展至 14 种 |
| `AspectRatioSelector.tsx` | `src/components/controls/AspectRatioSelector.tsx` | 直接使用 |
| `DurationSelector.tsx` | `src/components/controls/DurationSelector.tsx` | 直接使用 |
| `ColorPaletteSelector.tsx` | `src/components/controls/ColorPaletteSelector.tsx` | 扩展至 10 种; 添加 LUT Hover Preview |
| `LightingSelector.tsx` | `src/components/controls/LightingSelector.tsx` | 扩展至 10 种 |
| `CameraSelector.tsx` | `src/components/controls/CameraSelector.tsx` | 扩展运镜; 添加速度曲线 |

### 从 nano-banana-art-forge 迁移

| nano-banana 模块 | 迁移方式 | 适配要点 |
|------------------|---------|---------|
| `videoEditorStore.ts` (493行 Zustand) | 完整迁移 | 暗色主题; Storyboard→Timeline 自动导入 clips |
| `VideoEditorLayout` + Timeline 组件 | 完整迁移 | 适配深黑 Cinematic UI (需求 §二十三); 5 轨道 |
| `VideoEditorOverlay` | 迁移为独立页面 | 从 overlay 改为 `/project/:id/editor` 全屏页 |
| `canvasStore.ts` runNode 逻辑 | 参考模式 | 用于 Shot 生成的 AI 调用 + 轮询模式 |
| `aiGenerationService` API 层 | 迁移 | 对接 Kinkora 后端 |
| Canvas Node Graph (CanvasApp.tsx) | Phase 6 迁移 | Workflow Pro 页面 |

---

## 四、后端复用策略 (Kinkora)

### 直接复用（无改动）

| 模块 | 文件 | 用途 |
|------|------|------|
| **Auth** | `app/core/dependencies.py` | Supabase JWT 验证 + 用户 Profile |
| **Task Mgmt** | `app/services/task_management_service.py` | Shot 生成任务提交/轮询/状态 |
| **Storage** | `app/api/storage/routes.py` | 用户上传参考图、角色图片 |
| **AI Provider** | `app/services/ai/providers/` | Wavespeed/Replicate/Ark 等多模型调用 |

### 复用 + 扩展

| 模块 | 复用内容 | 扩展内容 |
|------|---------|---------|
| **Stripe** (`subscription_service.py`) | checkout/webhook/credits 体系 | 新增 Director Studio 定价方案 (Free/Pro/Studio/Enterprise) |
| **AI Model System** (`ai/base.py`) | AIServiceBase + model config | 新增 LLM 模型配置 (Story Planner 用) |
| **Workflow Engine** (`workflow/`) | WorkflowEngine + YAML 配置 | 新增 batch_storyboard_generate workflow |

### 新增模块

| 模块 | 说明 | 核心逻辑 |
|------|------|---------|
| **Story Planner** | Prompt → Shot 列表拆解 | LLM (GPT-4o/Claude) structured output → shots JSON |
| **Prompt Compiler** | Cinematic 参数 → 生成 Prompt | Genre + Palette + Lighting + Camera + Motion → 编译为完整 prompt |
| **Director Studio API** | 新增 router | `/api/v1/director/` projects, storyboard, characters, templates, timeline |

---

## 五、Cinematic System 详细设计（核心竞争力）

### Prompt Compiler（需求 §二十二）

用户在 UI 选择的电影参数，最终由 Prompt Compiler 编译为 AI 模型可理解的 prompt。

```python
# 伪代码示例
def compile_prompt(shot: Shot, project: Project) -> str:
    parts = [shot.description]
    
    # Genre atmosphere
    if project.genre:
        parts.append(GENRE_PROMPT_MAP[project.genre])
        # e.g. "epic" → "heroic cinematic atmosphere, grand scale"
    
    # Camera motion
    if shot.camera_motion:
        parts.append(MOTION_PROMPT_MAP[shot.camera_motion])
        # e.g. "orbit" → "slow orbiting camera movement"
    
    # Lens
    if shot.lens:
        parts.append(LENS_PROMPT_MAP[shot.lens])
        # e.g. "50mm" → "50mm portrait lens, shallow depth of field"
    
    # Lighting
    if shot.lighting:
        parts.append(LIGHTING_PROMPT_MAP[shot.lighting])
        # e.g. "neon_alley" → "neon-lit alley, colorful reflections on wet streets"
    
    # Color palette
    if project.color_palette:
        parts.append(PALETTE_PROMPT_MAP[project.color_palette])
        # e.g. "teal_orange" → "teal orange blockbuster color grading"
    
    # Camera body
    if project.camera_body:
        parts.append(CAMERA_BODY_PROMPT_MAP[project.camera_body])
        # e.g. "raw_16mm" → "shot on 16mm film, visible grain, organic texture"
    
    return ", ".join(parts)
```

### Cinematic 参数扩展对照

**Genre** (需求 §九 → 14 种):
```
Action, Drama, Comedy, Horror, Noir, Epic, Anime, Commercial,
Sci-Fi, Fantasy, Cyberpunk, Documentary, Luxury, Music Video
```

**Color Palette** (需求 §十 → 10 种):
```
Teal Orange Epic, Hyper Neon, Cold Steel, Classic B&W, Bleach Bypass,
Golden Sunset, Dream Pastel, Dark Horror, Vintage Cinema, Film Grain
```

**Lighting** (需求 §十一 → 10 种):
```
Window Soft, Contre Jour, Overhead Drama, Sunset Glow, Neon Alley,
Moonlight, Horror Flicker, Soft Cross, Studio Softbox, Rain Reflection
```

**Camera Moveset** (需求 §十二):
- 基础 12 种: Static, Pan L/R, Tilt U/D, Zoom In/Out, Orbit, Dolly In/Out, Drone Shot, Handheld
- 高级 11 种: Dreamy Flow, Raw Chaos, Epic Scale, One Take, Silent Machine, Intimate Observer, Impossible Camera, Documentary Snap, Cinematic Push, Floating Drone, Speed Ramp
- 速度曲线 5 种: Slow Build, Fast Impact, Action Ramp, Dramatic Pause, Cinematic Acceleration

**Camera Body** (需求 §十三 → 6 种):
```
Raw 16mm, Fine Film, Clean Digital, Cinema Pro, Vintage VHS, Documentary Cam
```

**Lens** (需求 §十三 → 7 种):
```
Anamorphic, Vintage Haze, Extreme Macro, Portrait Prime, Warm Halation, Wide Cine, Telephoto Compression
```

---

## 六、数据模型

### vstar_projects
```sql
CREATE TABLE vstar_projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id),
  name VARCHAR(255) NOT NULL,
  description TEXT,
  prompt TEXT,                           -- 原始创意 Prompt
  status VARCHAR(50) DEFAULT 'draft',    -- draft | storyboarding | generating | ready | exported
  template_id VARCHAR(100),
  -- Cinematic 全局参数
  genre VARCHAR(50),
  color_palette VARCHAR(50),
  lighting VARCHAR(50),
  camera_style VARCHAR(50),
  camera_body VARCHAR(50),
  lens VARCHAR(50),
  camera_motion VARCHAR(50),
  speed_curve VARCHAR(50),
  -- Camera Settings
  focal_length INTEGER DEFAULT 35,
  aperture FLOAT DEFAULT 2.8,
  -- Layout
  aspect_ratio VARCHAR(20) DEFAULT '16:9',
  target_duration INTEGER DEFAULT 30,
  -- Meta
  thumbnail_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

### storyboard_shots
```sql
CREATE TABLE storyboard_shots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES vstar_projects(id) ON DELETE CASCADE,
  shot_number INTEGER NOT NULL,
  description TEXT NOT NULL,
  -- Per-shot cinematic overrides (NULL = inherit from project)
  genre VARCHAR(50),
  lighting VARCHAR(50),
  lens VARCHAR(50),
  camera_motion VARCHAR(50),
  camera_body VARCHAR(50),
  color_palette VARCHAR(50),
  focal_length INTEGER,
  aperture FLOAT,
  speed_curve VARCHAR(50),
  duration FLOAT DEFAULT 5.0,
  -- AI generation
  compiled_prompt TEXT,                  -- Prompt Compiler 编译结果
  image_url TEXT,
  video_url TEXT,
  generation_status VARCHAR(50) DEFAULT 'pending',
  generation_task_id VARCHAR(100),
  generation_model VARCHAR(100),         -- 使用的模型 (kling/veo/seedance...)
  -- Variations
  variations JSONB DEFAULT '[]',
  -- Character refs
  character_ids UUID[] DEFAULT '{}',
  -- Order
  sort_order INTEGER NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

### vstar_characters
```sql
CREATE TABLE vstar_characters (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  project_id UUID,                       -- NULL = 全局角色
  name VARCHAR(255) NOT NULL,
  code VARCHAR(20),                      -- #001, #002
  description TEXT,
  -- Face Lock
  face_locked BOOLEAN DEFAULT FALSE,
  face_reference_url TEXT,
  face_embedding JSONB,                  -- 可选：存储 face embedding 用于一致性
  -- Assets
  thumbnail_url TEXT,
  appearance JSONB,
  poses JSONB DEFAULT '[]',
  outfits JSONB DEFAULT '[]',
  emotions JSONB DEFAULT '[]',           -- Emotion Pack (需求 §十七)
  voice_config JSONB,                    -- Voice Pack (需求 §十七)
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

### vstar_templates
```sql
CREATE TABLE vstar_templates (
  id VARCHAR(100) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  -- 分类
  platform VARCHAR(50),                  -- tiktok, reels, youtube_shorts, youtube
  category VARCHAR(50),                  -- viral_shorts, story, commercial
  -- 模板结构 (需求 §十八)
  aspect_ratio VARCHAR(20) NOT NULL,
  target_duration INTEGER,
  shot_presets JSONB,                    -- Storyboard 预设
  camera_language JSONB,                 -- Camera Language 预设
  editing_rhythm JSONB,                  -- Editing Rhythm 预设
  music_style VARCHAR(50),
  subtitle_style VARCHAR(50),
  style_preset JSONB,                    -- Genre + Palette + Lighting
  -- Meta
  thumbnail_url TEXT,
  is_premium BOOLEAN DEFAULT FALSE,
  tier VARCHAR(20) DEFAULT 'free',       -- free, pro, studio
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

### vstar_timeline_state
```sql
CREATE TABLE vstar_timeline_state (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID UNIQUE NOT NULL REFERENCES vstar_projects(id) ON DELETE CASCADE,
  -- 5 轨道 (需求 §十九)
  video_clips JSONB DEFAULT '[]',
  subtitle_track JSONB DEFAULT '[]',
  music_track JSONB DEFAULT '[]',
  sfx_track JSONB DEFAULT '[]',
  voice_track JSONB DEFAULT '[]',
  -- Transitions
  transitions JSONB DEFAULT '[]',
  total_duration FLOAT DEFAULT 0,
  -- Export
  export_status VARCHAR(50) DEFAULT 'idle',
  export_url TEXT,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

---

## 七、API 设计

### Director Studio API (新增)

```
# Projects
POST   /api/v1/director/projects               — 创建项目
GET    /api/v1/director/projects               — 项目列表
GET    /api/v1/director/projects/:id           — 项目详情
PUT    /api/v1/director/projects/:id           — 更新项目
DELETE /api/v1/director/projects/:id           — 删除项目

# Storyboard
POST   /api/v1/director/storyboard/generate    — AI 拆解 Prompt → Shots
GET    /api/v1/director/storyboard/:project_id — 获取 Shot 列表
PUT    /api/v1/director/shots/:id              — 更新 Shot
DELETE /api/v1/director/shots/:id              — 删除 Shot
POST   /api/v1/director/shots/:id/generate     — 生成单个 Shot (图像/视频)
POST   /api/v1/director/shots/:id/variations   — 生成变体
POST   /api/v1/director/shots/batch-generate   — 批量生成
POST   /api/v1/director/storyboard/reorder     — 重排序

# AI Director (需求 §十六)
POST   /api/v1/director/ai-suggest             — AI 场景建议 / 导演调整

# Characters
POST   /api/v1/director/characters             — 创建角色
GET    /api/v1/director/characters             — 角色列表
PUT    /api/v1/director/characters/:id         — 更新
DELETE /api/v1/director/characters/:id         — 删除
POST   /api/v1/director/characters/:id/generate — AI 生成形象
POST   /api/v1/director/characters/:id/face-lock — Face Lock

# Templates
GET    /api/v1/director/templates              — 模板列表 (含分类筛选)
GET    /api/v1/director/templates/:id          — 模板详情
POST   /api/v1/director/templates/:id/apply    — 应用模板

# Timeline
GET    /api/v1/director/timeline/:project_id          — 获取
PUT    /api/v1/director/timeline/:project_id          — 保存
POST   /api/v1/director/timeline/:project_id/export   — 导出

# Prompt Compiler (内部调用, 也可暴露为调试 API)
POST   /api/v1/director/compile-prompt         — 编译 Cinematic 参数为 Prompt
```

### 复用的 Kinkora 既有 API
```
POST   /api/auth/*                — Supabase Auth
POST   /api/subscription/*       — Stripe 订阅 + Credits
POST   /api/ai-generation/*      — AI 模型调用 (Shot 生成最终调用此)
GET    /api/task-management/*     — 任务轮询
POST   /api/storage/*            — 文件上传
POST   /api/workflow/*           — Workflow 执行 (Workflow Pro 用)
```

---

## 八、前端路由

```
/                              → Create 首页 (需求 §七)
/create                        → Create (同上, 别名)
/projects                      → Projects 列表
/project/:id                   → 项目详情 (跳转到当前阶段)
/project/:id/storyboard        → Storyboard Studio (需求 §十四)
/project/:id/characters        → Character Studio (需求 §十七)
/project/:id/editor            → Timeline Editor (需求 §十九)
/project/:id/workflow          → Workflow Pro (需求 §二十)
/templates                     → Template Marketplace (需求 §十八)
/assets                        → Assets 管理
/settings                      → 账户 / 订阅
```

### 导航结构（需求 §六 — 8 个一级导航）

```
[Create] [Storyboard] [Characters] [Templates] [Projects] [Assets] [Editor] [Workflow Pro]
```

**注意**: Storyboard/Characters/Editor/Workflow Pro 在进入某个项目后才可用，否则跳转到 Projects 或 Create。

---

## 九、Zustand Store 设计

| Store | 职责 | 来源 |
|-------|------|------|
| `useAuthStore` | 认证、Profile、Credits | 参考 nano-banana AuthContext |
| `useProjectStore` | 当前项目、Cinematic 全局参数 | 新建 |
| `useStoryboardStore` | Shot 列表、选中 Shot、生成状态 | 新建 |
| `useCharacterStore` | 角色列表、选中角色 | 新建 |
| `useTimelineStore` | 5 轨道、播放、导出 | 迁移自 nano-banana `videoEditorStore.ts` |
| `useTemplateStore` | 模板列表、筛选 | 新建 |
| `useCinematicStore` | Cinematic 参数 (Genre/Palette/Lighting/Camera/Motion/Speed) | 新建 |
| `useUIStore` | 当前视图、Modal、通知 | 新建 |

---

## 十、实现阶段

### Phase 1: 脚手架 + Create 首页 (Week 1-2)

**目标**: 可运行的前端 + Create 首页完整还原

- [ ] Vite + React + TailwindCSS 4 + shadcn/ui 项目初始化
- [ ] 从设计稿迁移 UI 组件 (shadcn ui, 控件组件)
- [ ] Navigation + React Router 路由
- [ ] Create 首页还原: `CreateHero` + `FloatingControls` + 所有 Selector
- [ ] `AdvancedStylePanel` + `CameraSettingsPanel` 还原
- [ ] Cinematic 参数扩展 (Genre 14种, Palette 10种, Lighting 10种, Moveset 23种)
- [ ] Kinkora 后端: 新增 `/api/v1/director/` router 骨架
- [ ] 数据库表创建
- [ ] Auth 集成 (Supabase)

### Phase 2: Storyboard Studio (Week 3-4)

**目标**: 核心 Pipeline — Prompt → Storyboard → Shot 生成

- [ ] Story Planner 后端 (LLM structured output → shots)
- [ ] Prompt Compiler 后端 (Cinematic 参数 → prompt)
- [ ] Storyboard Studio 页面 (三栏布局: AI Panel | Shot Cards | Timeline Preview)
- [ ] ShotCard 组件完整还原 + 扩展
- [ ] 单 Shot 生成 (Image + Video, 对接 Kinkora AI Generation)
- [ ] 批量生成 + 进度
- [ ] Shot 变体生成
- [ ] AI Director 对话 (§十六)

### Phase 3: Character Studio (Week 5)

**目标**: 角色系统 + Face Lock

- [ ] Character Studio 页面还原 + 扩展
- [ ] 角色 CRUD API
- [ ] AI 角色形象生成
- [ ] Face Lock (参考图 → face embedding → IP Adapter)
- [ ] @mention 集成 (Prompt 中引用角色)
- [ ] Storyboard Shot 关联角色

### Phase 4: Timeline Editor (Week 6-7)

**目标**: 从 nano-banana 迁移完整视频编辑器

- [ ] 迁移 `videoEditorStore.ts`
- [ ] 迁移 Timeline 组件, 适配 Cinematic 暗色主题 (§二十三)
- [ ] 5 轨道: Video / Subtitle / Music / SFX / Voice
- [ ] Storyboard → Timeline 自动导入 (Shot clips → video track)
- [ ] 转场 (Cut, Fade, Flash, Whip, Zoom, Film Burn, Glitch)
- [ ] 字幕 (Auto Subtitle, TikTok Style, Karaoke, Anime)
- [ ] 音频 (AI Voice, SFX, Music Sync)
- [ ] 播放预览
- [ ] 导出

### Phase 5: Templates + Projects + Assets (Week 8)

**目标**: 产品体验闭环

- [ ] Template Marketplace 页面 (Viral Shorts / Story / Commercial 分类)
- [ ] 模板应用流程 (选模板 → 自动创建项目 + 预填 Storyboard)
- [ ] Projects 列表页 (草稿/进行中/已完成)
- [ ] Assets 管理页
- [ ] 自动保存

### Phase 6: Workflow Pro + 商业化 (Week 9-10)

**目标**: 高级功能 + 上线

- [ ] Workflow Pro: 从 nano-banana Canvas 迁移 Node Graph
- [ ] "Open in Workflow Pro" — Shot → Workflow 节点
- [ ] Stripe 定价 (Free/Pro/Studio/Enterprise, §二十五)
- [ ] Credits 消耗 (每 Shot、每导出)
- [ ] 水印控制 (Free = 有水印)
- [ ] 分辨率控制 (Free 720p, Pro 1080p, Studio 4K)
- [ ] Onboarding 流程
- [ ] 部署

---

## 十一、视觉设计规范 (需求 §二十三)

### 关键词
Cinematic / Premium / Director Console / Dark Luxury / Futuristic

### 核心色彩
```css
--bg-primary: #0a0a0f;           /* 深黑底 */
--bg-secondary: #111118;         /* 卡片背景 */
--accent-blue: #3b82f6;          /* 蓝色辉光 */
--accent-purple: #8b5cf6;        /* 紫色辉光 */
--text-primary: rgba(255, 255, 255, 0.9);
--text-secondary: rgba(255, 255, 255, 0.5);
--border: rgba(255, 255, 255, 0.1);
--glass: rgba(15, 15, 20, 0.95); /* 玻璃拟态 */
```

### 设计语言
- **背景**: 深黑底 + 中央蓝色电影光晕 + 微粒子 + 体积雾
- **面板**: 玻璃拟态 (backdrop-blur-40px), Floating Panels
- **动效**: Smooth Motion (motion/react), Hover Glow, Panel Float
- **图标**: Lucide React, 极简风格
- **留白**: 大量留白, 内容聚焦

---

## 十二、技术栈总结

```json
{
  "frontend": {
    "framework": "React 18",
    "bundler": "Vite 6",
    "language": "TypeScript",
    "styling": "TailwindCSS 4 + tw-animate-css",
    "components": "shadcn/ui + Radix UI",
    "animation": "Motion (framer-motion) 12.x",
    "state": "Zustand",
    "routing": "React Router 7",
    "icons": "Lucide React",
    "timeline": "迁移自 nano-banana-art-forge",
    "workflow": "迁移自 nano-banana-art-forge Canvas"
  },
  "backend": {
    "framework": "FastAPI (Kinkora 复用)",
    "database": "Supabase (PostgreSQL)",
    "auth": "Supabase Auth",
    "storage": "Supabase Storage + CDN",
    "payment": "Stripe",
    "ai_models": "Wavespeed / Replicate / Ark (Kling/Veo/Seedance)",
    "llm": "GPT-4o / Claude (Story Planner)"
  }
}
```
