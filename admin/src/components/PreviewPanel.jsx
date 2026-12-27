import { useEffect, useState, useRef } from "react";
import { Moon, Sun } from "lucide-react";
import PropTypes from "prop-types";

const noAssets = [];

export default function PreviewPanel({ code, assets = noAssets }) {
  const [srcDoc, setSrcDoc] = useState("");
  const [renderKey, setRenderKey] = useState(0);
  const [isDark, setIsDark] = useState(false);
  const iframeRef = useRef(null);

  useEffect(() => {
    if (iframeRef.current && iframeRef.current.contentWindow) {
      iframeRef.current.contentWindow.postMessage({ type: "SET_THEME", isDark }, "*");
    }
  }, [isDark]);

  useEffect(() => {
    const timeout = setTimeout(() => {
      let source = code || "";
      for (const asset of assets) {
        if (!asset.name || !asset.url) continue;
        for (const quote of ["'", '"', "`"]) {
          for (const prefix of ["./", ""]) {
            source = source.replaceAll(quote + prefix + asset.name + quote, () => JSON.stringify(asset.url));
          }
        }
      }
      const escapedCode = JSON.stringify(source).replaceAll("<", "\\u003c");

      const html = `
        <!DOCTYPE html>
        <html class="${isDark ? 'dark' : ''}">
          <head>
            <script type="importmap">
              {
                "imports": {
                  "react": "https://esm.sh/react@18.2.0",
                  "react-dom/client": "https://esm.sh/react-dom@18.2.0/client",
                  "react-dom": "https://esm.sh/react-dom@18.2.0",
                  "react/jsx-runtime": "https://esm.sh/react@18.2.0/jsx-runtime" 
                }
              }
            </script>
            <script src="https://unpkg.com/@babel/standalone@7/babel.min.js"></script>
            <script src="https://cdn.tailwindcss.com"></script>
            <script>if (window.tailwind) tailwind.config = { darkMode: 'class' }</script>
            <style>
              html, body { margin: 0; min-height: 100vh; }
              body { display: flex; justify-content: center; align-items: center; background-color: #ffffff; color: #000000; }
              html.dark body { background-color: #09090b; color: #ffffff; }
              #root { width: 100%; height: 100%; display: flex; justify-content: center; align-items: center; padding: 2rem; box-sizing: border-box; }
            </style>
          </head>
          <body>
            <div id="root">
               <div style="color: #aaa; font-family: sans-serif; font-size: 14px;">Compiling...</div>
            </div>
            
            <script type="module">
              window.addEventListener('message', (event) => {
                if (event.data.type === 'SET_THEME') {
                  event.data.isDark ? document.documentElement.classList.add('dark') : document.documentElement.classList.remove('dark');
                }
              });

              setTimeout(async () => {
                try {
                  const rawCode = ${escapedCode};
                  let cleanCode = rawCode;
                  
                  // 1. REWRITE NPM IMPORTS
                  cleanCode = cleanCode.replace(/import\\s+([\\s\\S]*?)\\s+from\\s+['"]([^.\\/][^'"]+)['"];?/g, function(match, imports, packageName) {
                    // Leave react imports alone so the Import Map handles them!
                    if (packageName === 'react' || packageName === 'react-dom' || packageName === 'react-dom/client') {
                      return match; 
                    }
                    return 'import ' + imports + ' from "https://esm.sh/' + packageName + '?external=react,react-dom";';
                  });

                  if (!/export\\s+default\\s/.test(cleanCode)) {
                    const match = cleanCode.match(/(?:function|const|let|var|class)\\s+([A-Z]\\w*)/);
                    if (!match) throw new Error("Export a React component as default.");
                    cleanCode += "\\nexport default " + match[1] + ";";
                  }
                  const React = await import("react");
                  window.React = React;
                  const { createRoot } = await import("react-dom/client");
                  const compiled = Babel.transform(cleanCode, { presets: [["react", { runtime: "classic" }]] }).code;
                  const url = URL.createObjectURL(new Blob([compiled], { type: "application/javascript" }));
                  try {
                    const module = await import(url);
                    createRoot(document.getElementById("root")).render(React.createElement(module.default));
                  } finally {
                    URL.revokeObjectURL(url);
                  }
                } catch (err) {
                  document.getElementById('root').textContent = "Preview error: " + err.message;
                }
              }, 30);
            </script>
          </body>
        </html>
      `;
      
      setSrcDoc(html);
      setRenderKey(prev => prev + 1);
    }, 600);
    
    return () => clearTimeout(timeout);
  }, [code, assets, isDark]);

  return (
    <div className="w-full h-full relative group bg-black">
      <button
        aria-label="Toggle preview theme"
        onClick={() => setIsDark(!isDark)}
        className="absolute top-4 right-4 z-50 p-2.5 rounded-xl bg-zinc-700 hover:bg-zinc-600 backdrop-blur-md border border-white/10 text-white shadow-lg transition-all"
      >
        {isDark ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
      </button>
      <iframe ref={iframeRef} key={renderKey} className="w-full h-full border-none transition-colors duration-300" srcDoc={srcDoc} title="Component preview" sandbox="allow-scripts" />
    </div>
  );
}

PreviewPanel.propTypes = {
  code: PropTypes.string,
  assets: PropTypes.array,
};