# ViMax 项目深度分析报告

> 项目: https://github.com/HKUDS/ViMax
> 技术报告: https://github.com/HKUDS/ViMax/blob/main/assets/ViMax_technical_report.pdf
> 分析日期: 2026-05-21
> 团队: HKUDS (香港大学)

---

## 一、项目概述

ViMax 是一个**多智能体(Multi-Agent) AI 视频生成框架**，定位为"导演、编剧、制片人、视频生成器四合一"。它将创意/剧本/小说自动转化为完整视频，覆盖从叙事理解、角色设计、分镜规划、镜头生成到最终视频合成的全流程。

**一句话概括**: 输入一个想法或剧本，输出一部带角色一致性的多镜头视频。

### 核心数据
- 语言: Python 3.12+
- 开源协议: MIT
- 包管理: uv (Rust-based, 替代 pip)
- LLM 框架: LangChain
- 视频合成: MoviePy + PySceneDetect
- 向量检索: FAISS
- 支持的 LLM 提供商: OpenAI-compatible (OpenRouter)、Google Gemini、MiniMax
- 支持的图像生成: Google NanoBanana (Gemini 2.5 Flash Image)、Doubao Seedream
- 支持的视频生成: Google Veo 3.1、Doubao Seedance

---

## 二、系统架构

### 整体架构分层

```
┌─────────────────────────────────────────────────────┐
│                   INPUT LAYER                        │
│   Idea / Script / Novel + User Requirements + Style  │
├─────────────────────────────────────────────────────┤
│               CENTRAL ORCHESTRATION                   │
│   Agent调度 · 阶段切换 · 资源管理 · 重试/降级         │
├──────────────────┬──────────────────────────────────┤
│ SCRIPT UNDERSTAND │  SCENE & SHOT PLANNING           │
│ 角色/环境提取      │  分镜设计 · 镜头列表             │
│ 场景边界识别       │  关键帧与节奏                    │
├──────────────────┴──────────────────────────────────┤
│            VISUAL ASSET PLANNING                     │
│  参考图选择 · 外观引导 · 提示词条件化                  │
├──────────────────┬──────────────────────────────────┤
│  ASSET INDEXING   │  CONSISTENCY & CONTINUITY        │
│  帧/参考图目录     │  角色/环境追踪                    │
│  嵌入向量 · 检索   │  参考匹配 · 时序连贯               │
├──────────────────┴──────────────────────────────────┤
│          VISUAL SYNTHESIS & ASSEMBLY                 │
│  图像生成 · 最佳帧选择 · 首尾帧→视频 · 剪辑合成       │
├─────────────────────────────────────────────────────┤
│                   OUTPUT LAYER                       │
│  帧图像 · 视频片段 · 最终视频 · 日志 · 工作目录产物     │
└─────────────────────────────────────────────────────┘
```

### 三大 Pipeline

| Pipeline | 输入 | 输出 | 状态 |
|----------|------|------|------|
| **Idea2Video** | 创意想法 + 需求 | 完整视频 | ✅ 可用 |
| **Script2Video** | 场景剧本 + 需求 | 完整视频 | ✅ 可用 |
| **Novel2Movie** | 完整小说 | 分集视频 | ❌ 未完成 |

#### Pipeline 1: Idea2Video 流程

```
Idea → Screenwriter.develop_story() → Story
     → CharacterExtractor.extract_characters() → Characters
     → CharacterPortraitsGenerator → Portraits (front/side/back)
     → Screenwriter.write_script_based_on_story() → Scene Scripts
     → For each scene:
         → Script2Video Pipeline → Scene Video
     → Concatenate all scene videos → Final Video
```

#### Pipeline 2: Script2Video 流程 (核心流程)

```
Script → CharacterExtractor → Characters (static/dynamic features)
       → CharacterPortraitsGenerator → Portraits Registry
       → StoryboardArtist.design_storyboard() → ShotBriefDescriptions (分镜列表)
       → StoryboardArtist.decompose_visual_description() → ShotDescriptions
         (分解为 ff_desc, lf_desc, motion_desc, variation_type)
       → CameraImageGenerator.construct_camera_tree() → Camera Tree
       → For each camera (并行):
           → Generate first frame (通过 ReferenceImageSelector 选参考图)
           → If parent camera: generate transition video → extract new camera image
           → Generate subsequent frames (并行)
       → For each shot (并行):
           → Generate video (first frame → video, or first+last frames → video)
       → Concatenate all shot videos → Final Video
```

#### Pipeline 3: Novel2Movie 流程 (未完成)

```
Novel → NovelCompressor.split() → Chunks
      → NovelCompressor.compress() → Compressed Chunks (并行)
      → NovelCompressor.aggregate() → Compressed Novel
      → EventExtractor → Events (顺序提取)
      → RAG: FAISS vector store + BGE Reranker → Relevant Chunks per Event
      → SceneExtractor → Scenes per Event
      → GlobalInformationPlanner → Merge Characters (Scene→Event→Novel)
      → Character Portrait Generation
      → [Script Generation + Video Generation] ← INCOMPLETE
```

---

## 三、Agent 体系 (10个专业 Agent)

### 3.1 Screenwriter (编剧)
- **develop_story()**: 从 idea 生成结构化的故事（三幕结构、角色发展）
- **write_script_based_on_story()**: 将故事拆分为场景剧本，使用结构化输出 (Pydantic)

### 3.2 CharacterExtractor (角色提取器)
- 从剧本中提取角色，区分 static features (外貌、体型) 和 dynamic features (服装、配饰)
- 自动处理无名角色（用职业或外貌特征命名）
- 智能去重：同一实体的不同指代合并

### 3.3 CharacterPortraitsGenerator (角色肖像生成器)
- 为每个角色生成 **前/侧/后** 三个视角的全身肖像
- 前视图: text-to-image
- 侧/后视图: 以前视图为参考的 image-to-image
- 建立 Character Portraits Registry (角色肖像注册表)，确保跨镜头一致性

### 3.4 StoryboardArtist (分镜师)
- **design_storyboard()**: 将剧本设计为镜头级分镜，包含:
  - cam_idx: 机位编号
  - visual_desc: 视觉描述（含角色位置、镜头类型、角度）
  - audio_desc: 音频描述
- **decompose_visual_description()**: 将每个镜头的视觉描述分解为:
  - ff_desc: 首帧描述
  - lf_desc: 尾帧描述
  - motion_desc: 运动描述
  - variation_type: large/medium/small (变化程度)
  - ff_vis_char_idxs / lf_vis_char_idxs: 可见角色索引

### 3.5 CameraImageGenerator (机位图像生成器)
- **construct_camera_tree()**: 构建机位依赖树
  - 分析各机位之间的包含关系（如广角包含中景）
  - 确定父子机位关系和平滑过渡路径
  - 输出 missing_info（子机位缺失的元素）
- **generate_transition_video()**: 生成机位转场视频
- **get_new_camera_image()**: 从转场视频中提取新机位首帧（使用 PySceneDetect 切分）

### 3.6 ReferenceImageSelector (参考图选择器)
**两阶段选择策略** —— 这是项目的核心创新之一：

**阶段1: Text-Only 预筛选** (≥8张参考图时触发)
- 仅基于文本描述过滤，选出最相关的参考图
- 节省多模态模型的 token 消耗

**阶段2: Multimodal (VLM) 精筛**
- 将实际图像 + 文本描述送入 VLM
- VLM 综合考虑: 角色一致性、环境一致性、风格一致性
- 输出: 最多8张最优参考图 + 生成提示词
- 提示词精确指定 "Image N 的哪个元素应该被参考"

### 3.7 NovelCompressor (小说压缩器) [Novel2Movie]
- 使用 RecursiveCharacterTextSplitter 切分长文本 (chunk_size=65536, overlap=8192)
- 并行压缩每个 chunk (保留核心情节、角色互动)
- aggregate() 合并压缩后的 chunks，处理重叠部分

### 3.8 EventExtractor (事件提取器) [Novel2Movie]
- 顺序提取小说中的关键事件（因果链）
- 每个事件包含: 时间框架、角色、起因、过程链、结果
- 自增提取直到 is_last=true

### 3.9 SceneExtractor (场景提取器) [Novel2Movie]
- 基于 RAG 检索的相关文本片段 + 事件描述 → 生成剧本场景
- 场景包含: 环境、角色、脚本对话
- 限制: 每个事件不超过5个场景

### 3.10 GlobalInformationPlanner (全局信息规划器) [Novel2Movie]
- merge_characters_across_scenes_in_event(): 场景级 → 事件级角色合并
- merge_characters_to_existing_characters_in_novel(): 事件级 → 小说级角色合并

---

## 四、数据模型 (Interfaces)

| 模型 | 用途 | 关键字段 |
|------|------|---------|
| `CharacterInScene` | 场景中的角色 | static_features, dynamic_features, is_visible |
| `CharacterInEvent` | 事件中的角色 | active_scenes 映射 |
| `CharacterInNovel` | 小说级角色 | active_events 映射 |
| `ShotBriefDescription` | 分镜简要描述 | cam_idx, visual_desc, audio_desc |
| `ShotDescription` | 分镜详细描述 | ff_desc, lf_desc, motion_desc, variation_type |
| `Camera` | 机位信息 | active_shot_idxs, parent_cam_idx, missing_info |
| `Event` | 事件 | process_chain, is_last |
| `Scene` | 场景 | environment, characters, script |
| `ImageOutput` | 图像输出 (PIL/bytes) | fmt, ext, data |
| `VideoOutput` | 视频输出 (bytes) | fmt, ext, data |

---

## 五、工具层 (Tools)

### 5.1 Provider 抽象 (Protocol-based)
使用 Python `typing.Protocol` 定义接口契约，无需显式继承:

```python
class ImageGenerator(Protocol):
    async def generate_single_image(prompt, reference_image_paths, **kwargs) -> ImageOutput

class VideoGenerator(Protocol):
    async def generate_single_video(prompt, reference_image_paths, **kwargs) -> VideoOutput
```

### 5.2 RenderBackend (工厂模式)
- 从 YAML 配置动态加载生成器类 (class_path → importlib)
- 自动装配 RateLimiter
- 支持: Google NanoBanana、Doubao Seedream (图像)、Google Veo、Doubao Seedance (视频)

### 5.3 支持的 Provider 组合

| 图像生成 | 视频生成 | 提供商 |
|---------|---------|--------|
| NanoBanana (Gemini 2.5 Flash Image) | Veo 3.1 | Google |
| Doubao Seedream | Doubao Seedance | 火山引擎(云雾API) |
| NanoBanana | Veo | 云雾API(代理) |

### 5.4 Provider Presets
- MiniMax 预设: 自动解析 base_url、API key (环境变量)、默认模型
- 温度裁剪: 自动适配不同 provider 的温度范围
- 支持通过环境变量 `MINIMAX_API_KEY` 配置

### 5.5 Rate Limiter (流量控制)
- 支持每分钟/每天请求限制
- 最小请求间隔 (60s / max_requests_per_minute)
- 异步锁保护，自动等待

### 5.6 Reranker (BGE)
- 基于 SiliconFlow API 的 BGE Reranker
- 用于 Novel2Movie 的 RAG 检索精排

---

## 六、核心技术创新点

### 6.1 机位树 (Camera Tree)
模拟多机位拍摄的层级依赖关系:
- 广角机位 → 中景机位 → 特写机位
- 子机位通过父机位的转场视频生成首帧
- 自动检测 missing_info (子机位缺失的视觉元素)
- 保证跨机位的一致性和平滑过渡

### 6.2 两阶段参考图选择
先文本过滤(省钱)再视觉精选(精准):
- Text-only: 用纯文本模型基于描述过滤，减少后续 VLM 的输入量
- Multimodal: 将实际图像送入 VLM，综合考虑角色/环境/风格一致性
- 输出精确定义的提示词: "Image 0 的角色外观应被参考，Image 2 的背景应被参考"

### 6.3 变体类型分类 (Variation Type)
将镜头内变化分为三级:
- **large**: 构图/焦点发生重大变化 (如航拍穿越)
- **medium**: 新角色出现/角色转身
- **small**: 表情变化/姿势微调/小幅运镜

根据类型决定视频生成的策略:
- small 变体: 仅需首帧 → 视频 (更高效)
- medium/large 变体: 需要首帧+尾帧 → 视频 (更精确)

### 6.4 角色肖像注册表 (Character Portraits Registry)
- 每个角色维护 前/侧/后 三个视角的全身像
- 跨场景/跨镜头复用，确保角色外观一致
- 支持从 JSON 文件恢复（断点续传）

### 6.5 断点续传 (Checkpoint/Resume)
几乎每个中间步骤都写入磁盘:
- characters.json
- character_portraits_registry.json
- shot_descriptions (selector_output.json)
- camera_tree.json
- first_frame.png / last_frame.png
- video.mp4

重新运行 pipeline 时自动跳过已完成的步骤，支持从任意断点恢复。

### 6.6 并行处理
- 不同机位的首帧生成 → 并行
- 同机位的后续帧 → 先 priority shots (父镜头依赖)再 normal shots
- 各镜头的视频生成 → 并行
- Novel2Movie 中小说压缩 → 并行 (Semaphore 控制并发数)

---

## 七、优势 (Strengths)

1. **架构设计优良**: 清晰的分层和模块化，Pipeline-Agent-Tool 三层架构
2. **Provider 抽象优雅**: Protocol-based 接口，轻松接入新的图像/视频生成器
3. **Prompt Engineering 专业**: 每个 Agent 的系统提示词都融入了专业的电影制作知识
4. **断点续传机制完善**: 适合长时间运行的任务，不浪费已生成的内容
5. **角色一致性方案系统**: 从特征提取→肖像生成→注册表→参考图选择的完整链路
6. **机位树概念创新**: 用层级结构管理多机位依赖，保证镜头过渡平滑
7. **两阶段参考图选择**: 在成本和质量之间取得平衡
8. **异步设计**: 全面使用 asyncio，高效处理 I/O 密集型 API 调用
9. **流量控制**: 内置 Rate Limiter，避免 API 超额
10. **LangChain 集成**: 利用成熟的 LLM 框架，减少重复造轮子
11. **中文友好**: 提供完整的中文 README，提示词也适配中文输入

---

## 八、劣势与问题 (Weaknesses & Problems)

### 8.1 功能完整性问题
| 问题 | 严重程度 | 详情 |
|------|---------|------|
| Novel2Movie 未完成 | 🔴 高 | 核心 pipeline 标记为 "NOT IMPLEMENTED YET"，缺失剧本生成和视频生成部分 |
| AutoCameo 未实现 | 🔴 高 | README 列为核心特性但代码中不可用 |
| 音频生成缺失 | 🟡 中 | audio_desc 字段已存储但未实际用于音频合成，仅有视觉+配音描述 |
| 无真实音频输出 | 🟡 中 | 视频通过 API 生成，但角色语音、音效、BGM 未处理 |

### 8.2 架构/设计问题
| 问题 | 严重程度 | 详情 |
|------|---------|------|
| 无 UI/UX | 🔴 高 | 纯 Python CLI 脚本，硬编码输入参数，无任何用户界面 |
| 无 API/Server | 🔴 高 | 无法集成到 Web 应用，不能远程调用 |
| 数据结构低效 | 🟡 中 | 代码中有 TODO 注释：角色查找用了线性遍历 |
| 场景数限制 | 🟡 中 | Novel2Movie 硬编码每个事件 ≤5 个场景 |
| 无 Docker 支持 | 🟡 中 | 没有容器化方案，部署复杂 |
| 无法流式输出 | 🟢 低 | 没有 Streaming/Progress API，外部无法感知进度 |

### 8.3 Provider 依赖问题
| 问题 | 严重程度 | 详情 |
|------|---------|------|
| 强依赖商业 API | 🔴 高 | 所有图像/视频生成都依赖 Google/Doubao 等商业 API |
| 不支持开源模型 | 🟡 中 | 无法使用本地 Stable Diffusion/ComfyUI 等 |
| API 成本高 | 🟡 中 | Veo 视频生成 API 调用成本较高 |
| 固定 16:9 比例 | 🟢 低 | 未提供灵活的宽高比配置 |

### 8.4 质量/鲁棒性问题
| 问题 | 严重程度 | 详情 |
|------|---------|------|
| 测试覆盖不足 | 🟡 中 | 仅有 2 个测试文件，且为集成测试 |
| 错误处理有限 | 🟡 中 | 依赖 retry 重试，无降级策略或 fallback |
| 一致性依赖 API 质量 | 🟡 中 | 角色一致性完全依赖图像生成 API 的能力 |
| 无最终视频质量评估 | 🟢 低 | 没有自动化的视频质量评分或一致性检查 |

### 8.5 文档/可用性问题
| 问题 | 严重程度 | 详情 |
|------|---------|------|
| 安装仅限 Linux/Windows | 🟡 中 | macOS 未明确支持 |
| README 示例代码硬编码 | 🟢 低 | main 脚本中的输入写在代码里而非参数传入 |

---

## 九、可复用能力分析

### 9.1 可直接复用的设计/代码

| 能力 | 复用价值 | 说明 |
|------|---------|------|
| Protocol-based Provider 抽象 | ⭐⭐⭐⭐⭐ | 精美的接口设计，可直接借鉴用于我们的图像/视频生成器抽象 |
| Rate Limiter | ⭐⭐⭐⭐⭐ | 通用、完善的异步流量控制实现，可直接复用 |
| RenderBackend 工厂模式 | ⭐⭐⭐⭐ | config → class_path → importlib 的动态加载模式 |
| Provider Presets 系统 | ⭐⭐⭐⭐ | 自动解析 API key、base_url 的预设方案 |
| Retry 工具 | ⭐⭐⭐ | 带日志的 tenacity retry 装饰器 |

### 9.2 可借鉴的概念/方案

| 概念 | 适用场景 | 说明 |
|------|---------|------|
| 机位树 (Camera Tree) | 多镜头视频生成 | 管理镜头间依赖和过渡的核心数据模型 |
| 两阶段参考图选择 | 图像/视频生成的一致性控制 | text-only 预过滤 + VLM 精筛的组合策略 |
| 角色肖像注册表 | 需要角色一致性的多帧/多镜头生成 | 前/侧/后三视图的持久化管理 |
| 变体类型分类 | 视频片段的动态程度评估 | large/medium/small 三级分类驱动不同生成策略 |
| 断点续传模式 | 长时间运行的 AI pipeline | 每步写盘 + 启动时检测的通用模式 |
| 静态/动态特征分离 | 角色建模 | 将不变的外貌特征和可变的着装区分开来 |
| 小说压缩+事件提取 | 长文本→结构化叙事 | RAG + LLM 结合的长文本处理 pipeline |

### 9.3 Prompt Engineering 精华

可以把以下 prompt 模板迁移到我们的系统中：

1. **StoryboardArtist 的分镜设计 prompt**: 融入了专业的镜头语言、机位规划、角色空间位置描述
2. **Visual Description Decomposition prompt**: 将视觉描述精确拆分为首帧/尾帧/运动描述的规则
3. **Reference Image Selection prompt**: 两阶段参考图选择的详细指南（优先级、去重、视角选择）
4. **Character Extraction prompt**: 角色提取和特征设计的最佳实践
5. **Camera Tree Construction prompt**: 机位包含关系推理的完整方法论

---

## 十、对我们项目的启示

### 10.1 ViMax 适合解决的场景
- 短视频自动生成 (Idea2Video)
- 剧本可视化预览 (Script2Video)
- 小说/网文改编短剧 (Novel2Movie - 完成后)

### 10.2 ViMax 不适合的场景
- 实时视频生成
- 需要精确可控的逐帧编辑
- 开源模型本地部署
- 需要 UI 的产品化场景

### 10.3 我们可以如何借鉴

1. **如果我们做视频生成产品**:
   - 可以直接参考其 Pipeline 架构 + Agent 设计
   - 增加 UI 层 (Web frontend)
   - 增加 API Server (FastAPI)
   - 替换 Provider 层以支持更多模型（包括 ComfyUI）
   - 增加音频生成模块（TTS + 音效 + BGM）

2. **如果我们做角色一致性方案**:
   - 直接借鉴 Character Portraits Registry 模式
   - 使用两阶段 Reference Image Selection

3. **如果我们做长文本处理**:
   - 借鉴 NovelCompressor 的分块+压缩+聚合方案
   - 借鉴 EventExtractor 的因果链事件提取

4. **如果我们做多 Agent 编排**:
   - 借鉴其同步/异步混合调度
   - 借鉴断点续传的中间产物管理模式

---

## 十一、总结

ViMax 是一个**架构设计优秀但产品化不完整**的研究型项目。它在多智能体视频生成领域做出了有价值的探索：

**最大亮点**:
- 将专业电影制作知识深度编码到 AI Agent 的提示词中
- 机位树和两阶段参考图选择是真正的创新
- 断点续传机制使长 pipeline 具有实用价值

**最大短板**:
- 没有 UI，没有 API，无法作为产品使用
- Novel2Movie 和 AutoCameo 未完成
- 音频生成仅停留在文本描述层面
- 强依赖商业 API，成本高且有限制

**整体评价**: ⭐⭐⭐⭐ (4/5) 作为研究型开源项目非常出色，作为产品需大量补充工作。

**可复用指数**: ⭐⭐⭐⭐⭐ (5/5) 大量优秀的设计模式和实现细节值得学习借鉴。

---

*本文档基于对 ViMax 源码的完整阅读和分析生成，项目路径: /Users/xjliu/projects/aigc/vstar/ViMax*
