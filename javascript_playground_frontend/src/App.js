import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import './App.css';
import './index.css';
import SplitPane from './components/SplitPane';
import CodeEditor from './components/Editor';
import Console from './components/Console';
import { buildSandboxHTML } from './utils/sandbox';
import Header from './components/Header';

// Default starter code
const DEFAULT_CODE = `// JavaScript Playground
// Write JS below and click Run (or enable Auto-run)
// The result and console logs will appear on the right.

function greet(name) {
  return 'Hello, ' + name + '!';
}

console.log(greet('World'));
`;

// PUBLIC_INTERFACE
export default function App() {
  /** Root application for the JavaScript Playground. Renders the header, split-pane (editor and console), and handles code execution and settings. */

  const [code, setCode] = useState(DEFAULT_CODE);
  const [theme, setTheme] = useState('light');
  const [fontSize, setFontSize] = useState(14);
  const [autoRun, setAutoRun] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [statusText, setStatusText] = useState('Ready');

  // Console logs
  const [logs, setLogs] = useState([]);
  const iframeRef = useRef(null);
  const [iframeSrcDoc, setIframeSrcDoc] = useState(buildSandboxHTML());
  const autoRunTimer = useRef(null);

  // Apply theme
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  // Listen to messages from the sandboxed iframe
  useEffect(() => {
    const onMessage = (event) => {
      const data = event.data;
      if (!data || (data.source !== 'sandbox' && data.source !== 'sandbox-iframe')) return;

      if (data.type === 'ready') {
        setStatusText('Sandbox ready');
        if (autoRun) {
          // auto execute when sandbox is ready
          runInSandbox(false);
        }
      }
      if (data.type === 'console') {
        const { level, args } = data.payload || {};
        appendLog(level || 'log', (args || []).map(String).join(' '));
      }
      if (data.type === 'error') {
        const msg = data.payload?.message || 'Unknown error';
        const stack = data.payload?.stack;
        appendLog('error', stack ? `${msg}\n${stack}` : msg);
        setIsRunning(false);
        setStatusText('Runtime error');
      }
      if (data.type === 'status') {
        if (data.payload?.ok) {
          setIsRunning(false);
          setStatusText('Execution completed');
        }
      }
    };

    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [autoRun]);

  const appendLog = useCallback((level, message) => {
    setLogs((prev) => [...prev, { id: `${Date.now()}-${prev.length}`, level, message }]);
  }, []);

  const clearLogs = useCallback(() => {
    setLogs([]);
  }, []);

  // PUBLIC_INTERFACE
  const runInSandbox = useCallback((resetEnvironment = true) => {
    /**
     * Execute the user code inside the iframe sandbox.
     * - resetEnvironment: when true, rebuilds the iframe document for a fresh global scope
     */
    setIsRunning(true);
    setStatusText('Running...');

    if (resetEnvironment) {
      // Rebuild iframe and run after it signals ready
      setIframeSrcDoc(buildSandboxHTML());
      // The iframe will auto-run if autoRun is enabled on ready, else we post after load
      // Defer posting until onLoad
      // Fallback: if not auto-run, post after short delay to ensure ready
      setTimeout(() => {
        tryPostExecute();
      }, 100);
    } else {
      tryPostExecute();
    }
  }, [code]);

  const tryPostExecute = () => {
    const frame = iframeRef.current;
    if (!frame) return;
    frame.contentWindow?.postMessage({
      source: 'parent',
      type: 'execute',
      code
    }, '*');
  };

  // Auto-run with debounce
  useEffect(() => {
    if (!autoRun) return;
    if (autoRunTimer.current) {
      clearTimeout(autoRunTimer.current);
    }
    autoRunTimer.current = setTimeout(() => {
      runInSandbox(false);
    }, 500);
    return () => {
      if (autoRunTimer.current) clearTimeout(autoRunTimer.current);
    };
  }, [code, autoRun, runInSandbox]);

  const headerActions = useMemo(() => ({
    onRun: () => runInSandbox(true),
    onClear: clearLogs,
    theme,
    setTheme,
    fontSize,
    setFontSize,
    autoRun,
    setAutoRun,
    isRunning,
    statusText
  }), [runInSandbox, clearLogs, theme, fontSize, autoRun, isRunning, statusText]);

  return (
    <div className="app">
      <Header actions={headerActions} />
      <SplitPane
        initialLeftWidth={55}
        minLeft={20}
        maxLeft={80}
        left={
          <div className="editor-container">
            <CodeEditor
              // PUBLIC_INTERFACE
              /** Code editor with Monaco, syntax highlighting and diagnostics */
              value={code}
              onChange={setCode}
              theme={theme}
              fontSize={fontSize}
            />
          </div>
        }
        right={
          <div className="console-container">
            <Console
              // PUBLIC_INTERFACE
              /** Output console displays logs and runtime errors from the sandbox */
              logs={logs}
              onClear={clearLogs}
            />
            <div className="iframe-container" style={{ display: 'none' }}>
              {/* Hidden iframe for sandbox execution */}
              <iframe
                ref={iframeRef}
                title="sandbox"
                sandbox="allow-scripts"
                srcDoc={iframeSrcDoc}
                style={{ width: '100%', height: '100%', border: 'none' }}
              />
            </div>
          </div>
        }
      />
    </div>
  );
}
