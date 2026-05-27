# VStar 产品功能映射

> ViMax Pipeline × vstar 前端 — 功能如何体现在产品中

---

## 一、用户旅程全链路

```
┌──────────┐     ┌──────────────┐     ┌─────────────┐     ┌──────────┐
│  Create  │ ──→ │  Storyboard  │ ──→ │   Editor     │ ──→ │  Export  │
│          │     │              │     │              │     │          │
│ 输入创意  │     │ AI自动分镜    │     │ 时间轴编辑    │     │ 导出成片  │
│ 调参数    │     │ 审查+修改     │     │ 音乐+字幕    │     │ 分享发布  │
└──────────┘     └──────────────┘     └─────────────┘     └──────────┘
      │                  │                    │
      ▼                  ▼                    ▼
  ViMax            ViMax                Kinkora
  Screenwriter     StoryboardArtist     FFmpeg
  CharacterExtract ShotGenerator        Timeline Export
```

---

## 二、页面功能对照

### Create 页面 (`/`)

| 功能 | ViMax 阶段 | 用户操作 |
|------|-----------|---------|
| 输入创意/剧本 | 输入 | 在 Prompt Box 中描述想法，或粘贴剧本 |
| Idea/Script 模式切换 | 路由 | 切换 chip 决定走 Idea2Video 还是 Script2Video |
| Genre 选择 | 电影参数 | Director Panel 中选择类型(Action/Drama/Anime...) |
| 画幅比选择 | 输出参数 | 16:9 / 9:16 / 1:1 / 21:9 |
| 时长选择 | 输出参数 | 5s / 10s / 30s / 1min / 2min |
| Style 配置 | 电影参数 | Color Palette + Lighting + Camera Moveset |
| Camera 配置 | 电影参数 | Camera Body + Lens + Focal Length + Aperture |
| 示例 Prompt | 引导 | 点击预设创意快速填充 |
| ⌘↵ 快捷键 | 效率 | 键盘快捷提交 |
| Flow Indicator(1→2→3) | 导航 | 显示用户处于流程的哪个阶段 |

### Storyboard 页面 (`/project/:id/storyboard`)

| 功能 | ViMax 阶段 | 用户操作 |
|------|-----------|---------|
| ViMax Pipeline 状态 | 全阶段 | 顶部 banner 展示当前阶段和进度 |
| Shot Card 列表 | Storyboard Design | 查看 AI 生成的分镜卡片 |
| 缩略图预览 | Shot Generation | 16:9 预览区，生成后显示视频/图片 |
| 状态指示灯 | Shot Generation | pending ⚪ / generating 🔵脉冲 / completed 🟢 |
| 镜头描述 | Storyboard Design | 每张卡展示 AI 写的视觉描述 |
| Camera/Lighting tag | 电影参数 | 镜头级电影参数展示 |
| Edit Shot | 编辑 | Detail Panel 中修改描述、时长 |
| Generate Single Shot | Shot Generation | Hover 显示 Video/Image 生成按钮 |
| Generate All | Shot Generation | 一键触发所有 pending shot |
| Delete/Reorder | 编辑 | 删除不满意的 shot，拖拽排序 |
| Prompt Preview | Prompt Compiler | 预览编译后的完整生成 prompt |
| Flow Indicator(1→2→3) | 导航 | 显示当前在 Storyboard 阶段 |

### Characters 页面 (`/project/:id/characters`)

| 功能 | ViMax 阶段 | 用户操作 |
|------|-----------|---------|
| 角色卡片列表 | Character Extraction | 查看 AI 自动提取的角色 |
| 三视角定妆照 | Character Portraits | Front/Side/Back 三张图展示 |
| Face Lock | 一致性控制 | 锁定角色外观，确保多镜头一致 |
| Create Character | 手动创建 | 手动添加 AI 未识别到的角色 |
| Edit/Delete | 管理 | 修改角色描述，删除不需要的角色 |

### Editor 页面 (`/project/:id/editor`)

| 功能 | ViMax 阶段 | 用户操作 |
|------|-----------|---------|
| 视频预览 | Concatenation | 查看拼接后的完整视频 |
| 5 轨道时间轴 | Editing | Video/Music/Voice/Subtitle/SFX |
| 走带控制 | Editing | 播放/暂停/快进/快退 + 时间码 |
| AI 音乐生成 | Audio | 自动生成背景配乐 |
| AI 字幕生成 | Audio | 从 shot 描述自动生成字幕 |
| Export 导出 | Export | FFmpeg 合并导出最终 MP4 |

---

## 三、ViMax Agent → 产品 UI 映射

| ViMax Agent | 产品里用户看到的 UI |
|------------|-------------------|
| Screenwriter | Storyboard 页面的 shot 描述文字 |
| CharacterExtractor | Characters 页面的角色卡片 |
| CharacterPortraitsGenerator | Characters 页面的三视角定妆照 |
| StoryboardArtist | Storyboard 页面的 Shot Card(含 Camera/Lighting tag) |
| Visual Decomposer | Shot Detail Panel 中的首帧/末帧/运动描述 |
| Camera Tree Builder | 后台透明执行，用户感知为"镜头切换自然" |
| ReferenceImageSelector | 后台透明执行，用户感知为"角色在多镜头里长得一样" |
| Prompt Compiler | "Preview Compiled Prompt" 按钮 |
| Shot Generator | Shot Card 的状态指示灯 |

---

## 四、用户感知的关键差异点

### 普通 AI 视频工具
```
用户输入 → 等 30 秒 → 拿到一个 5 秒的视频
如果要多镜头：手动生成多次，每次角色都不一样
```

### VStar + ViMax
```
用户输入 → 看到 Storyboard 页面出现 8 个精心设计的镜头卡片
→ 每个卡片有专业描述、运镜、灯光
→ Characters 页面自动出现 3 个角色 + 三视角定妆照
→ 一键 Generate All
→ 等几分钟 → 8 个视频片段全部生成
→ 角色在 8 个镜头里保持一致外观 ✨
→ Editor 页面自动拼接 + AI 配乐 + 字幕
→ 导出完整短片
```

### 宣传话术

> "不是生成一段视频。是导演一部电影。"
>
> "One idea. AI handles the script, characters, cinematography, and multi-shot production."
>
> "Your characters stay consistent across every shot. No more face-changing between scenes."
