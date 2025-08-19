import React from 'react';

// PUBLIC_INTERFACE
export default function Header({ actions }) {
  /** Top navigation/header for the playground with primary controls and settings. */
  const {
    onRun,
    onClear,
    theme,
    setTheme,
    fontSize,
    setFontSize,
    autoRun,
    setAutoRun,
    isRunning,
    statusText
  } = actions;

  return (
    <div className="header">
      <div className="brand" aria-label="JavaScript Playground Header">
        <div className="logo" />
        <div className="title">JavaScript Playground</div>
      </div>
      <div className="controls">
        <button className="btn primary" onClick={onRun} disabled={isRunning} title="Execute the code (isolated sandbox)">
          {isRunning ? 'Running…' : 'Run ▶'}
        </button>
        <button className="btn" onClick={onClear} title="Clear console output">Clear Console</button>

        <div className="settings">
          <label className="switch" title="Auto-run on edit">
            <input type="checkbox" checked={autoRun} onChange={e => setAutoRun(e.target.checked)} />
            <span className="dot" />
            <span>Auto-run</span>
          </label>

          <label aria-label="Editor font size">
            <span style={{ marginRight: 6, color: 'var(--text-dim)' }}>Font</span>
            <select
              className="select"
              value={fontSize}
              onChange={e => setFontSize(parseInt(e.target.value, 10))}
            >
              {[12, 13, 14, 15, 16, 18].map(fs => (
                <option key={fs} value={fs}>{fs}px</option>
              ))}
            </select>
          </label>

          <button
            className="btn"
            onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
            title="Toggle theme"
          >
            {theme === 'light' ? '🌙 Dark' : '☀️ Light'}
          </button>
        </div>

        <div className="status" title="Sandbox status">
          <span>•</span>
          <span>{statusText}</span>
        </div>
      </div>
    </div>
  );
}
