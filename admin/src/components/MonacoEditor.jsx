import { useState } from "react";
import Editor, { loader } from "@monaco-editor/react";
import PropTypes from "prop-types";

if (import.meta.env.PROD) {
  loader.config({ paths: { vs: "/assets/monaco/vs" } });
}

export default function MonacoEditor({ code, setCode }) {
  const [plain, setPlain] = useState(false);
  if (plain) return (
    <textarea aria-label="Component code" value={code} spellCheck={false}
      className="h-full w-full resize-none bg-zinc-950 p-4 font-mono text-sm text-zinc-100"
      onChange={e => setCode(e.target.value)}/>
  );
  return (
    <Editor
      loading={<button className="action" onClick={() => setPlain(true)}>Use plain text editor</button>}
      height="100%"
      defaultLanguage="javascript"
      theme="vs-dark" // Standard dark theme, fits perfectly into our layout
      value={code}
      onChange={(value) => setCode(value)}
      options={{
        fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
        fontSize: 14,
        minimap: { enabled: false }, // Turned off for a cleaner UI in limited space
        automaticLayout: true,
        wordWrap: "on",
        padding: { top: 16 },
        scrollBeyondLastLine: false,
      }}
    />
  );
}

MonacoEditor.propTypes = {
  code: PropTypes.string,
  setCode: PropTypes.func.isRequired,
};