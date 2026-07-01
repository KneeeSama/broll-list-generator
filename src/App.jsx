import { useMemo, useState } from 'react'
import {
  Film,
  Settings,
  Sparkles,
  Loader2,
  FileDown,
  FileText,
  Wand2,
  ListVideo,
  Info,
} from 'lucide-react'
import ThemeToggle from './components/ThemeToggle.jsx'
import SettingsDialog from './components/SettingsDialog.jsx'
import ResultTable from './components/ResultTable.jsx'
import { splitIntoSentences } from './lib/split.js'
import { generateBrollSuggestions, mockSuggestions } from './lib/llm.js'
import { toCSV, toMarkdown, download } from './lib/export.js'

const DEFAULT_CONFIG = { baseUrl: '', model: '', apiKey: '' }

function loadConfig() {
  try {
    const raw = localStorage.getItem('broll-llm-config')
    if (raw) return { ...DEFAULT_CONFIG, ...JSON.parse(raw) }
  } catch {
    /* ignore */
  }
  return DEFAULT_CONFIG
}

const SAMPLE = `很多人以为自律是靠意志力硬撑，其实不是。
真正能长期坚持的人，靠的是把好习惯变得毫不费力。
比如把跑鞋放在床边，第二天起床就会自然想去跑步。
环境替你做了决定，你几乎不需要动用意志力。
所以想改变行为，先改变你所处的环境。`

export default function App() {
  const [text, setText] = useState('')
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [showKey, setShowKey] = useState(false)
  const [config, setConfig] = useState(loadConfig)

  const sentenceCount = useMemo(
    () => splitIntoSentences(text).length,
    [text]
  )

  const configured = !!(config.baseUrl && config.model)

  function saveConfig(c) {
    setConfig(c)
    localStorage.setItem('broll-llm-config', JSON.stringify(c))
  }

  async function handleGenerate(useMock = false) {
    const sentences = splitIntoSentences(text)
    if (sentences.length === 0) {
      setError('先粘贴一段解说稿吧')
      return
    }
    setError('')
    setLoading(true)
    setRows([])
    try {
      const result = useMock
        ? mockSuggestions(sentences)
        : await generateBrollSuggestions(sentences, config)
      setRows(result)
    } catch (e) {
      if (e.message === 'NO_CONFIG') {
        setError(
          '还没配置模型接口。点右上角设置填入 API 地址 + 模型 + Key，或先点「示例数据」预览效果。'
        )
      } else {
        setError(e.message || '生成失败，请重试')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="page-bg min-h-screen">
      <div className="blob left-[-4rem] top-24 bg-indigo-500" />
      <div className="blob right-[-4rem] top-96 bg-purple-500" />

      {/* 导航 */}
      <header className="liquid-nav fixed inset-x-0 top-0 z-40 h-16">
        <div className="mx-auto flex h-full max-w-7xl items-center justify-between px-4 md:px-6">
          <div className="flex items-center gap-2.5">
            <div className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-indigo-500 to-purple-500 shadow-lg shadow-indigo-500/30">
              <Film size={20} className="text-white" />
            </div>
            <div className="leading-tight">
              <div className="text-sm font-bold text-[var(--text-100)]">
                B-roll 素材清单生成器
              </div>
              <div className="text-[11px] text-[var(--text-400)]">膝盖创意工坊</div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowKey(true)}
              className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 text-slate-300 transition hover:bg-white/10"
              title="设置 API 地址 / 模型 / Key"
            >
              <Settings size={18} />
              <span className="hidden text-xs sm:inline">
                {configured ? config.model : '未配置'}
              </span>
              <span
                className={`h-2 w-2 rounded-full ${
                  configured ? 'bg-emerald-400' : 'bg-slate-500'
                }`}
              />
            </button>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 pb-24 pt-28 md:px-6">
        {/* 标题区 */}
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-extrabold md:text-4xl">
            <span className="gradient-text">解说稿 → 逐句配画面</span>
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm text-[var(--text-400)]">
            粘贴口播/解说稿，逐句给出建议空镜、镜头类型与可搜索的中英关键词，点关键词直达素材搜索，一键导出清单。
          </p>
        </div>

        {/* 输入卡片 */}
        <div className="liquid-card p-4 md:p-5">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="在此粘贴解说稿，每句会自动拆分…"
            rows={8}
            className="field w-full resize-y px-4 py-3 text-[15px] leading-relaxed"
          />

          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 text-xs text-[var(--text-400)]">
              <span>
                已识别 <span className="font-bold text-indigo-400">{sentenceCount}</span> 句
              </span>
              <button
                onClick={() => setText(SAMPLE)}
                className="inline-flex items-center gap-1 text-[var(--text-400)] transition hover:text-indigo-400"
              >
                <FileText size={13} /> 填入示例稿
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => handleGenerate(true)}
                disabled={loading}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-slate-300 transition hover:bg-white/10 disabled:opacity-50"
                title="无需 API Key，用本地示例数据预览界面"
              >
                <Wand2 size={15} /> 示例数据
              </button>
              <button
                onClick={() => handleGenerate(false)}
                disabled={loading}
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-bold text-white shadow-lg shadow-indigo-500/30 transition hover:bg-indigo-500 disabled:opacity-60"
              >
                {loading ? (
                  <Loader2 size={15} className="animate-spin" />
                ) : (
                  <Sparkles size={15} />
                )}
                {loading ? '生成中…' : '生成清单'}
              </button>
            </div>
          </div>

          {error && (
            <div className="mt-3 flex items-start gap-2 rounded-lg border border-rose-400/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
              <Info size={14} className="mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}
        </div>

        {/* 结果区 */}
        {rows.length > 0 && (
          <section className="mt-8">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-lg font-bold text-[var(--text-100)]">
                <ListVideo size={18} className="text-indigo-400" />
                B-roll 清单
                <span className="text-sm font-normal text-[var(--text-400)]">
                  （{rows.length} 条）
                </span>
              </h2>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => download('broll-清单.csv', toCSV(rows), 'text/csv;charset=utf-8')}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs text-slate-300 transition hover:bg-white/10"
                >
                  <FileDown size={14} /> CSV
                </button>
                <button
                  onClick={() => download('broll-清单.md', toMarkdown(rows), 'text/markdown;charset=utf-8')}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs text-slate-300 transition hover:bg-white/10"
                >
                  <FileDown size={14} /> Markdown
                </button>
              </div>
            </div>

            <ResultTable rows={rows} />
          </section>
        )}

        {/* 空状态提示 */}
        {rows.length === 0 && !loading && (
          <div className="mt-10 text-center text-sm text-[var(--text-500)]">
            结果会逐句列出，点任意关键词直达素材搜索。
          </div>
        )}
      </main>

      <SettingsDialog
        open={showKey}
        onClose={() => setShowKey(false)}
        value={config}
        onSave={saveConfig}
      />
    </div>
  )
}
