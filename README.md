# B-roll 素材清单生成器

> 膝盖创意工坊 · 面向视频剪辑/解说创作者的实用工具

粘贴口播/解说稿，逐句给出建议空镜、镜头类型与可搜索的中英关键词，点关键词直达素材搜索，一键导出清单。把「写稿 → 找素材」打通成流水线。

## 功能

- 解说稿 → 自动逐句拆分（中英混排）
- 每句输出：镜头类型（空镜/特写/转场/数据图等）+ 画面建议 + 中英关键词
- 关键词可点，直达素材搜索
- 导出 CSV / Markdown 对照清单
- 玻璃拟态 UI，暗/亮主题切换

## 模型接口

兼容任意 **OpenAI 格式**的 `/chat/completions` 接口，可自定义 **API 地址 + 模型 + API Key**：
OpenAI / DeepSeek / Kimi / 智谱 / 通义千问 / OpenRouter / 本地 Ollama / Gemini(OpenAI 兼容端点) 等。

配置只保存在本地浏览器 localStorage，不会上传。

> 注意：纯前端直连第三方接口是否成功取决于对方是否允许跨域(CORS)。若被拦，建议接一层代理。

## 技术栈

React 19 + Vite + Tailwind CSS + lucide-react。纯前端，无后端。

## 开发

```bash
npm install
npm run dev      # 本地开发 http://localhost:5180
npm run build    # 打包为单个自包含 dist/index.html
```

打包产物 `dist/index.html` 为单文件（JS/CSS 全内联），双击即可打开使用。

## 配置素材搜索跳转

编辑 `src/lib/constants.js` 里的 `MATERIAL_SEARCH_BASE`，改成你的素材搜索引擎地址，
关键词会自动拼接 `?q=关键词` 跳转。默认临时跳到 Pexels 视频搜索。
