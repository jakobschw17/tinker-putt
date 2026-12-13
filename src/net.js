// ============================================================================
// TINKER PUTT — Online party client (WebSocket to server.mjs /ws)
// ============================================================================

export class NetClient {
  constructor() {
    this.ws = null;
    this.id = null;
    this.code = null;
    this.handlers = new Set();
    this.connected = false;
  }

  get available() {
    return location.protocol === 'http:' || location.protocol === 'https:';
  }

  connect() {
    return new Promise((resolve, reject) => {
      if (this.ws && this.connected) { resolve(); return; }
      const proto = location.protocol === 'https:' ? 'wss' : 'ws';
      let ws;
      try {
        ws = new WebSocket(`${proto}://${location.host}/ws`);
      } catch (e) {
        reject(e);
        return;
      }
      this.ws = ws;
      const timer = setTimeout(() => {
        reject(new Error('timeout'));
        try { ws.close(); } catch { /* noop */ }
      }, 5000);
      ws.onopen = () => {
        clearTimeout(timer);
        this.connected = true;
        resolve();
      };
      ws.onerror = () => {
        clearTimeout(timer);
        if (!this.connected) reject(new Error('Could not reach the party server'));
      };
      ws.onclose = () => {
        const was = this.connected;
        this.connected = false;
        this.ws = null;
        this.id = null;
        this.code = null;
        if (was) this.emit({ t: 'disconnected' });
      };
      ws.onmessage = (ev) => {
        let m;
        try { m = JSON.parse(ev.data); } catch { return; }
        if (m.t === 'welcome') {
          this.id = m.id;
          this.code = m.code;
        }
        this.emit(m);
      };
    });
  }

  on(fn) {
    this.handlers.add(fn);
    return () => this.handlers.delete(fn);
  }

  emit(m) {
    for (const h of this.handlers) h(m);
  }

  send(obj) {
    if (this.ws && this.connected && this.ws.readyState === 1) {
      this.ws.send(JSON.stringify(obj));
    }
  }

  leave() {
    if (this.ws) {
      try { this.ws.close(); } catch { /* noop */ }
    }
    this.ws = null;
    this.connected = false;
    this.id = null;
    this.code = null;
  }
}
