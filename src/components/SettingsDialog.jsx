import { useState, useEffect } from 'react'
import { X, Server, ExternalLink, Cpu, KeyRound, Link2 } from 'lucide-react'
import { PROVIDER_PRESETS } from '../lib/llm.js'

export default function SettingsDialog({ open, onClose, value, onSave }) {
  const [baseUrl, setBaseUrl] = useState('')
  const [model, setModel] = useState('')
  const [apiKey, setApiKey] = useState('')

  useEffect(() => {
    if (open) {
      setBaseUrl(value?.baseUrl || '')
      setModel(value?.model || '')
      setApiKey(value?.apiKey || '')
    }
  }, [open, value])

  if (!open) return null

  function applyPreset(id) {
    const p = PROVIDER_PRESETS.find((x) => x.id === id)
    if (!p || p.id === 'custom') return
    setBaseUrl(p.baseUrl)
    setModel(p.model)
  }

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="popover w-full max-w-lg animate-modal-in p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-lg font-bold text-[var(--text-100)]">
            <Server size={18} className="text-indigo-400" />
            模型接口设置
          </h2>
          <button
            onClick={onClose}
            className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 hover:bg-white/10"
            aria-label="关闭"
          >
            <X size={18} />
          </button>
        </div>

        <p className="mb-4 text-sm text-[var(--text-400)]">
          兼容任意 OpenAI 格式接口（OpenAI / DeepSeek / Kimi / 智谱 / 通义 / OpenRouter /
          本地 Ollama / Gemini 兼容端点）。配置只保存在本地浏览器，不会上传。
        </p>

        {/* 服务预设 */}
        <label className="mb-1.5 block text-xs font-medium text-[var(--text-300)]">
          快速预设（可选，选后自动填地址与默认模型）
        </label>
        <select
          onChange={(e) => applyPreset(e.target.value)}
          defaultValue=""
          className="field mb-4 w-full px-3 py-2 text-sm"
        >
          <option value="" disabled>
            选择服务商…
          </option>
          {PROVIDER_PRESETS.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
              {p.baseUrl ? ` — ${p.baseUrl}` : ''}
            </option>
          ))}
        </select>

        {/* API 地址 */}
        <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-[var(--text-300)]">
          <Link2 size={13} className="text-indigo-400" /> API 地址（Base URL）
        </label>
        <input
          value={baseUrl}
          onChange={(e) => setBaseUrl(e.target.value)}
          placeholder="https://api.openai.com/v1"
          className="field mb-1 w-full px-3 py-2 text-sm"
        />
        <p className="mb-4 text-[11px] text-[var(--text-500)]">
          填到 <code className="text-indigo-400">/v1</code> 级别即可，会自动拼接{' '}
          <code className="text-indigo-400">/chat/completions</code>。
        </p>

        {/* 模型 */}
        <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-[var(--text-300)]">
          <Cpu size={13} className="text-indigo-400" /> 模型名称
        </label>
        <input
          value={model}
          onChange={(e) => setModel(e.target.value)}
          placeholder="gpt-4o-mini / deepseek-chat / gemini-2.5-flash …"
          className="field mb-4 w-full px-3 py-2 text-sm"
        />

        {/* API Key */}
        <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-[var(--text-300)]">
          <KeyRound size={13} className="text-indigo-400" /> API Key
        </label>
        <input
          type="password"
          value={apiKey}
          onChange={(e) => setApiKey(e.target.value)}
          placeholder="sk-...（本地 Ollama 可留空）"
          className="field w-full px-3 py-2 text-sm"
        />

        <a
          href="https://platform.openai.com/docs/api-reference/chat"
          target="_blank"
          rel="noreferrer"
          className="mt-3 inline-flex items-center gap-1 text-xs text-indigo-400 hover:underline"
        >
          什么是 OpenAI 兼容接口 <ExternalLink size={12} />
        </a>

        <div className="mt-6 flex justify-end gap-2">
          <button
            onClick={onClose}
            className="rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-sm text-slate-300 hover:bg-white/10"
          >
            取消
          </button>
          <button
            onClick={() => {
              onSave({
                baseUrl: baseUrl.trim(),
                model: model.trim(),
                apiKey: apiKey.trim(),
              })
              onClose()
            }}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-bold text-white shadow-lg shadow-indigo-500/30 hover:bg-indigo-500"
          >
            保存
          </button>
        </div>
      </div>
    </div>
  )
}
