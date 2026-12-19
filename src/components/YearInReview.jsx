import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { toCanvas } from 'html-to-image'
import { supabase } from '../supabase'
import { renderDumpMap } from '../utils/dumpMap'
import { composeStory, renderShareCard } from '../utils/shareCard'
import {
  REVIEW_TITLE,
  MONTH_SHORT,
  WEEKDAY_NAMES,
  buildSlides,
  buildYearReview,
  fillMissingCoordinates,
  busiestMonth,
  cityFromAddress,
  daysElapsedIn2026,
  activeDaysNote,
  finaleFacts,
  formatMiles,
  formatReviewDate,
  globeNote,
  homeNotes,
  fewestNote,
  monthNotes,
  orderWestToEast,
  paceLine,
  peakNote,
  streakNote,
  wipesNote,
  personalityFrom,
  furthestPair,
  resolveCity,
  reviewWindow,
  themeFor,
  typeBars,
} from '../utils/yearReview'
import './YearInReview.css'

async function fetchAll(queryFactory) {
  const pageSize = 1000
  const rows = []
  for (let from = 0; ; from += pageSize) {
    const { data, error } = await queryFactory().range(from, from + pageSize - 1)
    if (error) throw error
    rows.push(...(data || []))
    if (!data || data.length < pageSize) break
  }
  return rows
}

function sleep(ms) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms)
  })
}

function isHandheld() {
  const ua = navigator.userAgent || ''
  if (/Android|iPhone|iPad|iPod/i.test(ua)) return true
  return navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1
}

async function captureReviewSlide(props) {
  const live = document.querySelector('.review-body .review-slide')
  const width = Math.max(320, Math.round(live?.getBoundingClientRect().width || 640))
  const host = document.createElement('div')
  host.className = 'review-export'
  host.style.width = `${width}px`
  const theme = themeFor(props.slideId, props.personality)
  document.body.appendChild(host)
  const root = createRoot(host)
  root.render(
    <CaptureContext.Provider value={true}>
      <div
        className="review-shell review-export-shell"
        style={{ background: `linear-gradient(160deg, ${theme[0]}, ${theme[1]})` }}
      >
        <Slide {...props} />
      </div>
    </CaptureContext.Provider>
  )
  try {
    await new Promise((resolve) => {
      requestAnimationFrame(() => requestAnimationFrame(resolve))
    })
    if (document.fonts?.ready) await document.fonts.ready
    const target = host.querySelector('.review-slide')
    if (!target) throw new Error('Could not draw the card')
    await Promise.all([...target.querySelectorAll('img')].map((img) => (
      img.decode ? img.decode().catch(() => {}) : Promise.resolve()
    )))
    return await toCanvas(target, { pixelRatio: 2, skipFonts: true })
  } finally {
    root.unmount()
    host.remove()
  }
}

function downloadBlob(blob, name) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = name
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1500)
}

function YearInReview({ user, onBack }) {
  const [loading, setLoading] = useState(true)
  const [progress, setProgress] = useState(0.08)
  const [error, setError] = useState('')
  const [review, setReview] = useState(null)
  const [firstName, setFirstName] = useState('')
  const [cities, setCities] = useState(null)
  const [mapUrl, setMapUrl] = useState('')
  const [index, setIndex] = useState(0)
  const [saving, setSaving] = useState(false)
  const [shareError, setShareError] = useState('')
  const touchStart = useRef(null)

  useEffect(() => {
    let cancelled = false
    let creep = 0.08
    const timer = setInterval(() => {
      creep = Math.min(creep + 0.015, 0.28)
      if (!cancelled) setProgress((current) => Math.max(current, creep))
    }, 250)
    async function load() {
      try {
        setLoading(true)
        setProgress(0.08)
        setError('')
        const { start, end } = reviewWindow()
        const [entries, locations, profileResult] = await Promise.all([
          fetchAll(() => supabase
            .from('dt_entries')
            .select('created_at, location_id, ghost_wipe, messy_dump, classic_dump, liquid_dump, explosive_dump, wipes')
            .eq('user_id', user.id)
            .gte('created_at', start)
            .lt('created_at', end)
            .order('created_at', { ascending: true })),
          fetchAll(() => supabase
            .from('dt_locations')
            .select('id, location_name, address, latitude, longitude')
            .eq('user_id', user.id)
            .order('id', { ascending: true })),
          supabase.from('dt_users').select('first_name').eq('id', user.id).maybeSingle(),
        ])
        if (profileResult.error) throw profileResult.error
        if (cancelled) return
        clearInterval(timer)
        const built = buildYearReview(entries, locations)
        if (!built.ungeocoded?.length && !cancelled) setProgress(1)
        const review = await fillMissingCoordinates(built, ({ done, total }) => {
          if (cancelled || !total) return
          setProgress(0.3 + (0.7 * done) / total)
        })
        if (cancelled) return
        setProgress(1)
        setReview(review)
        const name = (profileResult.data?.first_name || user.user_metadata?.first_name || '').trim()
        setFirstName(name)
      } catch (err) {
        console.error(err)
        if (!cancelled) setError(err.message || 'Could not load your year.')
      } finally {
        clearInterval(timer)
        if (!cancelled) setLoading(false)
      }
    }
    load()
    return () => {
      cancelled = true
      clearInterval(timer)
    }
  }, [user.id, user.user_metadata?.first_name])

  const pair = useMemo(() => {
    if (!review) return null
    return orderWestToEast(furthestPair(review.places))
  }, [review])

  const globe = useMemo(() => {
    if (!pair) return null
    return {
      miles: pair.miles,
      from: {
        ...pair.from,
        city: cities?.from || cityFromAddress(pair.from.address),
      },
      to: {
        ...pair.to,
        city: cities?.to || cityFromAddress(pair.to.address),
      },
    }
  }, [pair, cities])

  const personality = useMemo(() => (review ? personalityFrom(review) : null), [review])
  const slides = useMemo(() => (review && review.total > 0 ? buildSlides(review, globe) : []), [review, globe])
  const slide = slides[index] || slides[0]

  useEffect(() => {
    if (!pair) return undefined
    let cancelled = false
    async function enrich() {
      const fromCity = await resolveCity(pair.from)
      await sleep(1100)
      if (cancelled) return
      const toCity = await resolveCity(pair.to)
      if (cancelled) return
      setCities({ from: fromCity, to: toCity })
    }
    enrich()
    return () => {
      cancelled = true
    }
  }, [pair])

  useEffect(() => {
    if (!globe) return undefined
    let cancelled = false
    async function draw() {
      try {
        const url = await renderDumpMap(globe.from, globe.to)
        if (!cancelled) setMapUrl(url)
      } catch (err) {
        console.error(err)
      }
    }
    draw()
    return () => {
      cancelled = true
    }
  }, [globe])

  useEffect(() => {
    function onKey(event) {
      if (event.key === 'ArrowRight') setIndex((current) => Math.min(current + 1, Math.max(slides.length - 1, 0)))
      if (event.key === 'ArrowLeft') setIndex((current) => Math.max(current - 1, 0))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [slides.length])

  useEffect(() => {
    if (index > slides.length - 1) setIndex(0)
  }, [index, slides.length])

  async function handleSave() {
    if (!slide || saving) return
    setSaving(true)
    setShareError('')
    try {
      let cardMap = mapUrl
      if (slide.id === 'globe' && globe && !cardMap) {
        cardMap = await renderDumpMap(globe.from, globe.to)
        setMapUrl(cardMap)
      }
      let dataUrl
      try {
        const cardCanvas = await captureReviewSlide({
          slideId: slide.id,
          review,
          personality,
          globe,
          firstName,
          mapUrl: cardMap,
        })
        dataUrl = composeStory(cardCanvas, themeFor(slide.id, personality), { kicker: slide.id !== 'intro' })
      } catch (captureError) {
        console.error(captureError)
        dataUrl = await renderShareCard(slide.id, {
          review,
          personality,
          globe,
          firstName,
          mapUrl: cardMap,
        })
      }
      const blob = await (await fetch(dataUrl)).blob()
      const file = new File([blob], `2026-dump-in-review-${slide.id}.png`, { type: 'image/png' })
      if (isHandheld() && navigator.canShare?.({ files: [file] })) {
        try {
          await navigator.share({ files: [file], title: REVIEW_TITLE })
          return
        } catch (err) {
          if (err?.name === 'AbortError') return
        }
      }
      downloadBlob(blob, file.name)
    } catch (err) {
      console.error(err)
      setShareError('Could not save the image. Try again.')
    } finally {
      setSaving(false)
    }
  }

  function onTouchStart(event) {
    touchStart.current = event.changedTouches[0].clientX
  }

  function onTouchEnd(event) {
    if (touchStart.current == null) return
    const delta = event.changedTouches[0].clientX - touchStart.current
    touchStart.current = null
    if (delta <= -50) setIndex((current) => Math.min(current + 1, slides.length - 1))
    else if (delta >= 50) setIndex((current) => Math.max(current - 1, 0))
  }

  if (loading) {
    const percent = Math.round(Math.min(1, progress) * 100)
    return (
      <div className="review-shell review-shell-plain">
        <div className="review-loading">
          <p className="review-loading-title">Loading your year...</p>
          <div
            className="review-loading-track"
            role="progressbar"
            aria-valuenow={percent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Loading your year"
          >
            <div className="review-loading-fill" style={{ width: `${percent}%` }} />
          </div>
        </div>
      </div>
    )
  }

  if (error || !review || review.total === 0) {
    return (
      <div className="review-shell review-shell-plain">
        <header className="review-header">
          <button type="button" className="back-button" onClick={onBack}>← Back</button>
          <h1>{REVIEW_TITLE}</h1>
          <div className="review-header-spacer" />
        </header>
        <div className="review-empty">
          <div className="review-empty-icon">{error ? '⚠️' : '🚽'}</div>
          <p>{error || 'No dumps logged in 2026 yet. The recap will be here once you do.'}</p>
        </div>
      </div>
    )
  }

  const theme = themeFor(slide.id, personality)

  return (
    <div
      className="review-shell"
      style={{ background: `linear-gradient(160deg, ${theme[0]}, ${theme[1]})` }}
    >
      <div className="review-stage" aria-hidden="true">
        <span className="review-orb review-orb-a" />
        <span className="review-orb review-orb-b" />
        <span className="review-orb review-orb-c" />
      </div>
      <div className="review-progress" aria-hidden="true">
        {slides.map((item, itemIndex) => (
          <span
            key={item.id}
            className={itemIndex <= index ? 'review-progress-on' : 'review-progress-off'}
          />
        ))}
      </div>
      <header className="review-top">
        <button type="button" className="review-text-button" onClick={onBack}>← Back</button>
        <p className="review-kicker">{REVIEW_TITLE}</p>
        <span className="review-count">{index + 1}/{slides.length}</span>
      </header>
      <div
        className="review-body"
        aria-live="polite"
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        <Slide
          key={slide.id}
          slideId={slide.id}
          review={review}
          personality={personality}
          globe={globe}
          firstName={firstName}
          mapUrl={mapUrl}
        />
      </div>
      {shareError && <p className="review-share-error">{shareError}</p>}
      <footer className="review-controls">
        <button
          type="button"
          className="review-text-button"
          onClick={() => setIndex((current) => Math.max(current - 1, 0))}
          disabled={index === 0}
        >
          Prev
        </button>
        <button type="button" className="review-save" onClick={handleSave} disabled={saving}>
          {saving ? 'Saving…' : 'Save image'}
        </button>
        {index === slides.length - 1 ? (
          <button type="button" className="review-text-button" onClick={onBack}>Done</button>
        ) : (
          <button
            type="button"
            className="review-text-button"
            onClick={() => setIndex((current) => Math.min(current + 1, slides.length - 1))}
          >
            Next
          </button>
        )}
      </footer>
    </div>
  )
}

const CaptureContext = createContext(false)

function motionOn() {
  return typeof window !== 'undefined'
    && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function useStill() {
  return useContext(CaptureContext) || !motionOn()
}

function useCountUp(target) {
  const still = useStill()
  const [value, setValue] = useState(() => (still ? target : 0))
  useEffect(() => {
    if (still) {
      setValue(target)
      return undefined
    }
    let frame
    const start = performance.now()
    const duration = 900
    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration)
      const eased = 1 - (1 - t) ** 3
      setValue(Math.round(target * eased))
      if (t < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [target, still])
  return value
}

function AnimatedNumber({ value, className }) {
  const shown = useCountUp(Number(value) || 0)
  return <p className={className}>{shown.toLocaleString('en-US')}</p>
}

function GrowBar({ height, hot, delay = 0 }) {
  const still = useStill()
  const [grown, setGrown] = useState(() => still)
  useEffect(() => {
    if (still) {
      setGrown(true)
      return undefined
    }
    const id = requestAnimationFrame(() => setGrown(true))
    return () => cancelAnimationFrame(id)
  }, [height, still])
  return (
    <div
      className={hot ? 'review-bar review-bar-hot' : 'review-bar'}
      style={{ height: grown ? height : '0%', transitionDelay: `${delay}ms` }}
    />
  )
}

function PercentRing({ percent }) {
  const still = useStill()
  const [drawn, setDrawn] = useState(() => still)
  useEffect(() => {
    if (still) {
      setDrawn(true)
      return undefined
    }
    const id = requestAnimationFrame(() => setDrawn(true))
    return () => cancelAnimationFrame(id)
  }, [percent, still])
  const radius = 36
  const circumference = 2 * Math.PI * radius
  const safe = Math.min(100, Math.max(0, percent))
  const offset = drawn ? circumference - (safe / 100) * circumference : circumference
  return (
    <svg className="review-ring" viewBox="0 0 100 100" aria-hidden="true">
      <circle
        className="review-ring-track"
        cx="50"
        cy="50"
        r={radius}
        fill="none"
        stroke="rgba(255,255,255,0.25)"
        strokeWidth="8"
      />
      <circle
        className="review-ring-value"
        cx="50"
        cy="50"
        r={radius}
        fill="none"
        stroke="#ffffff"
        strokeWidth="8"
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        transform="rotate(-90 50 50)"
      />
      <text x="50" y="56" textAnchor="middle" fill="#ffffff" fontSize="18" fontWeight="800" className="review-ring-label">{safe}%</text>
    </svg>
  )
}

function TypeDonut({ bars, hotKey, emoji }) {
  const total = bars.reduce((sum, bar) => sum + bar.count, 0)
  let cursor = 0
  const stops = total === 0
    ? ['rgba(255,255,255,0.25) 0deg 360deg']
    : bars.map((bar) => {
      const start = cursor
      const sweep = (bar.count / total) * 360
      cursor += sweep
      const color = bar.key === hotKey ? '#ffffff' : 'rgba(255,255,255,0.32)'
      return `${color} ${start}deg ${cursor}deg`
    })
  return (
    <div className="type-donut" style={{ background: `conic-gradient(${stops.join(', ')})` }} aria-hidden="true">
      <div className="type-donut-hole">{emoji}</div>
    </div>
  )
}

function Callout({ note, delay = 650, typed = true }) {
  const still = useStill()
  if (!note) return null
  const rest = note.rest || ''
  const joiner = rest && /^[,.]/.test(rest) ? '' : (rest ? ' ' : '')
  if (!typed || still) {
    return (
      <p className="review-callout">
        <strong>{note.lead}</strong>{joiner}{rest}
      </p>
    )
  }
  return (
    <TypedText
      as="p"
      className="review-callout"
      text={`${note.lead}${joiner}${rest}`}
      leadLength={note.lead.length}
      delay={delay}
    />
  )
}

const BEAT_MS = 2800
const READ_PAUSE = 1100

function noteText(note) {
  if (!note) return ''
  const rest = note.rest || ''
  const joiner = rest && /^[,.]/.test(rest) ? '' : (rest ? ' ' : '')
  return `${note.lead}${joiner}${rest}`
}

function endsAt(delay, text) {
  return delay + (text?.length || 0) * TYPE_MS
}

function chainEnds(ends) {
  const times = [0]
  ends.slice(0, -1).forEach((end, index) => {
    const gap = end + READ_PAUSE
    const wait = index === 0 ? Math.max(gap, BEAT_MS) : gap
    times.push(times[index] + wait)
  })
  return times
}

function placeEnd(place, role) {
  const nameDelay = 520 + (role ? role.length * TYPE_MS + 160 : 0)
  const cityDelay = nameDelay + place.name.length * TYPE_MS + 140
  if (place.city) return endsAt(cityDelay, place.city)
  return endsAt(nameDelay, place.name)
}

function slideEnds(slideId, review, globe, personality, firstName) {
  if (slideId === 'intro') {
    const greeting = firstName ? `Hey, ${firstName}` : 'Hey'
    const place = review.first_dump?.location_name || ''
    const ends = [endsAt(420 + greeting.length * TYPE_MS + 220, REVIEW_TITLE)]
    if (review.first_dump) {
      ends.push(endsAt(650 + 'Started at'.length * TYPE_MS + 200, place))
      ends.push(endsAt(420 + 'First dump'.length * TYPE_MS + 160, 'of 2026'))
    }
    return ends
  }
  if (slideId === 'total') {
    const word = review.total === 1 ? 'dump' : 'dumps'
    return [
      endsAt(520, word),
      endsAt(650, noteText(paceLine(review.total, daysElapsedIn2026()))),
      endsAt(650, noteText(activeDaysNote(review.active_days))),
    ]
  }
  if (slideId === 'personality') {
    return [
      endsAt(420, personality.title),
      endsAt(650, noteText(personality.note)),
      endsAt(280 + 4 * 90, 'Classic'),
    ]
  }
  if (slideId === 'home') {
    const top = review.top_locations[0]
    const captionAt = typeAfter('Top spot') + top.name.length * TYPE_MS + 180
    const ends = [endsAt(captionAt, 'dumps here')]
    homeNotes(review).forEach((note) => ends.push(endsAt(650, noteText(note))))
    ends.push(endsAt(420, 'distinct locations'))
    const fewest = fewestNote(review)
    if (fewest) ends.push(endsAt(650, noteText(fewest)))
    return ends
  }
  if (slideId === 'globe') {
    const miles = formatMiles(globe.miles)
    return [
      endsAt(typeAfter('Dump around the globe'), miles),
      endsAt(650, noteText(globeNote())),
      Math.max(placeEnd(globe.from, 'Furthest west'), placeEnd(globe.to, 'Furthest east')),
      endsAt(200, 'Drawing the map…'),
    ]
  }
  if (slideId === 'months') {
    const notes = monthNotes(review)
    const ends = [
      endsAt(typeAfter('Busiest month'), busiestMonth(review.months).name),
      1150,
      endsAt(480, 'Dumps each month'),
    ]
    if (review.favorite_weekday) {
      ends.push(700)
      ends.push(1150)
    }
    return ends
  }
  if (slideId === 'peak') {
    return [
      endsAt(typeAfter('Biggest day'), formatReviewDate(review.busiest_day.date)),
      endsAt(650, noteText(peakNote(review))),
    ]
  }
  if (slideId === 'streak') {
    return [
      endsAt(typeAfter('Longest streak'), 'days in a row'),
      endsAt(650, noteText(streakNote(review))),
    ]
  }
  if (slideId === 'wipes') {
    const word = review.wipes.total === 1 ? 'wipe' : 'wipes'
    return [endsAt(520, word), endsAt(650, noteText(wipesNote(review)))]
  }
  const ends = [endsAt(420, personality.title)]
  finaleFacts(review, globe).forEach((fact) => ends.push(endsAt(420, noteText(fact))))
  return ends
}

function useShownCount(schedule) {
  const still = useStill()
  const total = schedule.length
  const key = schedule.join(',')
  const [shown, setShown] = useState(() => (still ? total : 1))
  useEffect(() => {
    if (still) {
      setShown(total)
      return undefined
    }
    setShown(1)
    const timers = []
    schedule.forEach((at, index) => {
      if (index === 0) return
      timers.push(window.setTimeout(() => setShown(index + 1), at))
    })
    return () => timers.forEach((id) => window.clearTimeout(id))
  }, [key, total, still])
  return shown
}

function Beat({ on, fade = false, children }) {
  if (!on) return null
  if (!fade) return <div className="review-beat">{children}</div>
  return (
    <div className="review-fade">
      <div className="review-fade-inner">{children}</div>
    </div>
  )
}

const TYPE_MS = 48

function typeAfter(text, gap = 200, start = 420) {
  return start + text.length * TYPE_MS + gap
}

function TypedText({ text, active = true, delay = 0, className = '', as: Tag = 'span', leadLength = 0 }) {
  const reduce = useStill()
  const [count, setCount] = useState(() => (reduce ? text.length : 0))
  useEffect(() => {
    if (reduce) {
      setCount(text.length)
      return undefined
    }
    if (!active) {
      setCount(0)
      return undefined
    }
    setCount(0)
    let interval
    const start = window.setTimeout(() => {
      let next = 0
      interval = window.setInterval(() => {
        next += 1
        setCount(next)
        if (next >= text.length) window.clearInterval(interval)
      }, TYPE_MS)
    }, delay)
    return () => {
      window.clearTimeout(start)
      if (interval) window.clearInterval(interval)
    }
  }, [text, active, delay, reduce])
  if (reduce) {
    const body = leadLength > 0
      ? <><strong>{text.slice(0, leadLength)}</strong>{text.slice(leadLength)}</>
      : text
    return <Tag className={className} aria-label={text}>{body}</Tag>
  }
  const done = count >= text.length
  const live = text.slice(0, count)
  const shown = leadLength > 0
    ? <><strong>{live.slice(0, leadLength)}</strong>{live.slice(leadLength)}</>
    : live
  const reserved = leadLength > 0
    ? <><strong>{text.slice(0, leadLength)}</strong>{text.slice(leadLength)}</>
    : text
  return (
    <Tag className={`typed ${className}`.trim()} aria-label={text}>
      <span className="typed-sizer" aria-hidden="true">{reserved}</span>
      <span className="typed-live" aria-hidden="true">
        {shown}
        {active && !done && <span className="type-caret" />}
      </span>
    </Tag>
  )
}

function Slide({ slideId, review, personality, globe, firstName, mapUrl }) {
  const days = daysElapsedIn2026()
  const shown = useShownCount(chainEnds(slideEnds(slideId, review, globe, personality, firstName)))
  if (slideId === 'intro') {
    const start = review.first_dump
    const [, monthNumber, dayNumber] = start ? start.date.split('-') : []
    const greeting = firstName ? `Hey, ${firstName}` : 'Hey'
    const place = start?.location_name || ''
    return (
      <div className="review-slide">
        <Beat on={shown >= 1}>
          <TypedText as="p" className="review-eyebrow" text={greeting} active={shown >= 1} delay={420} />
          <TypedText
            as="h2"
            className="review-title review-title-hero"
            text={REVIEW_TITLE}
            active={shown >= 1}
            delay={420 + greeting.length * TYPE_MS + 220}
          />
        </Beat>
        {start && (
          <Beat fade on={shown >= 2}>
            <div className="start-card">
              <div className="start-pin" aria-hidden="true"><span /></div>
              <TypedText as="p" className="review-eyebrow" text="Started at" active={shown >= 2} delay={650} />
              <TypedText
                as="p"
                className="start-place"
                text={place}
                active={shown >= 2}
                delay={650 + 'Started at'.length * TYPE_MS + 200}
              />
              {shown >= 3 && (
                <div className="review-fade">
                <div className="review-fade-inner">
                <div className="start-when">
                  <div className="peak-card" aria-hidden="true">
                    <span>{MONTH_SHORT[Number(monthNumber) - 1]}</span>
                    <strong>{Number(dayNumber)}</strong>
                  </div>
                  <p className="start-when-label">
                    <TypedText text="First dump" active={shown >= 3} delay={420} />
                    <TypedText
                      className="start-when-year"
                      text="of 2026"
                      active={shown >= 3}
                      delay={420 + 'First dump'.length * TYPE_MS + 160}
                    />
                  </p>
                </div>
                </div>
                </div>
              )}
            </div>
          </Beat>
        )}
      </div>
    )
  }
  if (slideId === 'total') {
    return (
      <div className="review-slide">
        <Beat on={shown >= 1}>
          <div className="burst-wrap">
            <div className="burst" aria-hidden="true" />
            <AnimatedNumber value={review.total} className="review-stat" />
          </div>
          <TypedText as="h2" className="review-title" text={review.total === 1 ? 'dump' : 'dumps'} delay={520} />
        </Beat>
        <Beat fade on={shown >= 2}><Callout note={paceLine(review.total, days)} /></Beat>
        <Beat fade on={shown >= 3}><Callout note={activeDaysNote(review.active_days)} /></Beat>
      </div>
    )
  }
  if (slideId === 'personality') {
    const bars = typeBars(review)
    const max = Math.max(...bars.map((bar) => bar.count), 1)
    return (
      <div className="review-slide">
        <Beat on={shown >= 1}>
          <TypeDonut bars={bars} hotKey={personality.key} emoji={personality.emoji} />
          <TypedText as="h2" className="review-title" text={personality.title} delay={420} />
        </Beat>
        <Beat fade on={shown >= 2}><Callout note={personality.note} /></Beat>
        <Beat fade on={shown >= 3}>
        <div className="review-bars" aria-hidden="true">
          {bars.map((bar, barIndex) => (
            <div key={bar.key} className="review-bar-col">
              <div className="review-bar-track">
                <GrowBar
                  hot={bar.key === personality.key}
                  delay={barIndex * 70}
                  height={`${Math.max(bar.count > 0 ? 8 : 0, (bar.count / max) * 100)}%`}
                />
              </div>
              <span className="review-bar-emoji">{bar.emoji}</span>
              <span className="review-bar-count">{bar.count}</span>
              <TypedText className="review-bar-label" text={bar.label} delay={280 + barIndex * 90} />
            </div>
          ))}
        </div>
        </Beat>
      </div>
    )
  }
  if (slideId === 'home') {
    const top = review.top_locations[0]
    const pct = Math.round((top.count / review.total) * 100)
    const notes = homeNotes(review)
    const fewest = fewestNote(review)
    return (
      <div className="review-slide">
        <Beat on={shown >= 1}>
          <TypedText as="p" className="review-eyebrow" text="Top spot" delay={420} />
          <TypedText as="h2" className="review-title" text={top.name} delay={typeAfter('Top spot')} />
          <div className="home-row">
            <PercentRing percent={pct} />
            <div>
              <AnimatedNumber value={top.count} className="review-stat review-stat-small" />
              <TypedText as="p" className="review-stat-caption" text="dumps here" delay={typeAfter('Top spot') + top.name.length * TYPE_MS + 180} />
            </div>
          </div>
        </Beat>
        {notes.map((note, noteIndex) => (
          <Beat fade key={note.lead} on={shown >= noteIndex + 2}>
            <Callout note={note} />
          </Beat>
        ))}
        <Beat fade on={shown >= notes.length + 2}>
          <div className="home-distinct">
            <AnimatedNumber value={review.distinct_locations} className="review-stat review-stat-small" />
            <TypedText as="p" className="review-stat-caption" text="distinct locations" delay={420} />
          </div>
        </Beat>
        {fewest && (
          <Beat fade on={shown >= notes.length + 3}>
            <Callout note={fewest} />
          </Beat>
        )}
      </div>
    )
  }
  if (slideId === 'globe') {
    return (
      <div className="review-slide review-slide-globe">
        <Beat on={shown >= 1}>
          <TypedText as="h2" className="review-title" text="Dump around the globe" delay={420} />
          <TypedText as="p" className="review-stat review-stat-small" text={formatMiles(globe.miles)} delay={typeAfter('Dump around the globe')} />
        </Beat>
        <Beat fade on={shown >= 2}><Callout note={globeNote()} /></Beat>
        <Beat fade on={shown >= 3}>
          <div className="globe-places">
            <PlaceCard place={globe.from} role="Furthest west" />
            <PlaceCard place={globe.to} role="Furthest east" />
          </div>
        </Beat>
        <Beat fade on={shown >= 4}>
        {mapUrl ? (
          <div className="review-map-frame">
            <img
              className="review-map"
              src={mapUrl}
              alt={`Map from ${globe.from.name}${globe.from.city ? ` in ${globe.from.city}` : ''} to ${globe.to.name}${globe.to.city ? ` in ${globe.to.city}` : ''}`}
            />
          </div>
        ) : (
          <div className="review-map-loading">
            <span className="map-spinner" aria-hidden="true" />
            <TypedText text="Drawing the map…" delay={200} />
          </div>
        )}
        </Beat>
      </div>
    )
  }
  if (slideId === 'months') {
    const month = busiestMonth(review.months)
    const notes = monthNotes(review)
    const max = Math.max(...review.months, 1)
    return (
      <div className="review-slide">
        <Beat on={shown >= 1}>
          <TypedText as="p" className="review-eyebrow" text="Busiest month" delay={420} />
          <div className="month-icon" aria-hidden="true">
            <span /><span />
            <strong>{month.short}</strong>
          </div>
          <TypedText as="h2" className="review-title" text={month.name} delay={typeAfter('Busiest month')} />
        </Beat>
        <Beat fade on={shown >= 2}><Callout note={notes[0]} typed={false} /></Beat>
        <Beat fade on={shown >= 3}>
        <TypedText as="p" className="review-chart-label" text="Dumps each month" delay={480} />
        <div className="review-months" aria-hidden="true">
          {review.months.map((count, monthIndex) => (
            <div key={MONTH_SHORT[monthIndex]} className="review-month-col">
              <div className="review-bar-track">
                <GrowBar
                  hot={monthIndex === month.index}
                  delay={monthIndex * 45}
                  height={`${(count / max) * 100}%`}
                />
              </div>
              <span className="review-month-label">{MONTH_SHORT[monthIndex][0]}</span>
            </div>
          ))}
        </div>
        </Beat>
        {review.favorite_weekday && (
          <Beat fade on={shown >= 4}>
          <div className="review-week" aria-label={`${review.favorite_weekday.name} was the weekday you dumped most often`}>
            {WEEKDAY_NAMES.map((name, dayIndex) => (
              <span
                key={name}
                className={dayIndex === review.favorite_weekday.index ? 'review-week-on' : ''}
                style={{ animationDelay: `${dayIndex * 50}ms` }}
              >
                {name.slice(0, 1)}
              </span>
            ))}
          </div>
          </Beat>
        )}
        {notes[1] && <Beat fade on={shown >= 5}><Callout note={notes[1]} typed={false} /></Beat>}
      </div>
    )
  }
  if (slideId === 'peak') {
    const [, monthNumber, dayNumber] = review.busiest_day.date.split('-')
    return (
      <div className="review-slide">
        <Beat on={shown >= 1}>
          <TypedText as="p" className="review-eyebrow" text="Biggest day" delay={420} />
          <div className="peak-card" aria-hidden="true">
            <span>{MONTH_SHORT[Number(monthNumber) - 1]}</span>
            <strong>{Number(dayNumber)}</strong>
          </div>
          <AnimatedNumber value={review.busiest_day.count} className="review-stat" />
          <TypedText as="h2" className="review-title" text={formatReviewDate(review.busiest_day.date)} delay={typeAfter('Biggest day')} />
        </Beat>
        <Beat fade on={shown >= 2}><Callout note={peakNote(review)} /></Beat>
      </div>
    )
  }
  if (slideId === 'streak') {
    const dots = Math.min(review.longest_streak.days, 18)
    return (
      <div className="review-slide">
        <Beat on={shown >= 1}>
          <TypedText as="p" className="review-eyebrow" text="Longest streak" delay={420} />
          <AnimatedNumber value={review.longest_streak.days} className="review-stat" />
          <TypedText as="h2" className="review-title" text="days in a row" delay={typeAfter('Longest streak')} />
          <div className="streak-dots" aria-hidden="true">
            {Array.from({ length: dots }, (_, dot) => (
              <span key={dot} style={{ animationDelay: `${dot * 45}ms` }} />
            ))}
          </div>
        </Beat>
        <Beat fade on={shown >= 2}><Callout note={streakNote(review)} /></Beat>
      </div>
    )
  }
  if (slideId === 'wipes') {
    return (
      <div className="review-slide">
        <Beat on={shown >= 1}>
          <div className="wipe-stack" aria-hidden="true">
            <span /><span /><span /><span /><span />
          </div>
          <AnimatedNumber value={review.wipes.total} className="review-stat" />
          <TypedText as="h2" className="review-title" text={review.wipes.total === 1 ? 'wipe' : 'wipes'} delay={520} />
        </Beat>
        <Beat fade on={shown >= 2}><Callout note={wipesNote(review)} /></Beat>
      </div>
    )
  }
  return (
    <div className="review-slide review-finale">
      <Beat on={shown >= 1}>
        <div className="confetti" aria-hidden="true">
          {['🚽', '👻', '💩', '💧', '💣', '🏆', '✨', '🎉'].map((emoji, index) => (
            <span key={emoji} style={{ animationDelay: `${index * 0.12}s` }}>{emoji}</span>
          ))}
        </div>
        <p className="review-emoji" aria-hidden="true">{personality.emoji}</p>
        <TypedText as="h2" className="review-title" text={personality.title} delay={420} />
      </Beat>
      <ul className="review-facts">
        {finaleFacts(review, globe).map((fact, factIndex) => (
          shown >= factIndex + 2 ? (
            <li key={fact.text} className="review-fade">
              <div className="review-fade-inner">
                <Callout note={fact} delay={420} />
              </div>
            </li>
          ) : null
        ))}
      </ul>
    </div>
  )
}

function PlaceCard({ place, role }) {
  const nameDelay = 520 + (role ? role.length * TYPE_MS + 160 : 0)
  const cityDelay = nameDelay + place.name.length * TYPE_MS + 140
  return (
    <div className="globe-place">
      {role && <TypedText as="p" className="globe-place-role" text={role} delay={520} />}
      <TypedText as="p" className="globe-place-name" text={place.name} delay={nameDelay} />
      {place.city && <TypedText as="p" className="globe-place-city" text={place.city} delay={cityDelay} />}
    </div>
  )
}

export default YearInReview
