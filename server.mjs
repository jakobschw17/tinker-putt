// ============================================================================
// TINKER PUTT — Ship-Grade Zero-Dependency HTTP + WebSocket Party Server
// Supports: Online Party Rooms (up to 8 players), Chaos Mode (shared switches,
// gears, crates & live online ball bumping!), 25s Hurry-Up Countdown Timer,
// Star Coin -1 Bonus, Online AI Bots, and Custom Tinker Lab Holes Online!
// ============================================================================

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import os from 'node:os';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 8789);
const HOST = process.env.HOST || '0.0.0.0';
const MAX_PLAYERS = 8;
const HURRY_SECS = Number(process.env.HURRY_SECS || 25);
const WS_GUID = '258EAFA5-E914-47DA-95CA-C5AB0DC85B11';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
};

const BOT_NAMES = ['Robo-Putt', 'Gear-Bot', 'Tinker-AI', 'Chip-9000', 'Brass-Ace', 'Prism-Bot'];
const BOT_COLORS = ['#63c5ff', '#ff7b82', '#6be39a', '#ffe066', '#c49bff', '#ffae78'];
const BOT_HATS = ['propeller', 'viking', 'wizard', 'cat', 'chef', 'sprout'];

// ----------------------------------------------------------------------------
// Static file server
// ----------------------------------------------------------------------------
const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  if (url.pathname === '/health') {
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ ok: true, rooms: rooms.size }));
    return;
  }
  let rel = decodeURIComponent(url.pathname);
  if (rel === '/') rel = '/index.html';
  const file = path.normalize(path.join(ROOT, rel));
  if (!file.startsWith(ROOT) || rel.includes('server.mjs')) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }
  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) {
      res.writeHead(404);
      res.end('Not found');
      return;
    }
    res.writeHead(200, {
      'content-type': MIME[path.extname(file)] || 'application/octet-stream',
      'cache-control': 'no-cache',
    });
    fs.createReadStream(file).pipe(res);
  });
});

// ----------------------------------------------------------------------------
// Minimal RFC 6455 WebSocket implementation
// ----------------------------------------------------------------------------
class Socket {
  constructor(sock) {
    this.sock = sock;
    this.buf = Buffer.alloc(0);
    this.open = true;
    this.onmessage = () => {};
    this.onclose = () => {};
    sock.setNoDelay(true);
    sock.on('data', (d) => this._data(d));
    sock.on('close', () => this._closed());
    sock.on('error', () => this._closed());
  }

  _closed() {
    if (!this.open) return;
    this.open = false;
    this.onclose();
  }

  _data(chunk) {
    this.buf = Buffer.concat([this.buf, chunk]);
    while (this.buf.length >= 2) {
      const b0 = this.buf[0];
      const b1 = this.buf[1];
      const opcode = b0 & 0x0f;
      const masked = (b1 & 0x80) !== 0;
      let len = b1 & 0x7f;
      let off = 2;
      if (len === 126) {
        if (this.buf.length < 4) return;
        len = this.buf.readUInt16BE(2);
        off = 4;
      } else if (len === 127) {
        if (this.buf.length < 10) return;
        len = Number(this.buf.readBigUInt64BE(2));
        off = 10;
      }
      if (len > 1 << 20) { this.close(); return; }
      const maskLen = masked ? 4 : 0;
      if (this.buf.length < off + maskLen + len) return;
      const mask = masked ? this.buf.subarray(off, off + 4) : null;
      const payload = Buffer.from(this.buf.subarray(off + maskLen, off + maskLen + len));
      if (mask) for (let i = 0; i < payload.length; i++) payload[i] ^= mask[i & 3];
      this.buf = this.buf.subarray(off + maskLen + len);

      if (opcode === 0x1) this.onmessage(payload.toString('utf8'));
      else if (opcode === 0x8) { this.close(); return; }
      else if (opcode === 0x9) this._frame(0xa, payload);
    }
  }

  _frame(opcode, payload) {
    if (!this.open) return;
    const len = payload.length;
    let header;
    if (len < 126) {
      header = Buffer.from([0x80 | opcode, len]);
    } else if (len < 65536) {
      header = Buffer.alloc(4);
      header[0] = 0x80 | opcode;
      header[1] = 126;
      header.writeUInt16BE(len, 2);
    } else {
      header = Buffer.alloc(10);
      header[0] = 0x80 | opcode;
      header[1] = 127;
      header.writeBigUInt64BE(BigInt(len), 2);
    }
    try {
      this.sock.write(Buffer.concat([header, payload]));
    } catch {
      this._closed();
    }
  }

  send(obj) {
    this._frame(0x1, Buffer.from(JSON.stringify(obj), 'utf8'));
  }

  close() {
    if (!this.open) return;
    this._frame(0x8, Buffer.alloc(0));
    this.sock.end();
    this._closed();
  }
}

server.on('upgrade', (req, sock) => {
  const url = new URL(req.url, 'http://x');
  const key = req.headers['sec-websocket-key'];
  if (url.pathname !== '/ws' || !key) {
    sock.destroy();
    return;
  }
  const accept = crypto.createHash('sha1').update(key + WS_GUID).digest('base64');
  sock.write(
    'HTTP/1.1 101 Switching Protocols\r\n' +
    'Upgrade: websocket\r\n' +
    'Connection: Upgrade\r\n' +
    `Sec-WebSocket-Accept: ${accept}\r\n\r\n`
  );
  handleClient(new Socket(sock));
});

// ----------------------------------------------------------------------------
// Party Rooms (Humans + Online Bots + Chaos Mode + Hurry-Up + Custom Holes!)
// ----------------------------------------------------------------------------
const rooms = new Map();
let nextId = 1;
let nextBotId = 1;

function makeCode() {
  const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  for (;;) {
    let c = '';
    for (let i = 0; i < 4; i++) c += A[Math.floor(Math.random() * A.length)];
    if (!rooms.has(c)) return c;
  }
}

function cleanName(n) {
  return String(n || 'Golfer').replace(/[<>]/g, '').trim().slice(0, 14) || 'Golfer';
}

function cleanLook(l = {}) {
  const s = (v, d) => (typeof v === 'string' && v.length < 24 ? v : d);
  return {
    color: s(l.color, '#fffdf7'),
    accent: s(l.accent, '#ff5a5f'),
    hat: s(l.hat, 'none'),
    trail: s(l.trail, 'classic'),
  };
}

class Room {
  constructor(code) {
    this.code = code;
    this.players = new Map(); // id -> { id, name, look, ws (null for bot), isBot, scores: [], coinBonuses: [] }
    this.hostId = null;
    this.state = 'lobby'; // lobby | playing | done
    this.holes = [];
    this.customLevel = null;
    this.holeIdx = 0;
    this.holeResults = new Map(); // id -> { net, raw, coins }
    this.hurryTimer = null;
    this.settings = { course: 'quick', chaos: false };
  }

  roster() {
    return [...this.players.values()].map(p => ({
      id: p.id,
      name: p.name,
      look: p.look,
      isBot: !!p.isBot,
      scores: p.scores,
      coinBonuses: p.coinBonuses,
      host: p.id === this.hostId,
      finished: this.holeResults.has(p.id),
    }));
  }

  broadcast(msg, exceptId = null) {
    for (const p of this.players.values()) {
      if (p.ws && p.id !== exceptId) p.ws.send(msg);
    }
  }

  pushLobby() {
    this.broadcast({
      t: 'lobby',
      code: this.code,
      hostId: this.hostId,
      state: this.state,
      settings: this.settings,
      players: this.roster(),
    });
  }

  clearHurry() {
    if (this.hurryTimer) {
      clearTimeout(this.hurryTimer);
      this.hurryTimer = null;
    }
  }

  maybeStartHurry(firstPlayer) {
    if (this.hurryTimer || this.players.size < 2) return;
    if (this.holeResults.size >= this.players.size) return;
    const secs = HURRY_SECS;
    this.broadcast({
      t: 'hurry',
      seconds: secs,
      firstId: firstPlayer.id,
      firstName: firstPlayer.name,
    });
    this.hurryTimer = setTimeout(() => {
      this.hurryTimer = null;
      if (this.state !== 'playing') return;
      for (const p of this.players.values()) {
        if (!this.holeResults.has(p.id)) {
          this.holeResults.set(p.id, { net: 8, raw: 8, coins: 0 });
          this.broadcast({ t: 'finished', id: p.id, strokes: 8, coins: 0, capped: true, timeout: true });
        }
      }
      this.checkHoleComplete();
    }, secs * 1000);
  }

  checkHoleComplete() {
    if (this.state !== 'playing') return;
    for (const p of this.players.values()) {
      if (!this.holeResults.has(p.id)) return;
    }
    this.clearHurry();
    for (const p of this.players.values()) {
      const res = this.holeResults.get(p.id);
      p.scores[this.holeIdx] = res.net;
      p.coinBonuses[this.holeIdx] = res.coins;
    }
    const finishedHole = this.holeIdx;
    this.holeIdx += 1;
    this.holeResults.clear();
    const last = this.holeIdx >= this.holes.length;
    if (last) this.state = 'done';
    this.broadcast({
      t: 'holeDone',
      hole: finishedHole,
      nextHole: last ? null : this.holeIdx,
      players: this.roster(),
      final: last,
    });
  }

  humanCount() {
    let n = 0;
    for (const p of this.players.values()) if (!p.isBot) n++;
    return n;
  }

  remove(id) {
    this.players.delete(id);
    this.holeResults.delete(id);
    if (this.humanCount() === 0) {
      this.clearHurry();
      rooms.delete(this.code);
      return;
    }
    if (this.hostId === id) {
      const nextHuman = [...this.players.values()].find(p => !p.isBot);
      this.hostId = nextHuman ? nextHuman.id : null;
    }
    this.broadcast({ t: 'left', id });
    this.pushLobby();
    this.checkHoleComplete();
  }
}

function handleClient(ws) {
  const id = `u${nextId++}`;
  let room = null;

  const fail = (reason) => ws.send({ t: 'error', reason });
  const ping = setInterval(() => ws._frame(0x9, Buffer.alloc(0)), 25000);

  ws.onclose = () => {
    clearInterval(ping);
    if (room) room.remove(id);
  };

  ws.onmessage = (raw) => {
    let m;
    try { m = JSON.parse(raw); } catch { return; }
    if (!m || typeof m.t !== 'string') return;

    switch (m.t) {
      case 'create': {
        if (room) return;
        const code = makeCode();
        room = new Room(code);
        rooms.set(code, room);
        room.hostId = id;
        room.players.set(id, { id, name: cleanName(m.name), look: cleanLook(m.look), ws, isBot: false, scores: [], coinBonuses: [] });
        ws.send({ t: 'welcome', id, code });
        room.pushLobby();
        break;
      }
      case 'join': {
        if (room) return;
        const code = String(m.code || '').toUpperCase().trim();
        const r = rooms.get(code);
        if (!r) return fail(`Room ${code || '????'} not found`);
        if (r.state !== 'lobby') return fail('That party already teed off — ask the host for a rematch!');
        if (r.players.size >= MAX_PLAYERS) return fail('Room is full (8 golfers max)');
        room = r;
        room.players.set(id, { id, name: cleanName(m.name), look: cleanLook(m.look), ws, isBot: false, scores: [], coinBonuses: [] });
        ws.send({ t: 'welcome', id, code });
        room.pushLobby();
        break;
      }
      case 'look': {
        if (!room) return;
        const p = room.players.get(id);
        if (!p) return;
        p.name = cleanName(m.name);
        p.look = cleanLook(m.look);
        room.pushLobby();
        break;
      }
      case 'settings': {
        if (!room || room.hostId !== id || room.state !== 'lobby') return;
        if (typeof m.course === 'string') room.settings.course = m.course.slice(0, 24);
        if (typeof m.chaos === 'boolean') room.settings.chaos = m.chaos;
        room.pushLobby();
        break;
      }
      case 'addBot': {
        if (!room || room.hostId !== id || room.state !== 'lobby') return;
        if (room.players.size >= MAX_PLAYERS) return;
        const bIdx = nextBotId++;
        const bid = `bot_${bIdx}`;
        const slot = (bIdx - 1) % BOT_NAMES.length;
        room.players.set(bid, {
          id: bid,
          name: BOT_NAMES[slot],
          look: { color: BOT_COLORS[slot], accent: '#382c24', hat: BOT_HATS[slot], trail: 'bubbles' },
          ws: null,
          isBot: true,
          scores: [],
          coinBonuses: [],
        });
        room.pushLobby();
        break;
      }
      case 'removeBot': {
        if (!room || room.hostId !== id || room.state !== 'lobby') return;
        const target = room.players.get(m.botId);
        if (target && target.isBot) {
          room.players.delete(m.botId);
          room.pushLobby();
        }
        break;
      }
      case 'start': {
        if (!room || room.hostId !== id) return;
        const isCustom = m.customLevel && typeof m.customLevel === 'object';
        const holes = isCustom
          ? ['custom']
          : (Array.isArray(m.holes) ? m.holes.filter(n => Number.isInteger(n) && n >= 0 && n < 64).slice(0, 40) : []);
        if (!holes.length) return;
        room.clearHurry();
        room.state = 'playing';
        room.holes = holes;
        room.customLevel = isCustom ? m.customLevel : null;
        room.holeIdx = 0;
        room.holeResults.clear();
        for (const p of room.players.values()) { p.scores = []; p.coinBonuses = []; }
        room.broadcast({
          t: 'start',
          holes,
          customLevel: room.customLevel,
          settings: room.settings,
          players: room.roster(),
        });
        break;
      }
      case 'pos': {
        if (!room || room.state !== 'playing') return;
        const actorId = (m.botId && room.hostId === id && room.players.get(m.botId)?.isBot) ? m.botId : id;
        const msg = {
          t: 'pos',
          id: actorId,
          h: m.h,
          x: +m.x || 0,
          y: +m.y || 0,
          z: +m.z || 0,
          l: m.l ? 1 : 0,
          mv: !!m.mv,
          c: !!m.c,
          w: !!m.w,
          p: typeof m.p === 'string' ? m.p.slice(0, 8) : 'putt',
          a: +m.a || 0,
          s: m.s | 0,
          cn: m.cn | 0,
        };
        if (m.tw && typeof m.tw === 'object') {
          msg.tw = {
            x: +m.tw.x || 0,
            y: +m.tw.y || 0,
            z: +m.tw.z || 0,
            l: m.tw.l ? 1 : 0,
            mv: !!m.tw.mv,
            c: !!m.tw.c,
            w: !!m.tw.w,
            p: typeof m.tw.p === 'string' ? m.tw.p.slice(0, 8) : 'putt',
            a: +m.tw.a || 0,
          };
        }
        room.broadcast(msg, id);
        break;
      }
      case 'world': {
        // Chaos Mode shared contraptions (Red/Blue toggle, Brass gears, Smashed Crates, Push-Pucks, Chime Locks!)
        if (!room || room.state !== 'playing' || !room.settings.chaos) return;
        const actor = room.players.get(id);
        const kind = String(m.kind || '').slice(0, 16);
        const msg = {
          t: 'world',
          fromId: id,
          fromName: actor ? actor.name : 'Someone',
          hole: m.hole | 0,
          kind,
          to: m.to,
          group: m.group,
          value: m.value,
          crateId: m.crateId,
          x: +m.x || 0,
          y: +m.y || 0,
        };
        if (kind === 'puck') {
          msg.puckId = (m.puckId ?? m.id ?? 0) | 0;
          msg.phase = typeof m.phase === 'string' ? m.phase.slice(0, 12) : 'hit';
          msg.vx = Math.max(-760, Math.min(760, +m.vx || 0));
          msg.vy = Math.max(-760, Math.min(760, +m.vy || 0));
          msg.layer = m.layer ? 1 : 0;
          if (typeof m.reason === 'string') msg.reason = m.reason.slice(0, 16);
        } else if (kind === 'chime') {
          msg.chimeId = (m.chimeId ?? m.id ?? 0) | 0;
          msg.channel = typeof m.channel === 'string' ? m.channel.slice(0, 16) : null;
          msg.note = m.note != null ? (m.note | 0) : 0;
        }
        room.broadcast(msg, id);
        break;
      }
      case 'bump': {
        // Chaos Mode live ball-to-ball collision impulse!
        if (!room || room.state !== 'playing' || !room.settings.chaos) return;
        const target = room.players.get(m.targetId);
        const actor = room.players.get(id);
        if (!target) return;
        const vx = Math.max(-680, Math.min(680, +m.vx || 0));
        const vy = Math.max(-680, Math.min(680, +m.vy || 0));
        const msg = {
          t: 'bump',
          fromId: id,
          fromName: actor ? actor.name : 'Someone',
          targetId: target.id,
          vx,
          vy,
          heavy: !!m.heavy,
          x: +m.x || 0,
          y: +m.y || 0,
        };
        if (target.ws) {
          target.ws.send(msg);
        } else if (target.isBot) {
          // Route bot bump back to host who simulates the bot!
          const host = room.players.get(room.hostId);
          if (host && host.ws) host.ws.send(msg);
        }
        break;
      }
      case 'holed': {
        if (!room || room.state !== 'playing') return;
        if ((m.hole | 0) !== room.holeIdx) return;
        const actorId = (m.botId && room.hostId === id && room.players.get(m.botId)?.isBot) ? m.botId : id;
        if (room.holeResults.has(actorId)) return;
        const rawStrokes = Math.max(1, Math.min(20, m.strokes | 0));
        const coins = Math.max(0, Math.min(5, m.coins | 0));
        // Star Coin -1 Stroke Bonus (minimum 1 stroke!)
        const netStrokes = m.capped ? rawStrokes : Math.max(1, rawStrokes - coins);
        room.holeResults.set(actorId, { net: netStrokes, raw: rawStrokes, coins });
        const actor = room.players.get(actorId);
        room.broadcast({
          t: 'finished',
          id: actorId,
          strokes: netStrokes,
          raw: rawStrokes,
          coins,
          capped: !!m.capped,
        });
        if (actor) room.maybeStartHurry(actor);
        room.checkHoleComplete();
        break;
      }
      case 'emote': {
        if (!room) return;
        const e = String(m.e || '').slice(0, 4);
        const actorId = (m.botId && room.hostId === id && room.players.get(m.botId)?.isBot) ? m.botId : id;
        room.broadcast({ t: 'emote', id: actorId, e });
        break;
      }
      case 'rematch': {
        if (!room || room.hostId !== id) return;
        room.clearHurry();
        room.state = 'lobby';
        room.holeIdx = 0;
        room.holeResults.clear();
        for (const p of room.players.values()) { p.scores = []; p.coinBonuses = []; }
        room.broadcast({ t: 'rematch' });
        room.pushLobby();
        break;
      }
      default:
        break;
    }
  };
}

server.listen(PORT, HOST, () => {
  console.log(`\n⛳  Tinker Putt server running`);
  console.log(`   Local:   http://localhost:${PORT}/`);
  for (const nets of Object.values(os.networkInterfaces())) {
    for (const n of nets || []) {
      if (n.family === 'IPv4' && !n.internal) console.log(`   Network: http://${n.address}:${PORT}/`);
    }
  }
  console.log('');
});
