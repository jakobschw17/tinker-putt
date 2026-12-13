// Comprehensive Online Multiplayer Chaos + Bots + Hurry-Up + Custom Hole Integration Test
import { createBlankSandboxLevel, encodeCustomHole, decodeCustomHole } from './src/editor.js';

const URL = process.env.WS_URL || 'ws://127.0.0.1:8789/ws';

function openClient(name) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(URL);
    const inbox = [];
    const waiters = [];
    ws.addEventListener('open', () => {
      resolve({
        name,
        ws,
        send: (o) => ws.send(JSON.stringify(o)),
        next: (pred, timeoutMs = 4000) => new Promise((res, rej) => {
          const idx = inbox.findIndex(pred);
          if (idx >= 0) { res(inbox.splice(idx, 1)[0]); return; }
          const t = setTimeout(() => rej(new Error(`${name} timed out waiting for message`)), timeoutMs);
          waiters.push({ pred, res, t });
        }),
        close: () => ws.close(),
      });
    });
    ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(ev.data);
      const wi = waiters.findIndex(w => w.pred(msg));
      if (wi >= 0) {
        const w = waiters.splice(wi, 1)[0];
        clearTimeout(w.t);
        w.res(msg);
      } else {
        inbox.push(msg);
      }
    });
    ws.addEventListener('error', () => reject(new Error(`${name} WS error`)));
  });
}

async function run() {
  console.log('=== TINKER PUTT v3: Online Chaos + Bots + Hurry-Up + Custom Hole Audit ===');

  // 0. Verify Custom Hole URL encode/decode round-trip
  const custom = createBlankSandboxLevel('prism');
  custom.name = 'Chaos Arena';
  custom.prisms.push({ x: 400, y: 340, r: 22, spreadAngle: 0.42 });
  custom.coins.push({ x: 600, y: 340 });
  const encoded = encodeCustomHole(custom);
  const decoded = decodeCustomHole(encoded);
  if (!decoded || decoded.name !== 'Chaos Arena' || decoded.theme !== 'prism' || decoded.prisms.length !== 1) {
    throw new Error('Custom hole URL encode/decode mismatch!');
  }
  console.log(`0. Custom hole URL share codec verified (${encoded.length} chars)`);

  const alice = await openClient('Alice');
  const bob = await openClient('Bob');

  // 1. Alice creates room & Bob joins
  alice.send({ t: 'create', name: 'Alice', look: { color: '#ff7b82', hat: 'crown', trail: 'sparkle' } });
  const wA = await alice.next(m => m.t === 'welcome');
  bob.send({ t: 'join', code: wA.code, name: 'Bob', look: { color: '#63c5ff', hat: 'wizard', trail: 'rainbow' } });
  await bob.next(m => m.t === 'welcome');
  await bob.next(m => m.t === 'lobby' && m.players.length === 2);
  console.log(`1. Room ${wA.code} created & Bob joined`);

  // 2. Host enables Chaos Mode + adds Online AI Bot!
  alice.send({ t: 'settings', course: 'custom', chaos: true });
  const lobChaos = await bob.next(m => m.t === 'lobby' && m.settings?.chaos === true);
  alice.send({ t: 'addBot' });
  const lobBot = await bob.next(m => m.t === 'lobby' && m.players.length === 3);
  const bot = lobBot.players.find(p => p.isBot);
  if (!bot) throw new Error('Online AI Bot missing from roster');
  console.log(`2. Chaos Mode ON + Online Bot added (${bot.name}, id=${bot.id})`);

  // 3. Host starts Custom Tinker Lab Hole Online!
  alice.send({ t: 'start', holes: ['custom'], customLevel: decoded });
  const stB = await bob.next(m => m.t === 'start');
  if (!stB.customLevel || stB.customLevel.name !== 'Chaos Arena' || !stB.settings.chaos) {
    throw new Error('Custom level / Chaos start sync failed');
  }
  console.log(`3. Custom Lab Hole "${stB.customLevel.name}" broadcast to all players!`);

  // 4. Chaos Shared Contraption Sync (Alice flips Blue & smashes Crate -> Bob receives!)
  alice.send({ t: 'world', hole: 0, kind: 'toggle', to: 'blue', x: 350, y: 240 });
  const wEvt = await bob.next(m => m.t === 'world' && m.kind === 'toggle' && m.to === 'blue');
  if (wEvt.fromName !== 'Alice') throw new Error('Shared world event attribution mismatch');
  console.log('4. Chaos shared switch flip synced Alice -> Bob!');

  // 5. Chaos Online Ball-to-Ball Bump Relay!
  const wB_id = lobChaos.players.find(p => p.name === 'Bob').id;
  alice.send({ t: 'bump', targetId: wB_id, vx: 420, vy: -180, heavy: true, x: 500, y: 340 });
  const bmp = await bob.next(m => m.t === 'bump' && m.targetId === wB_id);
  if (bmp.vx !== 420 || !bmp.heavy) throw new Error('Online bump relay mismatch');
  console.log('5. Chaos HEAVY ball bump impulse relayed Alice -> Bob!');

  // 6. Star Coin -1 Bonus + Hurry-Up Countdown Timer!
  alice.send({ t: 'holed', hole: 0, strokes: 3, coins: 1 });
  const finA = await bob.next(m => m.t === 'finished' && m.id === wA.id);
  if (finA.strokes !== 2 || finA.coins !== 1) throw new Error(`Expected Star Coin -1 bonus (3->2), got ${finA.strokes}`);
  const hurry = await bob.next(m => m.t === 'hurry');
  if (hurry.seconds < 10) throw new Error('Hurry-Up countdown failed');
  console.log(`6. Star Coin -1 bonus verified (3 raw -> ${finA.strokes} net) + ${hurry.seconds}s Hurry-Up timer triggered!`);

  // 7. Bob & Host-simulated Bot finish -> Final Match Podium!
  bob.send({ t: 'holed', hole: 0, strokes: 3, coins: 0 });
  alice.send({ t: 'holed', botId: bot.id, hole: 0, strokes: 4, coins: 1 });
  const hd = await bob.next(m => m.t === 'holeDone' && m.final === true);
  console.log('7. Match complete! Final scores:', hd.players.map(p => `${p.name}=${p.scores[0]}`).join(', '));

  // 8. Rematch
  alice.send({ t: 'rematch' });
  await bob.next(m => m.t === 'rematch');
  console.log('8. Rematch verified!');

  alice.close();
  bob.close();
  console.log('\nPASS: ALL 8 ONLINE CHAOS / BOTS / HURRY-UP / CUSTOM HOLE CHECKS VERIFIED!');
}

run().catch((err) => {
  console.error('FAIL:', err);
  process.exit(1);
});
