# VStar Cinematic Design System

> 基于 RunwayML × Linear × Raycast 三合一设计语言
> 为 AI Director Studio 量身定制的暗色电影感设计系统

---

## 一、设计哲学

### 三大参考源

| 参考 | 提取的设计 DNA |
|------|-------------|
| **RunwayML** | 电影感暗色画布，UI 隐形化，让视频内容成为主角。零阴影，极简边框，全出血影像。 |
| **Linear** | 精密黑色工程感，半透明边框(rgba白 0.04-0.10)，负字距排版，亮度阶梯表现层级。 |
| **Raycast** | macOS 原生深度感，多层阴影 + inset 高光，Pill CTA 按钮，键盘快捷键美学。 |

### 核心原则

1. **Canvas First** — `#06080a` 近黑蓝冷底是舞台，内容才是表演者
2. **One Accent** — 唯一品牌色 Indigo `#6366f1`，替代所有彩虹渐变
3. **Whisper Borders** — 边框永远是半透明白色，永远不抢眼
4. **Luminance Stacking** — 用背景亮度抬升表现层级，不用阴影
5. **Content is Color** — 界面的颜色来自视频缩略图和角色定妆照，界面本身无色
6. **Motion as Signal** — 动效用于传达状态变化，不是装饰

---

## 二、Design Token 速查

### 背景层级

```
--color-void:    #06080a   ← 最深画布（页面背景）
--color-base:    #0a0c0f   ← 次级背景
--color-surface: #0f1114   ← 卡片/容器表面
--color-elevated:#16181c   ← 悬浮层
--color-hover:   rgba(255,255,255,0.03)  ← hover 微亮
```

### 文字层级（4级）

```
--text-primary:   #f4f4f5   ← 标题、重要文字（不用纯白 #fff）
--text-secondary: #a1a5ab   ← 正文、描述
--text-tertiary:  #6b6f76   ← 辅助信息、元数据
--text-disabled:  #3f4248   ← 占位符、禁用状态
```

### 强调色（唯一）

```
--accent:        #6366f1   ← 按钮、active 态、链接
--accent-hover:  #818cf8   ← hover 变亮
--accent-glow:   rgba(99,102,241,0.12)  ← 发光效果
--accent-muted:  rgba(99,102,241,0.08)  ← 微妙强调背景
```

### 边框（3级透明度）

```
--border-subtle:  rgba(255,255,255,0.04)  ← 最淡（导航底部、分隔）
--border-default: rgba(255,255,255,0.06)  ← 默认（卡片、输入框）
--border-visible: rgba(255,255,255,0.10)  ← 可见（hover、聚焦）
--border-active:  rgba(99,102,241,0.30)   ← 激活（选中态、accent）
```

### 圆角

```
--radius-sm:   6px    ← 小按钮、标签
--radius-md:   10px   ← 标准按钮
--radius-lg:   14px   ← 卡片
--radius-xl:   20px   ← 大容器
--radius-pill: 9999px ← Pill 按钮、流程指示器
```

### 阴影

```
--shadow-card:     0 0 0 1px rgba(255,255,255,0.04), 0 1px 3px rgba(0,0,0,0.4)
--shadow-elevated: 0 0 0 1px rgba(255,255,255,0.06), 0 4px 16px rgba(0,0,0,0.5)
--shadow-glow:     0 0 60px rgba(99,102,241,0.08)
--shadow-button-inset: inset 0 1px 0 rgba(255,255,255,0.08)
```

### 动效

```
--ease-spring: cubic-bezier(0.22, 1, 0.36, 1)   ← 布局切换
--ease-out:    cubic-bezier(0.16, 1, 0.3, 1)     ← 微交互(150ms)
```

### 字体

```
--font-sans: 'Inter', system-ui, -apple-system, sans-serif
--font-mono: 'SF Mono', 'JetBrains Mono', ui-monospace, monospace
```

---

## 三、排版系统

| 用途 | 大小 | 字重 | 字距 | 行高 |
|------|------|------|------|------|
| Hero 标题 | 52px | 600 | -1.2px | 1.08 |
| 页面标题 | 26-28px | 600 | -0.5~-0.6px | 1.2 |
| 段落正文 | 17px | 400 | -0.1px | 1.6 |
| 卡片标题 | 14px | 600 | normal | 1.4 |
| 卡片正文 | 13px | 400 | normal | 1.5 |
| 导航链接 | 13px | 500 | normal | 1.4 |
| 标签/元数据 | 11-12px | 500 | +0.3px | 1.3 |
| 代码/快捷键 | 11px | 400 | normal | 1.4 |

**原则：**
- 标题永远不用正字距（不撑开字母间距）
- 正文保持 -0.1px 微收字距
- 标签/元数据大写时用 +0.3~0.5px 正字距
- 只用 400/450/500/600 四个字重，不用 700(bold)

---

## 四、组件设计规范

### 导航 (Navigation)

```
结构: Logo(accent色图标 + 文字) | 胶囊Nav Links | 右侧工具
Nav Links: bg-surface + border-default 包裹的 pill group
Active 态: bg-white/[0.06] + shadow-button-inset + accent色图标
Hover 态: 文字从 tertiary → secondary
Logo: 纯 accent 色矩形图标，无渐变，有 glow shadow
CTA 按钮: accent 色底 + accent-glow shadow
```

### Prompt Box

```
外层: bg-surface + border-default + shadow-card + shadow-glow
聚焦: border → border-active + shadow 增强
输入区: 透明背景，17px 字，text-primary
Chip 切换: Idea/Script 两个 pill toggle
  - Active: accent-muted 底 + border-active 边 + accent-hover 字
  - Inactive: 透明底 + border-default + text-tertiary
Footer: border-subtle 分隔 + ⌘↵ 快捷键提示 + CTA 按钮
```

### Shot Card

```
容器: bg-surface + border-default + radius-lg
Hover: border → border-visible + translateY(-2px) + shadow-elevated
选中: border → border-active + shadow-glow
缩略图区: aspect-ratio 16/9, bg-void
  - 左上: shot 编号 overlay(黑底半透 + 白字)
  - 右上: 状态指示灯(8px圆点)
    - pending: text-tertiary
    - generating: accent + status-pulsing 动画
    - completed: success(#22c55e)
主体区: 描述(13px, line-clamp-2) + meta tag(s)
Meta tag: pill 形, bg-white/[0.02] + border-default + 11px text-tertiary
Hover 操作: 右下角 opacity-0 → group-hover:opacity-100
```

### Director Panel

```
容器: bg-[rgba(10,12,15,0.88)] + backdrop-blur-2xl + border-default + shadow-elevated
布局: 水平 flex, 每个控件间用 1px border-divider 分隔
控件: 13px medium, text-secondary → hover:text-primary + bg-white/[0.03]
Active 控件: text-primary + bg-white/[0.05] + accent色图标
值展示: 11px text-tertiary
```

### Flow Indicator

```
Step pill: radius-pill, 12px medium
  - Active: accent-muted 底 + border-active + accent-hover 字, step-num accent色底白字
  - Completed: ✓ 标记, step-num success色底
  - Default: bg-surface + border-default + text-tertiary
箭头分隔: 14px text-tertiary
```

### Character Card

```
肖像区: 3列 (front/side/back), aspect-[3/4], bg-base + border-default
  - 有空 URL 时显示图片
  - 无数据时显示 User 图标占位
信息区: 名字(14px semibold) + 编号(11px) + 描述(12px, line-clamp-2)
Face Lock: 右上角 toggle, locked=success色, unlocked=tertiary色
```

### Timeline Editor

```
预览区: aspect-video, bg-void, 居中显示
走带控制: 居中排列(后退/播放/前进) + 时间码(mono font)
轨道区: 5轨道(Video/Music/Voice/Subtitle/SFX)
  - 每轨: 24px宽标签 + 轨道内容
  - 时间尺: 10px字, 每5s一个刻度
  - 视频 clip: accent色半透底 + border-active
  - 空轨: "Empty track" 提示
```

---

## 五、动画规范

| 动画 | 用途 | 参数 |
|------|------|------|
| Nav active pill | 导航切换 | spring, bounce 0.15, duration 0.4s |
| Page enter (header) | 页面加载 | opacity + y, ease-spring, 0.5-0.7s |
| Page enter (content) | 内容加载 | opacity + y, stagger 0.04-0.05s |
| Card hover lift | 卡片悬停 | translateY(-2px), ease-out, 0.2s |
| Status pulse | 生成中指示 | opacity 1→0.3→1, 1.5s infinite |
| Focus glow | 输入框聚焦 | border + shadow 过渡, 0.2s |
| Button hover | 按钮悬停 | bg 变色 + translateY(-1px), 0.15s |

---

## 六、从旧设计迁移对照

| 旧值 | 新值 | 说明 |
|------|------|------|
| `oklch(0.14 ...)` 背景 | `#06080a` | 暗色更纯粹，带蓝冷底 |
| 蓝→紫→粉渐变色标题 | accent 单色 + 关键词微渐变 | 告别彩虹 |
| `border-white/10` 到处用 | 4级 border token | 层级清晰 |
| 3个 blob 模糊光球 | 单一大面积径向光晕 | 电影感，不廉价 |
| Logo/按钮都用蓝紫渐变 | 纯 accent 色 | 品牌辨识度 |
| Modal 弹出 Style/Camera | 内联 Director Panel | 减少打断感 |
| 无流程指示 | 1→2→3 Flow Indicator | 用户永远知道在哪步 |
