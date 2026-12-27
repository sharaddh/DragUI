import { cpSync } from "node:fs"
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
// https://vitejs.dev/config/
export default defineConfig({
  plugins: [ tailwindcss(),react(), {
    name: "local-monaco",
    apply: "build",
    writeBundle({ dir }) {
      cpSync("node_modules/monaco-editor/min/vs", dir + "/assets/monaco/vs", {recursive:true})
    }
  } ],
  server: {
    port: 3001,
    open: true
  }
})
