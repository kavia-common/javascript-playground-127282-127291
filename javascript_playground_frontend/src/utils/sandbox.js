 // PUBLIC_INTERFACE
export function buildSandboxHTML() {
  /** Returns a complete HTML document string for the sandboxed iframe. It intercepts console and errors and communicates with parent via postMessage. */
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-eval' 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'none'; img-src data:; font-src data:;">
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Sandbox</title>
<style>
  :root {
    color-scheme: light dark;
  }
  html, body {
    margin: 0;
    padding: 0;
    height: 100%;
    background: #fff;
    color: #111;
    font-family: ui-sans-serif, -apple-system, Segoe UI, Roboto, Helvetica, Arial;
  }
</style>
</head>
<body>
<script>
(function() {
  const SOURCE_ID = 'sandbox';
  const PARENT_SOURCE_ID = 'parent';

  const safeStringify = (value) => {
    try {
      if (typeof value === 'string') return value;
      if (typeof value === 'object') return JSON.stringify(value);
      return String(value);
    } catch (e) {
      return String(value);
    }
  };

  const post = (type, payload) => {
    try {
      parent.postMessage({ source: SOURCE_ID, type, payload }, '*');
    } catch (e) {
      // ignore
    }
  };

  // Intercept console
  ['log','info','warn','error'].forEach(level => {
    const original = console[level];
    console[level] = function(...args) {
      try {
        post('console', { level, args: args.map(safeStringify) });
      } catch (e) {}
      try {
        original.apply(console, args);
      } catch (e) {}
    };
  });

  window.onerror = function(message, source, lineno, colno, error) {
    post('error', { message: String(message), line: lineno, col: colno, stack: error && error.stack });
  };

  window.addEventListener('unhandledrejection', function(ev) {
    const reason = ev && ev.reason;
    post('error', { message: reason && reason.message ? reason.message : String(reason), stack: reason && reason.stack });
  });

  window.addEventListener('message', function(event) {
    const data = event.data;
    if (!data || data.source !== PARENT_SOURCE_ID) return;
    if (data.type === 'execute') {
      try {
        const fn = new Function(data.code);
        const result = fn();
        if (typeof result !== 'undefined') {
          console.log(result);
        }
        post('status', { ok: true });
      } catch (e) {
        console.error(e);
        post('error', { message: e.message, stack: e.stack });
      }
    }
  });

  post('ready', {});
})();
</script>
</body>
</html>`;
}
