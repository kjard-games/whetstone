// Whetstone stage bridge. ui.web paints shapes, text and controls; the photographic stage and
// knife are pre-rendered PNG plates whose motion and reveal follow the packed stage state.
// Bits: 0..3 phase (0 intro, 1 honing, 2 mirror) · 4..15 u · 16..27 polish.
let lastPhase = -1
let lastStage = -1
let lastU = -1
let lastLine = ''

function applyStage(surface, bits) {
  if (bits === null || bits === undefined) return
  const b = typeof bits === 'bigint' ? bits : BigInt(bits)
  const phase = Number(b & 15n)
  const u = Number((b >> 4n) & 4095n) / 4095
  const p = Number((b >> 16n) & 4095n) / 4095
  if (phase !== lastPhase) {
    lastPhase = phase
    surface.dataset.phase = String(phase)
    const line = ['Rust to Mirror', 'Honing the edge', 'Mirror polish'][phase] || ''
    if (line !== lastLine) { lastLine = line; surface.setAttribute('aria-label', line) }
  }
  if (Math.abs(u - lastU) > 0.0004) {
    lastU = u
    surface.style.setProperty('--u', u.toFixed(4))
  }
  const stage = p >= 0.999 ? 6 : Math.min(6, Math.floor(p * 7))
  if (stage !== lastStage) {
    lastStage = stage
    surface.dataset.stage = String(stage)
  }
}

globalThis.__whetstoneStage = applyStage
