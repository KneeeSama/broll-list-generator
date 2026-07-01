import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'

// 产物为单个自包含 index.html（JS/CSS 全内联），双击即可打开，
// 也符合导航站「每个工具一个独立 HTML」的形态。
export default defineConfig({
  base: './',
  plugins: [react(), viteSingleFile()],
  server: {
    port: 5180,
    open: true,
  },
})
