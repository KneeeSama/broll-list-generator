// 导出逐句 B-roll 清单为 CSV / Markdown

function csvCell(v) {
  const s = String(v ?? '')
  if (/[",\n]/.test(s)) return '"' + s.replace(/"/g, '""') + '"'
  return s
}

export function toCSV(rows) {
  const header = ['序号', '原句', '镜头类型', '画面建议', '中文关键词', '英文关键词']
  const lines = [header.map(csvCell).join(',')]
  rows.forEach((r, i) => {
    lines.push(
      [
        i + 1,
        r.sentence,
        r.shotType,
        r.visual,
        (r.keywordsZh || []).join(' / '),
        (r.keywordsEn || []).join(' / '),
      ]
        .map(csvCell)
        .join(',')
    )
  })
  // 加 BOM 让 Excel 正确识别 UTF-8
  return '\ufeff' + lines.join('\n')
}

export function toMarkdown(rows) {
  const lines = [
    '| # | 原句 | 镜头 | 画面建议 | 中文关键词 | 英文关键词 |',
    '|---|------|------|----------|------------|------------|',
  ]
  rows.forEach((r, i) => {
    lines.push(
      `| ${i + 1} | ${md(r.sentence)} | ${r.shotType} | ${md(r.visual)} | ${md(
        (r.keywordsZh || []).join(', ')
      )} | ${md((r.keywordsEn || []).join(', '))} |`
    )
  })
  return lines.join('\n')
}

function md(s) {
  return String(s ?? '').replace(/\|/g, '\\|').replace(/\n/g, ' ')
}

export function download(filename, content, mime = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type: mime })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}
