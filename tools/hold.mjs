// For now, phones get this page in place of the game, which needs more memory than they have: the cover, with a link to take to a computer. It runs before anything heavy is fetched.
// Add ?ride to the address to load the game on a phone anyway. To take it down, remove HOLD from vite.config.js.
const CSS = `.load.cv.hold { pointer-events: auto; -webkit-text-size-adjust: 100% } .hold .in { overflow: auto; padding: 24px max(24px, env(safe-area-inset-right)) calc(24px + env(safe-area-inset-bottom)) max(24px, env(safe-area-inset-left)) }
.hold h2 { font-size: 24px; line-height: 1.25; font-weight: 700; margin: auto 0 0 } .hold h2 + p { margin: 6px 0 0; font-size: 17px; line-height: 1.4; max-width: 30em }
.hold button { flex: none; box-sizing: border-box; font: 700 18px/1 Cabin, sans-serif; width: 100%; max-width: 420px; min-height: 54px; margin: 20px 0 0; border: 0; border-radius: 6px; background: #fff; color: #141b2e } .hold button:active { background: #dfe3ee }
.hold output { font-size: 17px; font-weight: 600; margin-top: 12px; word-break: break-all; -webkit-user-select: text; user-select: text } .hold output:empty { display: none }
@media (orientation: portrait) { .load.cv.hold { --u: 2vw } .hold .art.on { inset: 0 0 auto; height: 60%; background-position: 63% 50%; animation: none } .load.cv.hold:after { background: linear-gradient(#141b2e00 34%, #141b2e 59%) } .hold .in { justify-content: flex-end } .hold h2 { margin: 30px 0 0 } }`;
const HTML = `<h2>Best on a laptop for now</h2><p>Copy the link and open it on a computer to play.</p><button type="button">Copy the link</button><output></output>`;
/** Turns the cover into this page on a phone (a touch screen with a short side under 600 px), then stops the start-up it sits in. */
export const HOLD = `if (matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 600 && !/[?&]ride\\b/.test(location.search)) {
    document.head.append(Object.assign(document.createElement('style'), { textContent: ${JSON.stringify(CSS)} }));
    const m = document.querySelector('.load.cv'), link = location.origin + location.pathname; m.classList.add('hold'); for (const o of m.querySelectorAll('.menu, .foot, .bar2, .art:not(.on)')) o.remove(); m.querySelector('.in').insertAdjacentHTML('beforeend', ${JSON.stringify(HTML)}); const b = m.querySelector('button');
    b.onclick = async () => { let ok = true; try { await navigator.clipboard.writeText(link); } catch { const t = Object.assign(document.createElement('textarea'), { value: link, readOnly: true }); m.append(t); t.select(); try { ok = document.execCommand('copy'); } catch { ok = false; } t.remove(); }
      b.textContent = ok ? 'Copied' : 'Copy the link'; m.querySelector('output').textContent = ok ? '' : link; if (ok) setTimeout(() => { b.textContent = 'Copy the link'; }, 2500); };
    return; }`;
