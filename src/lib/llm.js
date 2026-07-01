// 通用 LLM 客户端：兼容所有 OpenAI 格式的 /chat/completions 接口。
// 只需配置 baseUrl + model + apiKey，即可对接 OpenAI / DeepSeek / Kimi / 智谱 /
// OpenRouter / 本地 Ollama / Gemini(OpenAI 兼容端点) 等。

// 常见服务预设（baseUrl 到 /v1 级别；model 仅为默认建议，可改）
export const PROVIDER_PRESETS = [
  { id: 'openai', name: 'OpenAI', baseUrl: 'https://api.openai.com/v1', model: 'gpt-4o-mini' },
  { id: 'deepseek', name: 'DeepSeek', baseUrl: 'https://api.deepseek.com/v1', model: 'deepseek-chat' },
  { id: 'moonshot', name: 'Kimi (Moonshot)', baseUrl: 'https://api.moonshot.cn/v1', model: 'moonshot-v1-8k' },
  { id: 'zhipu', name: '智谱 GLM', baseUrl: 'https://open.bigmodel.cn/api/paas/v4', model: 'glm-4-flash' },
  { id: 'dashscope', name: '通义千问 (DashScope)', baseUrl: 'https://dashscope.aliyuncs.com/compatible-mode/v1', model: 'qwen-plus' },
  { id: 'openrouter', name: 'OpenRouter', baseUrl: 'https://openrouter.ai/api/v1', model: 'google/gemini-2.0-flash-001' },
  { id: 'gemini', name: 'Gemini (OpenAI 兼容)', baseUrl: 'https://generativelanguage.googleapis.com/v1beta/openai', model: 'gemini-2.5-flash' },
  { id: 'ollama', name: '本地 Ollama', baseUrl: 'http://localhost:11434/v1', model: 'qwen2.5' },
  { id: 'custom', name: '自定义…', baseUrl: '', model: '' },
]

const SYSTEM_PROMPT =
  '你是一名资深视频剪辑与 B-roll 策划，擅长为口播/解说视频匹配空镜与素材。只输出 JSON，不要任何解释或 Markdown 代码块。'

function buildUserPrompt(sentences) {
  const numbered = sentences.map((s, i) => `${i}. ${s}`).join('\n')
  return `下面是一段口播/解说稿，已按句编号（index 从 0 开始）。
请为【每一句】给出配画面的建议，返回严格的 JSON 对象。

JSON 结构（必须完全遵守）：
{
  "items": [
    {
      "index": 0,
      "shotType": "空镜",          // 只能取其一：空镜/特写/中景/远景/转场/数据图/人物/资料画面
      "visual": "一句话画面内容建议（中文，具体可拍/可搜）",
      "keywordsZh": ["中文关键词", "名词短语", "2到4个"],
      "keywordsEn": ["english keyword", "noun phrase", "2 to 4"]
    }
  ]
}

要求：
- items 的数量、顺序必须与输入句子严格一一对应。
- keywordsZh / keywordsEn 是可直接丢进素材网站搜索的名词短语（不要整句），中英语义对应，各 2-4 个。
- 关键词以“能搜到现成素材”为准，避免太抽象的概念词。
- 只输出上述 JSON，不要额外文字。

解说稿：
${numbered}`
}

function stripToJson(text) {
  if (!text) return ''
  let t = text.trim()
  // 去掉 ```json ... ``` 或 ``` ... ``` 包裹
  t = t.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '')
  // 截取首个 { 到最后一个 }
  const start = t.indexOf('{')
  const end = t.lastIndexOf('}')
  if (start !== -1 && end !== -1 && end > start) t = t.slice(start, end + 1)
  return t
}

function normalizeBaseUrl(baseUrl) {
  return baseUrl.trim().replace(/\/+$/, '')
}

/**
 * 调用 OpenAI 兼容接口生成逐句 B-roll 建议。
 * @param {string[]} sentences
 * @param {{baseUrl:string, model:string, apiKey:string}} config
 */
export async function generateBrollSuggestions(sentences, config) {
  const { baseUrl, model, apiKey } = config || {}
  if (!baseUrl) throw new Error('NO_CONFIG')
  if (!model) throw new Error('请填写模型名称')

  const url = `${normalizeBaseUrl(baseUrl)}/chat/completions`
  const headers = { 'Content-Type': 'application/json' }
  if (apiKey) headers['Authorization'] = `Bearer ${apiKey}`

  let res
  try {
    res = await fetch(url, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        model,
        temperature: 0.7,
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: buildUserPrompt(sentences) },
        ],
        response_format: { type: 'json_object' },
      }),
    })
  } catch (e) {
    throw new Error(
      '请求失败：网络或跨域(CORS)错误。若用浏览器直连，请确认该服务允许跨域，或改用支持 CORS 的服务/本地代理。'
    )
  }

  if (!res.ok) {
    let detail = ''
    try {
      const err = await res.json()
      detail = err?.error?.message || JSON.stringify(err)
    } catch {
      detail = await res.text().catch(() => '')
    }
    throw new Error(`接口返回 ${res.status}：${detail || '请求失败'}`)
  }

  const data = await res.json()
  const content =
    data?.choices?.[0]?.message?.content ??
    data?.choices?.[0]?.text ??
    ''

  let parsed
  try {
    parsed = JSON.parse(stripToJson(content))
  } catch {
    throw new Error('模型返回的不是有效 JSON，请重试或更换模型')
  }

  const items = Array.isArray(parsed?.items) ? parsed.items : []
  return sentences.map((sentence, i) => {
    const hit = items.find((it) => Number(it.index) === i) || items[i] || {}
    return {
      index: i,
      sentence,
      shotType: hit.shotType || '空镜',
      visual: hit.visual || '',
      keywordsZh: Array.isArray(hit.keywordsZh) ? hit.keywordsZh : [],
      keywordsEn: Array.isArray(hit.keywordsEn) ? hit.keywordsEn : [],
    }
  })
}

/** 无配置时的本地示例数据，用于先跑通 UI / 演示。 */
export function mockSuggestions(sentences) {
  const pool = [
    { shotType: '空镜', visual: '城市清晨车流延时，暖色天光', keywordsZh: ['城市', '清晨', '车流延时'], keywordsEn: ['city morning', 'traffic timelapse', 'sunrise'] },
    { shotType: '特写', visual: '手指在键盘上快速敲击的近景', keywordsZh: ['键盘特写', '打字', '工作'], keywordsEn: ['keyboard closeup', 'typing', 'working'] },
    { shotType: '数据图', visual: '上升折线图动画，绿色增长趋势', keywordsZh: ['增长图表', '数据动画', '趋势'], keywordsEn: ['growth chart', 'data animation', 'uptrend'] },
    { shotType: '人物', visual: '年轻人对着镜头微笑交谈', keywordsZh: ['人物访谈', '微笑', '交流'], keywordsEn: ['person talking', 'smile', 'interview'] },
    { shotType: '转场', visual: '光影划过的抽象转场', keywordsZh: ['光效转场', '抽象', '过渡'], keywordsEn: ['light transition', 'abstract', 'overlay'] },
  ]
  return sentences.map((sentence, i) => ({ index: i, sentence, ...pool[i % pool.length] }))
}
