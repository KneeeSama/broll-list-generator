// 把解说稿拆成句子。中英混排：以中文句末标点、英文句号/问号/感叹号、换行为界。
// 保留标点，过滤空白与过短的碎片（可选合并）。

const SENTENCE_END = /([。！？!?…]+|\.(?=\s|$)|\n+)/

export function splitIntoSentences(rawText) {
  if (!rawText) return []
  const text = rawText.replace(/\r\n/g, '\n').trim()
  if (!text) return []

  // 先按换行分段，再在段内按句末标点切分，尽量贴合口播节奏
  const chunks = []
  for (const line of text.split(/\n+/)) {
    const trimmed = line.trim()
    if (!trimmed) continue

    let buffer = ''
    const tokens = trimmed.split(SENTENCE_END)
    for (const token of tokens) {
      if (token === undefined || token === '') continue
      if (SENTENCE_END.test(token)) {
        buffer += token
        const s = buffer.trim()
        if (s) chunks.push(s)
        buffer = ''
      } else {
        buffer += token
      }
    }
    const rest = buffer.trim()
    if (rest) chunks.push(rest)
  }

  // 合并过短的碎片（如单独的“对。”）到相邻句，避免逐字拆碎
  const merged = []
  for (const s of chunks) {
    if (merged.length && stripLen(s) <= 4) {
      merged[merged.length - 1] += s
    } else {
      merged.push(s)
    }
  }
  return merged
}

function stripLen(s) {
  return s.replace(/[。！？!?….\s，,、]/g, '').length
}
