/** Map image for the two furthest dumps: tiles, a route line, and labeled pins. */

const TILE = 256
const OSM = (z, x, y) => `https://tile.openstreetmap.org/${z}/${x}/${y}.png`

export const MAP_WIDTH = 1200
export const MAP_HEIGHT = 1000

function mod(n, m) {
  return ((n % m) + m) % m
}

function project(lat, lng, zoom) {
  const scale = TILE * 2 ** zoom
  const x = ((lng + 180) / 360) * scale
  const clamped = Math.min(Math.max(Math.sin((lat * Math.PI) / 180), -0.9999), 0.9999)
  const y = (0.5 - Math.log((1 + clamped) / (1 - clamped)) / (4 * Math.PI)) * scale
  return { x, y }
}

function unwrapLongitudes(from, to) {
  let lng1 = from.longitude
  let lng2 = to.longitude
  if (Math.abs(lng1 - lng2) > 180) {
    if (lng1 < lng2) lng1 += 360
    else lng2 += 360
  }
  return [
    { ...from, longitude: lng1 },
    { ...to, longitude: lng2 },
  ]
}

function chooseZoom(a, b, width, height) {
  const padX = width * 0.18
  const padY = height * 0.22
  for (let zoom = 15; zoom >= 2; zoom -= 1) {
    const p1 = project(a.latitude, a.longitude, zoom)
    const p2 = project(b.latitude, b.longitude, zoom)
    const fits = Math.abs(p1.x - p2.x) <= width - padX * 2
      && Math.abs(p1.y - p2.y) <= height - padY * 2
    if (fits) return zoom
  }
  return 2
}

function browserCanvas(width, height) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  return canvas
}

function browserLoadImage(url) {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.crossOrigin = 'anonymous'
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error(`Tile failed: ${url}`))
    image.src = url
  })
}

function withTimeout(promise, ms) {
  return Promise.race([
    promise,
    new Promise((_, reject) => {
      setTimeout(() => reject(new Error('timeout')), ms)
    }),
  ])
}

function roundRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2)
  ctx.beginPath()
  ctx.moveTo(x + radius, y)
  ctx.arcTo(x + w, y, x + w, y + h, radius)
  ctx.arcTo(x + w, y + h, x, y + h, radius)
  ctx.arcTo(x, y + h, x, y, radius)
  ctx.arcTo(x, y, x + w, y, radius)
  ctx.closePath()
}

function drawFallback(ctx, width, height, screens) {
  const gradient = ctx.createLinearGradient(0, 0, width, height)
  gradient.addColorStop(0, '#0c2340')
  gradient.addColorStop(1, '#1a6b8a')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, width, height)
  ctx.strokeStyle = 'rgba(255,255,255,0.08)'
  ctx.lineWidth = 1
  for (let i = 1; i < 6; i += 1) {
    ctx.beginPath()
    ctx.moveTo((width / 6) * i, 0)
    ctx.lineTo((width / 6) * i, height)
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(0, (height / 6) * i)
    ctx.lineTo(width, (height / 6) * i)
    ctx.stroke()
  }
  return screens
}

async function drawTiles(ctx, width, height, zoom, originX, originY, loadImage, urlFor) {
  const n = 2 ** zoom
  const x0 = Math.floor(originX / TILE)
  const y0 = Math.floor(originY / TILE)
  const x1 = Math.floor((originX + width) / TILE)
  const y1 = Math.floor((originY + height) / TILE)
  const jobs = []
  for (let tileX = x0; tileX <= x1; tileX += 1) {
    for (let tileY = y0; tileY <= y1; tileY += 1) {
      if (tileY < 0 || tileY >= n) continue
      const wrappedX = mod(tileX, n)
      const url = urlFor(zoom, wrappedX, tileY)
      const dx = tileX * TILE - originX
      const dy = tileY * TILE - originY
      jobs.push(
        withTimeout(loadImage(url), 8000)
          .then((image) => ({ image, dx, dy }))
          .catch(() => null),
      )
    }
  }
  const tiles = await Promise.all(jobs)
  let drawn = 0
  tiles.forEach((tile) => {
    if (!tile) return
    ctx.drawImage(tile.image, tile.dx, tile.dy, TILE, TILE)
    drawn += 1
  })
  return drawn
}

function drawRoute(ctx, screens) {
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.beginPath()
  ctx.moveTo(screens[0].x, screens[0].y)
  ctx.lineTo(screens[1].x, screens[1].y)
  ctx.strokeStyle = 'rgba(255,255,255,0.95)'
  ctx.lineWidth = 16
  ctx.stroke()
  ctx.strokeStyle = '#5b2eea'
  ctx.lineWidth = 8
  ctx.stroke()
}

function drawPin(ctx, x, y, color) {
  ctx.save()
  ctx.translate(x, y)
  ctx.beginPath()
  ctx.moveTo(0, 0)
  ctx.lineTo(-8, -20)
  ctx.lineTo(8, -20)
  ctx.closePath()
  ctx.fillStyle = color
  ctx.fill()
  ctx.beginPath()
  ctx.arc(0, -34, 16, 0, Math.PI * 2)
  ctx.fillStyle = color
  ctx.fill()
  ctx.lineWidth = 4
  ctx.strokeStyle = '#ffffff'
  ctx.stroke()
  ctx.beginPath()
  ctx.arc(0, -34, 5, 0, Math.PI * 2)
  ctx.fillStyle = '#ffffff'
  ctx.fill()
  ctx.restore()
}

function measureLabel(ctx, lines, width) {
  const visible = lines.filter(Boolean)
  if (visible.length === 0) return null
  const nameSize = Math.max(28, Math.round(width * 0.042))
  const citySize = Math.max(22, Math.round(width * 0.03))
  const sizes = [nameSize, citySize].slice(0, visible.length)
  const lineHeight = sizes.map((size) => size + 8)
  ctx.textAlign = 'left'
  ctx.textBaseline = 'top'
  const textWidths = visible.map((line, index) => {
    ctx.font = `${index === 0 ? 700 : 500} ${sizes[index]}px sans-serif`
    return ctx.measureText(line).width
  })
  return {
    visible,
    sizes,
    lineHeight,
    w: Math.min(width * 0.42, Math.max(...textWidths, 40) + 36),
    h: lineHeight.reduce((sum, value) => sum + value, 0) + 22,
  }
}

function overlaps(a, b) {
  return a.x < b.x + b.w + 12 && a.x + a.w + 12 > b.x && a.y < b.y + b.h + 12 && a.y + a.h + 12 > b.y
}

function labelCandidates(pinX, pinY, box, width, height) {
  const margin = 16
  const raw = [
    { x: pinX - box.w / 2, y: pinY - 78 - box.h },
    { x: pinX - box.w / 2, y: pinY + 20 },
    { x: pinX - box.w - 28, y: pinY - box.h / 2 - 16 },
    { x: pinX + 28, y: pinY - box.h / 2 - 16 },
  ]
  return raw.map((spot) => ({
    x: Math.max(margin, Math.min(width - box.w - margin, spot.x)),
    y: Math.max(margin, Math.min(height - box.h - 52, spot.y)),
    w: box.w,
    h: box.h,
    shift: Math.abs(spot.x - Math.max(margin, Math.min(width - box.w - margin, spot.x)))
      + Math.abs(spot.y - Math.max(margin, Math.min(height - box.h - 52, spot.y))),
  }))
}

function placeLabels(screens, boxes, width, height) {
  const placed = []
  screens.forEach((screen, index) => {
    const box = boxes[index]
    if (!box) {
      placed.push(null)
      return
    }
    const other = screens[1 - index]
    let best = null
    let bestScore = -Infinity
    labelCandidates(screen.x, screen.y, box, width, height).forEach((candidate) => {
      const centerX = candidate.x + candidate.w / 2
      const centerY = candidate.y + candidate.h / 2
      let score = Math.hypot(centerX - other.x, centerY - other.y) - candidate.shift * 2
      placed.forEach((previous) => {
        if (previous && overlaps(candidate, previous)) score -= 1000
      })
      if (score > bestScore) {
        bestScore = score
        best = candidate
      }
    })
    placed.push(best)
  })
  return placed
}

function paintLabel(ctx, box, spot) {
  ctx.fillStyle = 'rgba(16, 12, 36, 0.9)'
  roundRect(ctx, spot.x, spot.y, box.w, box.h, 14)
  ctx.fill()
  ctx.textAlign = 'left'
  ctx.textBaseline = 'top'
  let textY = spot.y + 12
  box.visible.forEach((line, index) => {
    ctx.font = `${index === 0 ? 700 : 500} ${box.sizes[index]}px sans-serif`
    ctx.fillStyle = index === 0 ? '#ffffff' : 'rgba(255,255,255,0.82)'
    let shown = line
    while (shown.length > 1 && ctx.measureText(shown).width > box.w - 28) {
      shown = `${shown.slice(0, -2)}…`
    }
    ctx.fillText(shown, spot.x + 16, textY)
    textY += box.lineHeight[index]
  })
}

/**
 * @param {{ name: string, city?: string, latitude: number, longitude: number }} from
 * @param {{ name: string, city?: string, latitude: number, longitude: number }} to
 * @returns {Promise<string>} PNG data URL
 */
export async function renderDumpMap(from, to, options = {}) {
  const width = options.width ?? MAP_WIDTH
  const height = options.height ?? MAP_HEIGHT
  const createCanvas = options.createCanvas ?? browserCanvas
  const loadImage = options.loadImage ?? browserLoadImage
  const toDataURL = options.toDataURL ?? ((canvas) => canvas.toDataURL('image/png'))

  const [west, east] = unwrapLongitudes(from, to)
  const zoom = chooseZoom(west, east, width, height)
  const p1 = project(west.latitude, west.longitude, zoom)
  const p2 = project(east.latitude, east.longitude, zoom)
  const originX = (p1.x + p2.x) / 2 - width / 2
  const originY = (p1.y + p2.y) / 2 - height / 2
  const screens = [
    { x: p1.x - originX, y: p1.y - originY, place: west },
    { x: p2.x - originX, y: p2.y - originY, place: east },
  ]

  const canvas = createCanvas(width, height)
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#d5dde3'
  ctx.fillRect(0, 0, width, height)

  const drawn = await drawTiles(ctx, width, height, zoom, originX, originY, loadImage, OSM)
  const attribution = drawn > 0 ? '© OpenStreetMap' : ''
  if (drawn === 0) drawFallback(ctx, width, height, screens)

  drawRoute(ctx, screens)
  drawPin(ctx, screens[0].x, screens[0].y, '#e23e57')
  drawPin(ctx, screens[1].x, screens[1].y, '#5b2eea')
  const boxes = screens.map((screen) => measureLabel(ctx, [screen.place.name, screen.place.city || ''], width))
  const spots = placeLabels(screens, boxes, width, height)
  spots.forEach((spot, index) => {
    if (spot && boxes[index]) paintLabel(ctx, boxes[index], spot)
  })

  if (attribution) {
    ctx.font = '500 22px sans-serif'
    ctx.textAlign = 'left'
    ctx.textBaseline = 'top'
    const pad = 10
    const textW = ctx.measureText(attribution).width
    ctx.fillStyle = 'rgba(255,255,255,0.88)'
    roundRect(ctx, 12, height - 44, textW + pad * 2, 30, 8)
    ctx.fill()
    ctx.fillStyle = '#243044'
    ctx.fillText(attribution, 12 + pad, height - 40)
  }

  return toDataURL(canvas)
}
