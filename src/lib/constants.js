// 镜头类型预设（沿用文档：空镜 / 特写 / 转场 / 数据图 等），带分类强调色
export const SHOT_TYPES = {
  空镜: { label: '空镜', color: '#818cf8' }, // indigo-400
  特写: { label: '特写', color: '#34d399' }, // emerald-400
  中景: { label: '中景', color: '#38bdf8' }, // sky-400
  远景: { label: '远景', color: '#a3e635' }, // lime-400
  转场: { label: '转场', color: '#c084fc' }, // purple-400
  数据图: { label: '数据图', color: '#fb923c' }, // orange-400
  人物: { label: '人物', color: '#f472b6' }, // pink-400
  资料画面: { label: '资料画面', color: '#fbbf24' }, // amber-400
}

export function shotTypeStyle(type) {
  const t = SHOT_TYPES[type]
  const color = t ? t.color : '#94a3b8'
  return {
    color,
    borderColor: color + '55',
    backgroundColor: color + '1a',
  }
}

// 你的“灵感素材搜索引擎”地址。留空则默认拼到通用搜索占位，接入时改这里即可。
export const MATERIAL_SEARCH_BASE = ''

export function buildSearchUrl(keyword) {
  const q = encodeURIComponent(keyword)
  if (MATERIAL_SEARCH_BASE) {
    return `${MATERIAL_SEARCH_BASE}${MATERIAL_SEARCH_BASE.includes('?') ? '&' : '?'}q=${q}`
  }
  // 未接入前的占位：跳到 Pexels 视频搜索，方便先用起来
  return `https://www.pexels.com/zh-cn/search/videos/${q}/`
}
