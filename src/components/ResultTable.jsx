import { Search, Copy, Check } from 'lucide-react'
import { useState } from 'react'
import { shotTypeStyle } from '../lib/constants.js'
import { buildSearchUrl } from '../lib/constants.js'
import { copyText } from '../lib/export.js'

function KeywordChip({ word }) {
  return (
    <a
      href={buildSearchUrl(word)}
      target="_blank"
      rel="noreferrer"
      title={`搜索素材：${word}`}
      className="group inline-flex items-center gap-1 rounded-full border border-white/10 bg-slate-900/30 px-2 py-0.5 text-[11px] text-[var(--text-300)] transition hover:border-indigo-500/50 hover:bg-indigo-500/10 hover:text-indigo-300"
    >
      {word}
      <Search size={10} className="opacity-0 transition group-hover:opacity-100" />
    </a>
  )
}

function CopyBtn({ text }) {
  const [done, setDone] = useState(false)
  return (
    <button
      onClick={async () => {
        const ok = await copyText(text)
        if (ok) {
          setDone(true)
          setTimeout(() => setDone(false), 1200)
        }
      }}
      className="grid h-7 w-7 place-items-center rounded-lg text-slate-400 transition hover:bg-white/10 hover:text-slate-200"
      title="复制本行关键词"
    >
      {done ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
    </button>
  )
}

export default function ResultTable({ rows }) {
  return (
    <div className="space-y-3">
      {rows.map((r, i) => {
        const st = shotTypeStyle(r.shotType)
        const allKw = [...(r.keywordsZh || []), ...(r.keywordsEn || [])].join(' ')
        return (
          <div
            key={i}
            className="liquid-card liquid-card-hover animate-fade-in p-4"
            style={{ animationDelay: `${Math.min(i * 40, 400)}ms` }}
          >
            <div className="flex items-start gap-3">
              <div className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-indigo-500/15 text-xs font-bold text-indigo-300">
                {i + 1}
              </div>

              <div className="min-w-0 flex-1">
                {/* 原句 */}
                <p className="text-[15px] leading-relaxed text-[var(--text-100)]">
                  {r.sentence}
                </p>

                {/* 画面建议 */}
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <span
                    className="rounded-full border px-2 py-0.5 text-[11px] font-medium"
                    style={st}
                  >
                    {r.shotType}
                  </span>
                  {r.visual && (
                    <span className="text-sm text-[var(--text-400)]">{r.visual}</span>
                  )}
                </div>

                {/* 关键词 */}
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {(r.keywordsZh || []).map((w, k) => (
                    <KeywordChip key={'zh' + k} word={w} />
                  ))}
                  {(r.keywordsEn || []).map((w, k) => (
                    <KeywordChip key={'en' + k} word={w} />
                  ))}
                </div>
              </div>

              <CopyBtn text={allKw} />
            </div>
          </div>
        )
      })}
    </div>
  )
}
