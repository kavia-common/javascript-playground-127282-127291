import React, { useCallback } from 'react';
import Editor from '@monaco-editor/react';

// PUBLIC_INTERFACE
export default function CodeEditor({ value, onChange, theme = 'light', fontSize = 14 }) {
  /** Monaco-based editor configured for JavaScript with syntax highlighting and error reporting. */

  const handleMount = useCallback((editor, monaco) => {
    // Configure JS diagnostics
    monaco.languages.typescript.javascriptDefaults.setDiagnosticsOptions({
      noSemanticValidation: false,
      noSyntaxValidation: false,
      diagnosticCodesToIgnore: [],
    });

    monaco.languages.typescript.javascriptDefaults.setCompilerOptions({
      allowJs: true,
      target: monaco.languages.typescript.ScriptTarget.ES2020,
      allowNonTsExtensions: true,
    });

    // Apply theme
    monaco.editor.setTheme(theme === 'dark' ? 'vs-dark' : 'vs-light');
  }, [theme]);

  const handleBeforeMount = (monaco) => {
    // Optionally register custom themes here in the future
  };

  return (
    <Editor
      height="100%"
      defaultLanguage="javascript"
      value={value}
      theme={theme === 'dark' ? 'vs-dark' : 'vs-light'}
      onChange={(v) => onChange(v ?? '')}
      beforeMount={handleBeforeMount}
      onMount={handleMount}
      options={{
        fontSize,
        minimap: { enabled: false },
        smoothScrolling: true,
        scrollBeyondLastLine: false,
        automaticLayout: true,
        wordWrap: 'on',
        tabSize: 2,
        cursorBlinking: 'phase',
        renderWhitespace: 'none',
      }}
    />
  );
}
