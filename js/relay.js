/* A tiny client for Supabase Realtime "broadcast" (Phoenix channels over a WebSocket), so no library is needed.
   XMAS.relay.connect({ url, key, topic, onMessage(event, payload), onStatus(status) }) → { send(event, payload), close() } */
(() => {
  function connect({ url, key, topic, onMessage, onStatus }) {
    const wsUrl = url.replace(/^http/, 'ws') + '/realtime/v1/websocket?apikey=' + encodeURIComponent(key) + '&vsn=1.0.0';
    const full = 'realtime:' + topic;
    let ws = null, seen = 0, ref = 0, hb = null, joined = false, closed = false, retry = 0, timer = null;
    const next = () => String(++ref);
    const raw = (m) => { if (ws && ws.readyState === 1) ws.send(JSON.stringify(m)); };

    function open() {
      if (closed) return;
      onStatus && onStatus('connecting');
      try { ws = new WebSocket(wsUrl); } catch (e) { later(); return; }
      ws.onopen = () => {
        raw({ topic: full, event: 'phx_join', ref: next(), payload: { config: { broadcast: { self: false, ack: false }, presence: { key: '' }, postgres_changes: [], private: false } } });
        seen = Date.now();
        hb = setInterval(() => {
          if (Date.now() - seen > 60000) { drop(); return; }      // nothing back for two heartbeats: the line is dead
          raw({ topic: 'phoenix', event: 'heartbeat', payload: {}, ref: next() });
        }, 25000);
      };
      ws.onmessage = (e) => {
        let m; try { m = JSON.parse(e.data); } catch (err) { return; }
        seen = Date.now();
        if (m.topic !== full) return;
        if (m.event === 'phx_reply') {
          if (m.payload && m.payload.status === 'ok') { joined = true; retry = 0; onStatus && onStatus('online'); }
          else { onStatus && onStatus('error'); drop(); }
        } else if (m.event === 'broadcast') {
          const p = m.payload || {};
          onMessage && onMessage(p.event, p.payload);
        } else if (m.event === 'phx_close' || m.event === 'phx_error') {
          try { ws.close(); } catch (err) { /* reconnect handled below */ }
        }
      };
      ws.onerror = () => { try { ws.close(); } catch (e) { /* ignore */ } };
      ws.onclose = gone;
    }
    function gone() { clearInterval(hb); joined = false; onStatus && onStatus('offline'); later(); }
    function drop() {                                              // don't wait for a dead socket to say goodbye
      const w = ws; ws = null;
      if (!w) return;
      w.onopen = w.onmessage = w.onerror = w.onclose = null;
      try { w.close(); } catch (e) { /* ignore */ }
      gone();
    }
    function later() { if (closed) return; clearTimeout(timer); timer = setTimeout(open, Math.min(8000, 600 * ++retry)); }

    document.addEventListener('visibilitychange', () => { if (!document.hidden && !joined && !closed && !(ws && ws.readyState === 0)) { clearTimeout(timer); open(); } });
    open();
    return {
      send(event, payload) { if (joined) raw({ topic: full, event: 'broadcast', ref: next(), payload: { type: 'broadcast', event, payload } }); return joined; },
      get online() { return joined; },
      close() { closed = true; clearTimeout(timer); clearInterval(hb); try { ws && ws.close(); } catch (e) { /* ignore */ } }
    };
  }
  window.XMAS = window.XMAS || {};
  XMAS.relay = { connect };
})();
