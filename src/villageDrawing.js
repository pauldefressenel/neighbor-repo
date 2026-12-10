// The neighbours' village (Village.jsx, and the temporary
// VillageOptionsPage.jsx), drawn with a pen, as SVG
// paths: each line bowed a little and its ends shaken, so nothing is ruled.
// Every drawing takes a seeded random source, so a house looks the same
// from one render to the next. Parts are { d, red?, fill? }.

export function rng(seed) {
  let a = (seed | 0) || 1
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export const hash = (s) => {
  let h = 7
  for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) | 0
  return h
}

const f = (n) => Math.round(n * 10) / 10

// A line through the points, each stretch bowed a little.
export function pen(points, r, wob = 1) {
  let d = `M ${f(points[0][0] + (r() - 0.5) * wob)} ${f(points[0][1] + (r() - 0.5) * wob)}`
  for (let i = 1; i < points.length; i++) {
    const [ax, ay] = points[i - 1]
    const [bx, by] = points[i]
    const len = Math.hypot(bx - ax, by - ay) || 1
    const k = (r() - 0.5) * Math.min(4, len * 0.04) * wob
    const mx = (ax + bx) / 2 - ((by - ay) / len) * k
    const my = (ay + by) / 2 + ((bx - ax) / len) * k
    d += ` Q ${f(mx)} ${f(my)} ${f(bx + (r() - 0.5) * wob)} ${f(by + (r() - 0.5) * wob)}`
  }
  return d
}

// A box, its four sides drawn one after the other, slightly crossing.
export const box = (x, y, w, h, r, wob = 1) =>
  pen([[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y + 1.5]], r, wob)

// A loop drawn a little more than once round, as a quick pen circle is.
export function loop(cx, cy, rx, ry, r, turns = 1.12, bumps = 0.08) {
  const n = Math.max(10, Math.round((rx + ry) / 6))
  const pts = []
  const start = r() * Math.PI * 2
  for (let i = 0; i <= n * turns; i++) {
    const a = start + (i / n) * Math.PI * 2
    const k = 1 + (r() - 0.5) * bumps * 2
    pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k])
  }
  return pen(pts, r, 0.4)
}

// A smooth curve through many points (roads, rivers, the ground).
export function wander(x0, x1, y, amp, r, step = 60) {
  const pts = []
  for (let x = x0; x <= x1 + step / 2; x += step) pts.push([Math.min(x, x1), y + (r() - 0.5) * amp])
  return pen(pts, r, 0.6)
}

// A house standing on `base`: walls, a roof, a door, windows, maybe a
// chimney. Returns its parts and where its door is.
export function house(x, base, w, h, r, { roof = r() < 0.75 ? 'peak' : 'flat', red = r() < 0.3 } = {}) {
  const parts = []
  const top = base - h
  parts.push({ d: pen([[x, base], [x, top], [x + w, top], [x + w, base]], r) })
  if (roof === 'peak') {
    const rh = Math.min(w * 0.45, 26 + r() * 30)
    const peak = [x + w / 2 + (r() - 0.5) * w * 0.1, top - rh]
    parts.push({ d: pen([[x - 7, top + 3], peak, [x + w + 7, top + 3]], r) })
    // Tiles: a few short strokes along the roof.
    for (let i = 0; i < 4; i++) {
      const t = 0.25 + i * 0.17 + r() * 0.05
      const ax = x + (peak[0] - x) * t
      const ay = top + (peak[1] - top) * t
      parts.push({ d: pen([[ax + 4, ay + 2], [ax + 4 + w * 0.18, ay + 2 + r() * 2]], r, 0.5), red, thin: true })
    }
    if (r() < 0.6) {
      const cx = x + w * (0.65 + r() * 0.15)
      const cy = top - rh * (1 - (cx - peak[0]) / (x + w + 7 - peak[0]))
      parts.push({ d: pen([[cx, cy + 2], [cx, cy - 16], [cx + 9, cy - 16], [cx + 9, cy - 2]], r) })
      if (r() < 0.5) parts.push({ d: loop(cx + 6, cy - 26, 5, 3, r, 1.6, 0.3), thin: true })
    }
  } else {
    parts.push({ d: pen([[x - 4, top], [x + w + 4, top], [x + w + 4, top - 7], [x - 4, top - 7], [x - 4, top]], r) })
  }
  const dw = Math.max(16, Math.min(26, w * 0.22))
  const dh = Math.min(h * 0.55, 40)
  const dx = x + w * (r() < 0.5 ? 0.22 : 0.62) - dw / 2 + w * 0.08
  parts.push({ d: pen([[dx, base], [dx, base - dh], [dx + dw, base - dh], [dx + dw, base]], r) })
  if (r() < 0.6) parts.push({ d: pen([[dx, base - dh], [dx + dw / 2, base - dh - 8], [dx + dw, base - dh]], r, 0.5) })
  parts.push({ d: loop(dx + dw - 5, base - dh / 2, 1.2, 1.2, r), thin: true })
  // Windows, a row per floor, avoiding the door.
  const floors = Math.max(1, Math.floor((h - 8) / 46))
  for (let fl = 0; fl < floors; fl++) {
    const wy = base - 46 * fl - (fl === 0 ? 34 : 38)
    const ws = 15
    const n = w > 90 ? 3 : 2
    for (let i = 0; i < n; i++) {
      const wx = x + ((i + 0.5) * w) / n - ws / 2
      if (fl === 0 && wx + ws > dx - 4 && wx < dx + dw + 4) continue
      parts.push({ d: box(wx, wy, ws, ws, r, 0.6) })
      parts.push({ d: pen([[wx + ws / 2, wy], [wx + ws / 2, wy + ws]], r, 0.3) + pen([[wx, wy + ws / 2], [wx + ws, wy + ws / 2]], r, 0.3), thin: true })
    }
  }
  return { parts, door: dx + dw / 2, doorW: dw }
}

export function tree(x, base, size, r) {
  const parts = [{ d: pen([[x - 2, base], [x - 1, base - size * 0.45]], r) + pen([[x + 2, base], [x + 2, base - size * 0.45]], r) }]
  parts.push({ d: loop(x, base - size * 0.72, size * 0.34, size * 0.3, r, 1.2, 0.14) })
  return parts
}

export function lamp(x, base, r) {
  return [
    { d: pen([[x, base], [x, base - 70]], r, 0.4) },
    { d: pen([[x - 6, base - 70], [x + 6, base - 70], [x + 4, base - 80], [x - 4, base - 80], [x - 6, base - 70]], r, 0.4) },
  ]
}

export function bird(x, y, r) {
  return { d: pen([[x - 6, y - 3], [x, y], [x + 6, y - 4]], r, 0.5), thin: true }
}

export function cloud(x, y, w, r) {
  return { d: loop(x, y, w / 2, w / 6, r, 1.05, 0.05), thin: true }
}

// The café: a wide shop front, a striped red awning, a table or two.
export function cafe(x, base, w, h, r) {
  const parts = house(x, base, w, h, r, { roof: 'flat' }).parts.slice(0, 2)
  const ay = base - h * 0.55
  parts.push({ d: pen([[x - 6, ay], [x + w + 6, ay], [x + w + 14, ay + 26], [x - 14, ay + 26], [x - 6, ay]], r) })
  const stripes = Math.round(w / 16)
  for (let i = 1; i < stripes; i++) {
    const t = i / stripes
    parts.push({ d: pen([[x - 6 + (w + 12) * t, ay], [x - 14 + (w + 28) * t, ay + 26]], r, 0.4), red: true })
  }
  parts.push({ d: box(x + 12, ay + 36, w - 24, base - ay - 36, r) })
  for (const tx of [x + w * 0.25, x + w * 0.75]) {
    parts.push({ d: pen([[tx - 14, base - 22], [tx + 14, base - 22]], r, 0.4) + pen([[tx, base - 22], [tx, base]], r, 0.4) })
  }
  return parts
}

// A newspaper kiosk: a column under a little dome, a poster on it.
export function kiosk(x, base, r) {
  return [
    { d: pen([[x - 22, base], [x - 22, base - 90]], r) + pen([[x + 22, base], [x + 22, base - 90]], r) },
    { d: pen([[x - 30, base - 90], [x + 30, base - 90], [x + 24, base - 104], [x - 24, base - 104], [x - 30, base - 90]], r) },
    { d: pen([[x - 20, base - 104], [x, base - 124], [x + 20, base - 104]], r) },
    { d: pen([[x, base - 124], [x, base - 132]], r, 0.3), red: true },
    { d: box(x - 15, base - 80, 30, 40, r, 0.5), red: true },
  ]
}

// The village's entrance sign: a white panel framed in red, as French
// villages have.
export function sign(x, base, w, r) {
  return [
    { d: pen([[x + 10, base], [x + 10, base - 70]], r) + pen([[x + w - 10, base], [x + w - 10, base - 70]], r) },
    { d: box(x, base - 120, w, 54, r, 0.6), red: true, heavy: true },
    { d: box(x + 5, base - 115, w - 10, 44, r, 0.4), red: true, thin: true },
  ]
}

export function fountain(x, base, r) {
  return [
    { d: loop(x, base - 6, 70, 14, r, 1.05, 0.04) },
    { d: pen([[x - 70, base - 6], [x - 70, base + 10]], r) + pen([[x + 70, base - 6], [x + 70, base + 10]], r) + pen([[x - 70, base + 10], [x, base + 22], [x + 70, base + 10]], r) },
    { d: pen([[x - 6, base - 8], [x - 5, base - 50]], r) + pen([[x + 6, base - 8], [x + 5, base - 50]], r) },
    { d: loop(x, base - 52, 24, 6, r, 1.05, 0.05) },
    { d: pen([[x, base - 58], [x - 16, base - 80], [x - 30, base - 60]], r, 0.5) + pen([[x, base - 58], [x + 18, base - 82], [x + 32, base - 58]], r, 0.5), thin: true },
  ]
}

export function bench(x, base, r) {
  return [{ d: pen([[x - 20, base - 12], [x + 20, base - 12]], r, 0.4) + pen([[x - 20, base - 22], [x + 20, base - 22]], r, 0.4) + pen([[x - 16, base], [x - 16, base - 22]], r, 0.4) + pen([[x + 16, base], [x + 16, base - 22]], r, 0.4) }]
}

// A moving box, beside a neighbour who has just arrived.
export function parcel(x, base, r) {
  return [
    { d: box(x, base - 16, 22, 16, r, 0.5) },
    { d: pen([[x, base - 16], [x + 6, base - 21], [x + 16, base - 21], [x + 22, base - 16]], r, 0.4), thin: true },
  ]
}

// A line drawn twice, the second pass a little off the first, as a quick
// pen sketch goes over its lines.
export function sketch(points, r, wob = 1.4) {
  const dx = (r() - 0.5) * 1.6
  const dy = (r() - 0.5) * 1.6
  return [
    { d: pen(points, r, wob) },
    { d: pen(points.map(([x, y]) => [x + dx, y + dy]), r, wob * 1.3), echo: true },
  ]
}

// Short strokes here and there on a wall: bricks or stones showing
// through the plaster.
function bricks(x0, y0, x1, y1, r, parts) {
  for (let k = 0; k < 3; k++) {
    const bx = x0 + r() * (x1 - x0 - 30)
    const by = y0 + r() * (y1 - y0 - 16)
    for (let j = 0; j < 3; j++) {
      const o = j % 2 ? 7 : 0
      parts.push({ d: pen([[bx + o, by + j * 6], [bx + o + 14 + r() * 6, by + j * 6]], r, 0.4), thin: true })
    }
  }
}

// One building of the street, standing on `base`. Its kind sets its roof
// and its manner: 'mansard' (Paris), 'timber' (a half-timbered gable),
// 'stepped' (a Flemish stepped gable), 'flat' (a cornice and a balcony),
// 'cottage' (low, a tiled roof). Returns its parts, its width, where its
// windows are (each to hold a neighbour) and its ground floor's opening.
export function building(x, base, r, { kind, floors, cols, win, ground = 'door' }) {
  const parts = []
  const add = (pts, wob) => parts.push(...sketch(pts, r, wob))
  const G = 112 // the ground floor
  const F = 108 // a floor
  const colW = win.w + 34 + r() * 10
  const bw = Math.round(cols * colW + 34)
  const top = base - G - floors * F
  const lean = (r() - 0.5) * 7
  const at = (y) => ((base - y) / (base - top)) * lean // the lean at a height
  const windows = []

  // Walls.
  add([[x, base], [x + at(top), top]])
  add([[x + bw, base], [x + bw + at(top), top]])
  // The ground floor's ledge.
  add([[x - 4, base - G], [x + bw + 4 + at(base - G), base - G]], 1)
  if (r() < 0.6) bricks(x + 8, top + 20, x + bw - 8, base - G - 10, r, parts)

  const shutters = kind !== 'flat' && r() < 0.7
  const arched = kind === 'mansard' && r() < 0.5
  const balcony = (kind === 'flat' || kind === 'mansard') && r() < 0.8 ? Math.floor(r() * floors) : -1
  for (let fl = 0; fl < floors; fl++) {
    const rowY = base - G - (fl + 1) * F + 16
    if (fl > 0 && r() < 0.5) add([[x + 2 + at(rowY + F - 6), rowY + F - 6], [x + bw - 2 + at(rowY + F - 6), rowY + F - 6]], 0.8)
    for (let c = 0; c < cols; c++) {
      const w = win.w + (r() - 0.5) * 4
      const h = win.h + (r() - 0.5) * 5
      const wx = x + 17 + (c + 0.5) * colW - w / 2 + at(rowY) + (r() - 0.5) * 4
      const wy = rowY + (r() - 0.5) * 4
      if (arched) {
        add([[wx, wy + h], [wx, wy + 12], [wx + 4, wy + 4], [wx + w / 2, wy - 2], [wx + w - 4, wy + 4], [wx + w, wy + 12], [wx + w, wy + h], [wx, wy + h]], 1)
      } else {
        add([[wx, wy], [wx + w, wy], [wx + w, wy + h], [wx, wy + h], [wx, wy + 2]], 1)
      }
      // The sill.
      parts.push({ d: pen([[wx - 6, wy + h + 4], [wx + w + 6, wy + h + 4]], r, 0.8) })
      if (shutters) {
        for (const sx of [wx - 18, wx + w + 3]) {
          parts.push({ d: box(sx, wy + 1, 15, h - 2, r, 0.8) })
          for (let s = 1; s < 6; s++) parts.push({ d: pen([[sx + 2, wy + (s * h) / 6], [sx + 13, wy + (s * h) / 6 + 2]], r, 0.3), thin: true })
        }
      }
      if (fl === balcony) {
        const by = wy + h - 22
        parts.push({ d: pen([[wx - 10, by], [wx + w + 10, by]], r, 0.6) })
        for (let b = 0; b <= 6; b++) {
          const bx = wx - 10 + (b * (w + 20)) / 6
          parts.push({ d: pen([[bx, by], [bx, wy + h + 4]], r, 0.3), thin: true })
        }
      } else if (r() < 0.25) {
        // A flower box.
        parts.push({ d: box(wx + 4, wy + h - 2, w - 8, 9, r, 0.4) })
        for (let p = 0; p < 4; p++) parts.push({ d: loop(wx + 10 + p * ((w - 20) / 3), wy + h - 6, 3.5, 3, r, 1.3, 0.2), red: true, thin: true })
      }
      windows.push({ x: wx, y: wy, w, h, arch: arched })
    }
  }

  // The roof.
  const peakX = x + bw / 2 + at(top)
  const tx = x + at(top)
  if (kind === 'mansard') {
    const rh = 78
    add([[tx - 8, top], [tx + 16, top - rh], [tx + bw - 16, top - rh], [tx + bw + 8, top]])
    add([[tx - 10, top + 4], [tx + bw + 10, top + 4]], 0.6)
    for (let s = 0; s < bw / 14; s++) {
      const sx = tx + 22 + s * 14
      if (sx > tx + bw - 22) break
      parts.push({ d: pen([[sx, top - rh + 8 + r() * 6], [sx - 2, top - 8 - r() * 6]], r, 0.3), thin: true })
    }
    // Dormers, a neighbour in each.
    const dn = Math.max(1, cols - 1)
    for (let k = 0; k < dn; k++) {
      const dw = win.w * 0.8
      const dh = win.h * 0.62
      const dx = tx + ((k + 1) * bw) / (dn + 1) - dw / 2
      const dy = top - rh + 14
      add([[dx - 7, dy + dh + 6], [dx - 7, dy - 4], [dx + dw / 2, dy - 22], [dx + dw + 7, dy - 4], [dx + dw + 7, dy + dh + 6]], 1)
      add([[dx, dy], [dx + dw, dy], [dx + dw, dy + dh], [dx, dy + dh], [dx, dy + 2]], 0.8)
      windows.push({ x: dx, y: dy, w: dw, h: dh, attic: true })
    }
  } else if (kind === 'timber' || kind === 'cottage') {
    const rh = kind === 'cottage' ? bw * 0.42 : bw * 0.55
    add([[tx - 12, top + 6], [peakX, top - rh], [tx + bw + 12, top + 6]])
    // Tiles, in rows.
    for (let row = 1; row < 5; row++) {
      const t = row / 5
      const y = top - rh + rh * t
      const half = (bw / 2 + 10) * t
      parts.push({ d: pen([[peakX - half + 8, y], [peakX + half - 8, y]], r, 0.6), thin: true, red: kind === 'cottage' })
    }
    if (kind === 'timber') {
      // The beams, crossing the walls between the windows.
      for (let fl = 0; fl < floors; fl++) {
        const y0 = base - G - (fl + 1) * F
        const y1 = y0 + F
        add([[x + 4 + at(y0), y0 + 2], [x + bw - 4 + at(y0), y0 + 2]], 0.8)
        for (let c = 0; c <= cols; c++) {
          const bx = x + 17 + c * colW - 8 + at(y0)
          parts.push({ d: pen([[bx - 6, y1 - 4], [bx + 6, y0 + 6]], r, 0.6) })
        }
      }
    }
    // A round attic window in the gable.
    parts.push({ d: loop(peakX, top - rh * 0.42, 9, 9, r, 1.15, 0.06) })
  } else if (kind === 'stepped') {
    const steps = 4
    const sw = bw / (steps * 2 + 1)
    const sh = 26
    const pts = [[tx, top]]
    for (let s = 0; s < steps; s++) pts.push([tx + s * sw, top - (s + 1) * sh], [tx + (s + 1) * sw, top - (s + 1) * sh])
    pts.push([tx + steps * sw, top - (steps + 1) * sh], [tx + (steps + 1) * sw, top - (steps + 1) * sh])
    for (let s = steps - 1; s >= 0; s--) pts.push([tx + bw - (s + 1) * sw, top - (s + 1) * sh], [tx + bw - s * sw, top - (s + 1) * sh])
    pts.push([tx + bw, top])
    add(pts, 0.8)
    const aw = win.w * 0.8
    const ah = win.h * 0.62
    const ax = peakX - aw / 2
    const ay = top - 88
    add([[ax, ay], [ax + aw, ay], [ax + aw, ay + ah], [ax, ay + ah], [ax, ay + 2]], 0.8)
    windows.push({ x: ax, y: ay, w: aw, h: ah, attic: true })
  } else {
    // flat: a cornice with its dentils, pots on the roof.
    add([[tx - 10, top], [tx + bw + 10, top], [tx + bw + 10, top - 14], [tx - 10, top - 14], [tx - 10, top]], 0.8)
    for (let k = tx - 4; k < tx + bw + 6; k += 9) parts.push({ d: pen([[k, top], [k, top + 6]], r, 0.2), thin: true })
  }
  // Chimneys.
  if (kind !== 'stepped' && r() < 0.8) {
    const n = 1 + Math.floor(r() * 2)
    for (let k = 0; k < n; k++) {
      const cx = tx + bw * (0.2 + r() * 0.6)
      const roofY = kind === 'mansard' ? top - 78 : kind === 'flat' ? top - 14 : top - (kind === 'cottage' ? bw * 0.42 : bw * 0.55) * (1 - Math.abs(cx - peakX) / (bw / 2 + 12))
      add([[cx, roofY + 4], [cx, roofY - 30], [cx + 16, roofY - 30], [cx + 16, roofY + 4]], 0.6)
      for (let p = 0; p < 2; p++) parts.push({ d: box(cx + 2 + p * 7, roofY - 38, 5, 8, r, 0.3), thin: true })
      if (r() < 0.5) parts.push({ d: loop(cx + 10, roofY - 52, 7, 4, r, 1.6, 0.3), thin: true }, { d: loop(cx + 20, roofY - 66, 9, 5, r, 1.4, 0.3), thin: true })
    }
  }

  // The ground floor.
  let opening
  if (ground === 'shop' || ground === 'cafe') {
    const sx = x + 18
    const sw = bw - 36
    add([[sx, base], [sx, base - G + 40], [sx + sw, base - G + 40], [sx + sw, base]], 1)
    // The awning.
    const ay = base - G + 20
    add([[sx - 8, ay], [sx + sw + 8, ay], [sx + sw + 18, ay + 30], [sx - 18, ay + 30], [sx - 8, ay]], 0.8)
    const n = Math.round(sw / 16)
    for (let i = 1; i < n; i++) {
      const t = i / n
      parts.push({ d: pen([[sx - 8 + (sw + 16) * t, ay], [sx - 18 + (sw + 36) * t, ay + 30]], r, 0.4), red: ground === 'cafe', thin: ground !== 'cafe' })
    }
    // A sign board above.
    add([[sx + sw * 0.2, base - G + 2], [sx + sw * 0.8, base - G + 2], [sx + sw * 0.8, base - G + 18], [sx + sw * 0.2, base - G + 18], [sx + sw * 0.2, base - G + 4]], 0.5)
    if (ground === 'cafe') {
      for (const tx2 of [sx + sw * 0.3, sx + sw * 0.7]) {
        parts.push({ d: pen([[tx2 - 14, base - 22], [tx2 + 14, base - 22]], r, 0.4) + pen([[tx2, base - 22], [tx2, base]], r, 0.4) })
      }
    } else {
      // Books stood in the window.
      for (let b = 0; b < sw / 9 - 2; b++) parts.push({ d: pen([[sx + 8 + b * 9, base - 6], [sx + 8 + b * 9 + (r() - 0.5) * 4, base - 26 - r() * 12]], r, 0.3), thin: true, red: r() < 0.25 })
      parts.push({ d: pen([[sx + 4, base - 6], [sx + sw - 4, base - 6]], r, 0.3) })
    }
    opening = { x: sx + sw / 2, y: base - G + 10 }
  } else {
    const dw = 46
    const dx = x + (r() < 0.5 ? bw * 0.3 : bw * 0.62) - dw / 2
    const dh = 84
    if (r() < 0.5) {
      add([[dx, base], [dx, base - dh + 18], [dx + 6, base - dh + 4], [dx + dw / 2, base - dh], [dx + dw - 6, base - dh + 4], [dx + dw, base - dh + 18], [dx + dw, base]], 1)
    } else {
      add([[dx, base], [dx, base - dh], [dx + dw, base - dh], [dx + dw, base]], 1)
    }
    parts.push({ d: pen([[dx + dw / 2, base], [dx + dw / 2, base - dh + 10]], r, 0.4), thin: true })
    parts.push({ d: loop(dx + dw / 2 - 5, base - dh / 2, 1.5, 1.5, r) }, { d: loop(dx + dw / 2 + 5, base - dh / 2, 1.5, 1.5, r) })
    // A step.
    parts.push({ d: pen([[dx - 6, base - 1], [dx + dw + 6, base - 1]], r, 0.4) })
    // A ground-floor window beside the door.
    const gx = dx < x + bw / 2 ? dx + dw + 24 : dx - 24 - 40
    if (gx > x + 8 && gx + 40 < x + bw - 8) parts.push({ d: box(gx, base - G + 30, 40, 46, r, 0.8) })
    opening = { x: dx + dw / 2, y: base - dh - 22 }
  }
  return { parts, width: bw, windows, opening, top: top - 140 }
}
