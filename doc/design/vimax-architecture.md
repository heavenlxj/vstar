# ViMax Pipeline 架构文档

> 多智能体视频生成系统 — 从创意到成片的完整 AI 导演流水线

---

## 一、概述

ViMax Pipeline 是 vstar/kinkora 平台的核心差异化能力。它不是简单的 "text → video" 生成，而是一个**多智能体协作的电影制作系统**，模拟真实电影工业的完整流程：

```
创意 → 编剧 → 角色设计 → 分镜 → 摄影调度 → 逐帧生成 → 视频合成 → 成片
```

### 与现有 AI 视频工具的对比

| 能力 | 普通 AI 视频工具 | VStar + ViMax |
|------|-----------------|---------------|
| 单镜头生成 | ✅ | ✅ |
| 多镜头连贯视频 | ❌ | ✅ 全自动 |
| 角色一致性 | ❌（每镜变脸） | ✅ 三视角定妆照 + 智能参考选择 |
| 专业分镜设计 | ❌ | ✅ 电影级镜头语言 |
| 多机位调度 | ❌ | ✅ Camera Tree 依赖管理 |
| 剧本→视频 | ❌ | ✅ Script2Video |
| 创意→视频 | ❌ | ✅ Idea2Video |

---

## 二、Pipeline 架构

### 2.1 整体流程 (Idea2Video)

```
用户输入一句话
       │
       ▼
┌──────────────────────────────────────────────────────┐
│ Stage 1: Screenwriter (故事发展)                       │
│   • LLM 调用 (GPT-4o / Claude)                        │
│   • 输入: idea + user_requirement                     │
│   • 输出: 完整故事 (标题+大纲+人物+分幕叙事)               │
│   • 产物: story (text)                                │
├──────────────────────────────────────────────────────┤
│ Stage 2: CharacterExtractor (角色提取)                  │
│   • LLM 结构化输出                                     │
│   • 输入: story                                       │
│   • 输出: CharacterInScene[] (含静态/动态特征)            │
│   • 产物: characters (JSON)                           │
├──────────────────────────────────────────────────────┤
│ Stage 3: CharacterPortraitsGenerator (定妆照生成)       │
│   • 调度 kinkora 图像生成                              │
│   • 每个角色: front/side/back 三视角                    │
│   • 产物: portrait URLs                               │
├──────────────────────────────────────────────────────┤
│ Stage 4: Screenwriter (剧本写作)                       │
│   • LLM 结构化输出                                     │
│   • 输入: story + user_requirement                    │
│   • 输出: scene_scripts[] (标准剧本格式)                 │
│   • 产物: scripts (JSON array)                        │
├──────────────────────────────────────────────────────┤
│ Stage 5: StoryboardArtist (分镜设计)                   │
│   对每个 scene:                                        │
│   a. design_storyboard() → ShotBriefDescription[]     │
│   b. decompose_visual() → ShotDescription (ff/lf/motion)│
│   c. build_camera_tree() → Camera[]                   │
│   写入 storyboard_shots 表                             │
│   产物: shots (DB records)                            │
├──────────────────────────────────────────────────────┤
│ Stage 6: Shot Generation (视频生成分发)                  │
│   对每个 shot:                                         │
│   • Prompt Compiler 编译电影参数 → prompt              │
│   • 调度 kinkora AI generation (Seedance/Veo/...)     │
│   • 异步执行，Webhook 回调更新状态                       │
│   产物: video URLs (逐 shot)                           │
├──────────────────────────────────────────────────────┤
│ Stage 7: Concatenation (视频拼接)                      │
│   • MoviePy / FFmpeg 拼接所有 shot 视频                 │
│   • 产物: final_video.mp4                             │
└──────────────────────────────────────────────────────┘
```

### 2.2 ViMax Agents 详解

#### Screenwriter (编剧)
- **模型**: GPT-4o / Claude (可配置)
- **能力**: 创意扩展、故事结构设计、角色发展、场景描绘
- **Prompt 特点**: 强调 "Show, Don't Tell"，要求可拍摄的具体描述而非抽象情感

#### CharacterExtractor (角色提取)
- **模型**: GPT-4o / Claude
- **能力**: 从剧本识别所有角色，提取静态特征(外貌/体型)和动态特征(服装/配饰)
- **输出**: 结构化 JSON，区分 visible/invisible 角色

#### StoryboardArtist (分镜师)
- **模型**: GPT-4o / Claude
- **能力**: 剧本→镜头级分镜，运用电影语言(景别/角度/运动)
- **输出**: 每个 shot 的视觉描述 + 音频指导 + 相机编号

#### Visual Decomposer (视觉分解)
- **模型**: GPT-4o / Claude
- **能力**: 将 shot 描述拆为首帧/末帧/运动三部分
- **variation_type**: small(微变) / medium(角色转身/新人入场) / large(构图大变)

#### ReferenceImageSelector (参考图选择)
- **模型**: GPT-4o / Claude
- **能力**: 从角色定妆照池中选择最佳参考图，生成优化的生成 prompt
- **关键**: 确保角色一致性 — 这是 ViMax 的核心差异化

#### Camera Tree Builder (机位树)
- **模型**: GPT-4o / Claude
- **能力**: 分析 shot 之间的机位继承关系，构建 camera dependency tree
- **用途**: 子镜头从父镜头继承环境/构图信息，减少生成不一致

---

## 三、后端实现

### 3.1 文件结构

```
app/services/vimax/
├── __init__.py          # 模块导出
├── schemas.py           # Pydantic 数据模型
├── agents.py            # ViMax Agent 实现（LLM prompt + 调用）
└── pipeline.py          # Pipeline 编排器 + 状态管理

app/api/director/
└── vimax_routes.py      # API 端点

migrations/
└── create_vimax_tables.sql  # DB schema
```

### 3.2 API 端点

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/api/v1/director/vimax/idea-to-storyboard` | 启动 Idea2Video pipeline |
| POST | `/api/v1/director/vimax/script-to-storyboard` | 启动 Script2Video pipeline |
| GET | `/api/v1/director/vimax/pipeline/{id}/status` | 查询 pipeline 进度 |
| POST | `/api/v1/director/vimax/pipeline/{id}/cancel` | 取消 pipeline |

### 3.3 Pipeline 状态模型

```python
PipelineStatus:
  pending → running → completed / failed / cancelled

PipelineStage:
  story_development → character_extraction → character_portraits
  → script_writing → storyboard_design → shot_generation
  → concatenation → completed
```

每个阶段完成后自动推进，状态持久化到 `vimax_pipelines` 表的 `stage_data` JSONB 字段。

### 3.4 关键设计决策

1. **异步非阻塞**: Pipeline 启动后立即返回 pipeline_id，前端轮询状态
2. **DB 状态持久化**: 每个阶段完成后保存中间产物(data)到 DB，支持断点恢复
3. **复用 kinkora AI 基础设施**: 图像/视频生成通过 kinkora 已有的 provider 系统
4. **LLM 可替换**: 通过环境变量配置 model 名称，支持 GPT-4o/Claude/等 OpenAI 兼容 API

---

## 四、前端集成

### 4.1 ViMax API Client (src/services/api.ts)

```typescript
vimaxApi.ideaToStoryboard({ project_id, idea, user_requirement, style })
vimaxApi.scriptToStoryboard({ project_id, script, user_requirement, style })
vimaxApi.getStatus(pipelineId)
vimaxApi.cancel(pipelineId)
```

### 4.2 Storyboard 页面集成

- Create 页面点击 "Generate Storyboard" → 调用 vimaxApi.ideaToStoryboard()
- Storyboard 页面通过 `useEffect` 轮询 pipeline 状态(每2秒)
- Pipeline 状态以 banner 形式展示在 Storyboard 页面顶部
- 显示当前阶段 + 已完成步骤(✓)
- Pipeline 完成后自动刷新 shot 列表

### 4.3 进度展示

```
┌─────────────────────────────────────────────────────────┐
│ ◌ ViMax Pipeline: storyboard_design                      │
│ ✓ Story developed  ✓ 3 characters extracted              │
│ ✓ Portraits generated  ✓ 2 scenes scripted               │
│ ⟳ Designing shots...                                     │
└─────────────────────────────────────────────────────────┘
```

---

## 五、部署注意

1. **LLM API Key**: 需要配置 `OPENAI_API_KEY`(或 `LLM_API_KEY`+`LLM_BASE_URL`)
2. **DB Migration**: 运行 `migrations/create_vimax_tables.sql`
3. **图像生成模型**: 需要确保 kinkora 有可用的 text-to-image 模型(用于角色定妆照)
4. **视频生成模型**: 复用 kinkora 已有的 Seedance/Veo 等模型
5. **Pipeline 超时**: 完整 pipeline 可能需要 3-10 分钟，取决于 shot 数量
