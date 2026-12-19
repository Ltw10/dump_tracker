import {
  REVIEW_TITLE,
  MONTH_SHORT,
  activeDaysNote,
  busiestMonth,
  finaleFacts,
  formatMiles,
  formatReviewDate,
  globeNote,
  homeNotes,
  fewestNote,
  monthNotes,
  paceLine,
  peakNote,
  streakNote,
  wipesNote,
  daysElapsedIn2026,
  themeFor,
  typeBars,
} from './yearReview'

const W = 1080
const H = 1920

function browserCanvas(width, height) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  return canvas
}

function browserLoadImage(url) {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error('Could not load map image'))
    image.src = url
  })
}

function roundRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2)
  ctx.beginPath()
  ctx.moveTo(x + radius, y)
  ctx.arcTo(x + w, y, x + w, y + h, radius)
  ctx.arcTo(x + w, y + h, x, y, radius)
  ctx.arcTo(x, y, x + w, y, radius)
  ctx.closePath()
}

function paintBackground(ctx, theme, width = W, height = H) {
  const gradient = ctx.createLinearGradient(0, 0, width, height)
  gradient.addColorStop(0, theme[0])
  gradient.addColorStop(1, theme[1])
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, width, height)
  ctx.fillStyle = 'rgba(255,255,255,0.06)'
  ctx.beginPath()
  ctx.arc(width - 160, Math.min(180, height * 0.22), 260, 0, Math.PI * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.arc(80, height - Math.min(240, height * 0.2), 320, 0, Math.PI * 2)
  ctx.fill()
}

function drawKicker(ctx, y = 96, width = W) {
  ctx.save()
  ctx.fillStyle = 'rgba(255,255,255,0.78)'
  ctx.font = '700 34px sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'top'
  ctx.letterSpacing = '3px'
  ctx.fillText(REVIEW_TITLE.toUpperCase(), width / 2, y)
  ctx.restore()
}

function toiletMark() {
  const size = 72
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  ctx.font = '60px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText('🚽', size / 2, size / 2 + 2)
  return canvas
}

function drawFooter(ctx, y = H - 120, width = W) {
  const label = 'Dump Tracker'
  const gap = 10
  const icon = toiletMark()
  const iconSize = 54
  ctx.save()
  ctx.font = '600 32px sans-serif'
  ctx.textAlign = 'left'
  ctx.textBaseline = 'middle'
  const labelW = ctx.measureText(label).width
  let x = (width - iconSize - gap - labelW) / 2
  const mid = y + 30
  ctx.drawImage(icon, x, mid - iconSize / 2, iconSize, iconSize)
  x += iconSize + gap
  ctx.fillStyle = 'rgba(255,255,255,0.92)'
  ctx.fillText(label, x, mid + 2)
  ctx.restore()
}

function drawCalendarIcon(ctx, cx, y, label) {
  const w = 176
  const h = 156
  const x = cx - w / 2
  ctx.save()
  ctx.fillStyle = '#ffffff'
  roundRect(ctx, x + 38, y - 16, 18, 34, 8)
  ctx.fill()
  roundRect(ctx, x + w - 56, y - 16, 18, 34, 8)
  ctx.fill()
  roundRect(ctx, x, y, w, h, 24)
  ctx.fill()
  ctx.fillStyle = '#e23e57'
  ctx.beginPath()
  ctx.moveTo(x + 24, y)
  ctx.lineTo(x + w - 24, y)
  ctx.arcTo(x + w, y, x + w, y + 24, 24)
  ctx.lineTo(x + w, y + 46)
  ctx.lineTo(x, y + 46)
  ctx.lineTo(x, y + 24)
  ctx.arcTo(x, y, x + 24, y, 24)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = '#1a2744'
  ctx.font = '800 46px sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(String(label).toUpperCase(), cx, y + 102)
  ctx.restore()
}

function drawCentered(ctx, text, y, font, color = '#ffffff') {
  ctx.font = font
  ctx.fillStyle = color
  ctx.textAlign = 'center'
  ctx.textBaseline = 'top'
  ctx.fillText(text, W / 2, y)
  return y
}

function drawFitted(ctx, text, y, maxWidth, startSize, weight = 800, color = '#ffffff') {
  let size = startSize
  ctx.textAlign = 'center'
  ctx.textBaseline = 'top'
  ctx.fillStyle = color
  do {
    ctx.font = `${weight} ${size}px sans-serif`
    if (ctx.measureText(text).width <= maxWidth || size <= 40) break
    size -= 4
  } while (size > 40)
  ctx.fillText(text, W / 2, y)
  return size
}

function drawCallout(ctx, text, y, maxWidth) {
  const size = 32
  const padX = 24
  const padY = 16
  const inner = maxWidth - padX * 2
  const lines = wrapLines(ctx, text, inner, size)
  const lineH = size + 8
  const boxH = lines.length * lineH + padY * 2 - 4
  ctx.font = `700 ${size}px sans-serif`
  const textW = Math.max(...lines.map((line) => ctx.measureText(line).width), 0)
  const boxW = Math.min(maxWidth, Math.max(textW + padX * 2, 280))
  const x = (W - boxW) / 2
  ctx.save()
  ctx.fillStyle = 'rgba(255,255,255,0.2)'
  roundRect(ctx, x, y, boxW, boxH, 22)
  ctx.fill()
  ctx.strokeStyle = 'rgba(255,255,255,0.6)'
  ctx.lineWidth = 3
  roundRect(ctx, x, y, boxW, boxH, 22)
  ctx.stroke()
  ctx.fillStyle = '#ffffff'
  ctx.font = `700 ${size}px sans-serif`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'top'
  lines.forEach((line, index) => {
    ctx.fillText(line, W / 2, y + padY + index * lineH)
  })
  ctx.restore()
  return y + boxH + 18
}

function wrapLines(ctx, text, maxWidth, size) {
  ctx.font = `700 ${size}px sans-serif`
  const words = String(text).split(' ')
  const lines = []
  let line = ''
  words.forEach((word) => {
    const next = line ? `${line} ${word}` : word
    if (ctx.measureText(next).width > maxWidth && line) {
      lines.push(line)
      line = word
    } else {
      line = next
    }
  })
  if (line) lines.push(line)
  return lines.length ? lines : ['']
}

function drawBars(ctx, items, highlightKey, top, chartHeight) {
  const max = Math.max(...items.map((item) => item.count), 1)
  const count = items.length
  const gap = 22
  const barW = Math.min(110, (W - 160 - gap * (count - 1)) / count)
  const totalW = count * barW + (count - 1) * gap
  const startX = (W - totalW) / 2
  items.forEach((item, index) => {
    const h = Math.max(item.count > 0 ? 12 : 0, (item.count / max) * chartHeight)
    const x = startX + index * (barW + gap)
    const y = top + chartHeight - h
    ctx.fillStyle = item.key === highlightKey ? '#ffffff' : 'rgba(255,255,255,0.38)'
    if (h > 0) {
      roundRect(ctx, x, y, barW, h, 12)
      ctx.fill()
    }
    ctx.fillStyle = '#ffffff'
    ctx.font = '600 28px sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'top'
    ctx.fillText(item.emoji, x + barW / 2, top + chartHeight + 16)
    ctx.font = '700 26px sans-serif'
    ctx.fillText(String(item.count), x + barW / 2, top + chartHeight + 56)
    ctx.font = '600 22px sans-serif'
    ctx.fillStyle = 'rgba(255,255,255,0.8)'
    ctx.fillText(item.label, x + barW / 2, top + chartHeight + 92)
  })
}

function slideContent(slideId, model) {
  const { review, personality, globe, firstName } = model
  const days = daysElapsedIn2026()
  switch (slideId) {
    case 'intro':
      return {
        greeting: firstName ? `Hey, ${firstName}` : 'Hey',
        place: review.first_dump?.location_name || '',
        date: review.first_dump ? formatReviewDate(review.first_dump.date) : '',
        lines: review.first_dump ? [] : ['A year of dumps, in one sitting.'],
      }
    case 'total':
      return {
        stat: review.total.toLocaleString('en-US'),
        title: review.total === 1 ? 'dump' : 'dumps',
        lines: [paceLine(review.total, days), activeDaysNote(review.active_days)].filter(Boolean).map((note) => note.text),
      }
    case 'personality':
      return {
        emoji: personality.emoji,
        title: personality.title,
        lines: [personality.note?.text || personality.blurb],
      }
    case 'home': {
      const top = review.top_locations[0]
      return {
        stat: String(top.count),
        title: top.name,
        lines: [
          ...homeNotes(review).map((note) => note.text),
          `${review.distinct_locations} distinct locations`,
          fewestNote(review)?.text,
        ].filter(Boolean),
      }
    }
    case 'globe':
      return {
        title: 'Dump around the globe',
        stat: formatMiles(globe.miles),
        lines: [
          globeNote().text,
          `Furthest west: ${globe.from.name}${globe.from.city ? `, ${globe.from.city}` : ''}`,
          `Furthest east: ${globe.to.name}${globe.to.city ? `, ${globe.to.city}` : ''}`,
        ],
      }
    case 'months':
      return { title: busiestMonth(review.months).name, lines: monthNotes(review).map((note) => note.text) }
    case 'peak':
      return {
        stat: String(review.busiest_day.count),
        title: formatReviewDate(review.busiest_day.date),
        lines: [peakNote(review).text],
      }
    case 'streak':
      return {
        stat: String(review.longest_streak.days),
        title: 'days in a row',
        lines: [streakNote(review).text],
      }
    case 'wipes':
      return {
        stat: review.wipes.total.toLocaleString('en-US'),
        title: review.wipes.total === 1 ? 'wipe' : 'wipes',
        lines: [wipesNote(review).text],
      }
    case 'finale':
      return {
        emoji: personality.emoji,
        title: personality.title,
        lines: finaleFacts(review, globe).map((fact) => fact.text),
      }
    default:
      return { title: REVIEW_TITLE, lines: [] }
  }
}

export function composeStory(cardCanvas, theme, { kicker = true } = {}) {
  const width = W
  const padX = 72
  const padTop = 72
  const padBottom = 64
  const gap = 40
  const kickerH = kicker ? 48 : 0
  const footerH = 56
  const scale = (width - padX * 2) / cardCanvas.width
  const dw = cardCanvas.width * scale
  const dh = cardCanvas.height * scale
  const height = Math.ceil(padTop + kickerH + (kicker ? gap : 0) + dh + gap + footerH + padBottom)
  const canvas = browserCanvas(width, height)
  const ctx = canvas.getContext('2d')
  paintBackground(ctx, theme, width, height)
  let y = padTop
  if (kicker) {
    drawKicker(ctx, y, width)
    y += kickerH + gap
  }
  ctx.drawImage(cardCanvas, (width - dw) / 2, y, dw, dh)
  drawFooter(ctx, y + dh + gap, width)
  return canvas.toDataURL('image/png')
}

export async function renderShareCard(slideId, model, options = {}) {
  const createCanvas = options.createCanvas ?? browserCanvas
  const loadImage = options.loadImage ?? browserLoadImage
  const toDataURL = options.toDataURL ?? ((canvas) => canvas.toDataURL('image/png'))
  const canvas = createCanvas(W, H)
  const ctx = canvas.getContext('2d')
  const content = slideContent(slideId, model)
  paintBackground(ctx, themeFor(slideId, model.personality))
  if (slideId !== 'intro') drawKicker(ctx)

  const maxText = W - 140
  if (slideId === 'intro' && content.place) {
    drawFitted(ctx, content.greeting, 200, maxText, 48, 700)
    const titleSize = drawFitted(ctx, REVIEW_TITLE, 280, maxText, 96, 800)
    const startedY = 280 + titleSize + 64
    drawCentered(ctx, 'STARTED AT', startedY, '700 36px sans-serif', 'rgba(255,255,255,0.82)')
    const placeSize = drawFitted(ctx, content.place, startedY + 70, maxText, 96, 800)
    drawFitted(ctx, content.date, startedY + 70 + placeSize + 40, maxText, 56, 750)
    drawCentered(ctx, 'FIRST DUMP OF 2026', startedY + 70 + placeSize + 120, '700 34px sans-serif', 'rgba(255,255,255,0.82)')
  } else if (slideId === 'globe' && model.mapUrl) {
    drawFitted(ctx, content.title, 168, maxText, 64, 800)
    drawFitted(ctx, content.stat, 260, maxText, 84, 800)
    let lineY = 380
    content.lines.forEach((line) => {
      lineY = drawCallout(ctx, line, lineY, maxText)
    })
    const image = await loadImage(model.mapUrl)
    const mapX = 64
    const mapY = lineY + 20
    const mapW = W - 128
    const mapH = Math.max(480, H - 170 - mapY)
    ctx.save()
    roundRect(ctx, mapX, mapY, mapW, mapH, 28)
    ctx.clip()
    ctx.drawImage(image, mapX, mapY, mapW, mapH)
    ctx.restore()
  } else if (slideId === 'months') {
    drawCalendarIcon(ctx, W / 2, 188, busiestMonth(model.review.months).short)
    drawFitted(ctx, content.title, 390, maxText, 84, 800)
    let lineY = 510
    const [monthLine, weekdayLine] = content.lines
    if (monthLine) lineY = drawCallout(ctx, monthLine, lineY, maxText)
    const month = busiestMonth(model.review.months)
    const items = model.review.months.map((count, index) => ({
      key: index === month.index ? 'peak' : `m${index}`,
      emoji: MONTH_SHORT[index],
      label: '',
      count,
    }))
    const monthBarsTop = lineY + 24
    const chartHeight = weekdayLine ? 360 : Math.min(480, Math.max(220, 1680 - monthBarsTop))
    drawBars(ctx, items, 'peak', monthBarsTop, chartHeight)
    if (weekdayLine) drawCallout(ctx, weekdayLine, monthBarsTop + chartHeight + 130, maxText)
  } else if (slideId === 'personality') {
    if (content.emoji) drawCentered(ctx, content.emoji, 190, '120px sans-serif')
    drawFitted(ctx, content.title, 340, maxText, 78, 800)
    let lineY = 450
    content.lines.forEach((line) => {
      lineY = drawCallout(ctx, line, lineY, maxText)
    })
    const typeBarsTop = lineY + 24
    drawBars(ctx, typeBars(model.review), model.personality.key, typeBarsTop, Math.min(420, Math.max(220, 1680 - typeBarsTop)))
  } else {
    let y = content.stat ? 280 : 360
    if (content.emoji) {
      drawCentered(ctx, content.emoji, y, '120px sans-serif')
      y += 160
    }
    if (content.stat) {
      const size = drawFitted(ctx, content.stat, y, maxText, 168, 800)
      y += size + 24
    }
    if (content.title) {
      const size = drawFitted(ctx, content.title, y, maxText, content.stat ? 64 : 84, 800)
      y += size + 36
    }
    content.lines.forEach((line) => {
      y = drawCallout(ctx, line, y, maxText)
    })
  }

  drawFooter(ctx)
  return toDataURL(canvas)
}
