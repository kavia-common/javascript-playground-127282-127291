import React from 'react';

// PUBLIC_INTERFACE
export default function Console({ logs, onClear }) {
  /** Output console displays console.log/info/warn/error lines emitted by the sandboxed code. */
  return (
    <div className="console">
      <div className="console-toolbar">
        <div className="status">
          <strong>Console</strong>
          <span>•</span>
          <span>{logs.length} message{logs.length === 1 ? '' : 's'}</span>
        </div>
        <div>
          <button className="btn" onClick={onClear} title="Clear console">Clear</button>
        </div>
      </div>
      <div className="console-output" data-testid="console-output">
        {logs.length === 0 ? (
          <div style={{ color: 'var(--text-dim)' }}>No console output yet.</div>
        ) : (
          logs.map((item) => (
            <div key={item.id} className="log-line">
              <span className={`tag ${item.level}`}>{item.level}</span>
              <pre style={{ margin: 0 }}>{String(item.message)}</pre>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
