/** 2026 Dump In Review — stats from the signed-in user's own logs. */

export const REVIEW_YEAR = 2026
export const REVIEW_TITLE = '2026 Dump In Review'
const ET = 'America/New_York'

export const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]
export const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
export const WEEKDAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

const STATE_NAMES = new Set([
  'Alabama', 'Alaska', 'Arizona', 'Arkansas', 'California', 'Colorado', 'Connecticut',
  'Delaware', 'District of Columbia', 'Florida', 'Georgia', 'Hawaii', 'Idaho', 'Illinois',
  'Indiana', 'Iowa', 'Kansas', 'Kentucky', 'Louisiana', 'Maine', 'Maryland', 'Massachusetts',
  'Michigan', 'Minnesota', 'Mississippi', 'Missouri', 'Montana', 'Nebraska', 'Nevada',
  'New Hampshire', 'New Jersey', 'New Mexico', 'New York', 'North Carolina', 'North Dakota',
  'Ohio', 'Oklahoma', 'Oregon', 'Pennsylvania', 'Rhode Island', 'South Carolina',
  'South Dakota', 'Tennessee', 'Texas', 'Utah', 'Vermont', 'Virginia', 'Washington',
  'West Virginia', 'Wisconsin', 'Wyoming',
])

const STATE_ABBR = new Set([
  'AL', 'AK', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DE', 'DC', 'FL', 'GA', 'HI', 'ID', 'IL', 'IN',
  'IA', 'KS', 'KY', 'LA', 'ME', 'MD', 'MA', 'MI', 'MN', 'MS', 'MO', 'MT', 'NE', 'NV', 'NH',
  'NJ', 'NM', 'NY', 'NC', 'ND', 'OH', 'OK', 'OR', 'PA', 'RI', 'SC', 'SD', 'TN', 'TX', 'UT',
  'VT', 'VA', 'WA', 'WV', 'WI', 'WY',
])

/** Specialty personalities. Classic is intentionally absent — it never wins the title. */
export const SPECIALTIES = [
  {
    key: 'ghost_wipe',
    label: 'Ghost Wipe',
    noun: 'ghost wipe',
    title: 'Ghost Protocol',
    emoji: '👻',
    theme: ['#16162a', '#3d3d6b'],
  },
  {
    key: 'messy',
    label: 'Messy',
    noun: 'messy dump',
    title: 'Crime Scene',
    emoji: '💩',
    theme: ['#3a2414', '#8a5a2b'],
  },
  {
    key: 'liquid',
    label: 'Liquid',
    noun: 'liquid dump',
    title: 'Splash Zone',
    emoji: '💧',
    theme: ['#0c3344', '#1a7a8c'],
  },
  {
    key: 'explosive',
    label: 'Explosive',
    noun: 'explosive dump',
    title: 'Demolition Day',
    emoji: '💣',
    theme: ['#3a1210', '#c2410c'],
  },
]

const FALLBACK_THEMES = {
  home: ['#3a2418', '#8a5a32'],
  tourist: ['#0f2f32', '#1f7a72'],
  regular: ['#14261c', '#1f8a5b'],
  mix: ['#24143a', '#5b2eea'],
}

export const SLIDE_THEMES = {
  intro: ['#1c1440', '#5b2eea'],
  total: ['#3b1d6e', '#764ba2'],
  personality: ['#24143a', '#667eea'],
  home: ['#2a1848', '#9b4dca'],
  globe: ['#0c2340', '#1a6b8a'],
  months: ['#1a2744', '#3d6b99'],
  peak: ['#3a1848', '#c43b6e'],
  streak: ['#14261c', '#1f8a5b'],
  wipes: ['#2a2140', '#7c5cbf'],
  finale: ['#241450', '#764ba2'],
}

export function themeFor(slideId, personality) {
  if ((slideId === 'personality' || slideId === 'finale') && personality?.theme) {
    return personality.theme
  }
  return SLIDE_THEMES[slideId] || SLIDE_THEMES.intro
}

export function etDateParts(input) {
  const date = input instanceof Date ? input : new Date(input)
  const fmt = new Intl.DateTimeFormat('en-US', {
    timeZone: ET,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  })
  const parts = Object.fromEntries(fmt.formatToParts(date).map((part) => [part.type, part.value]))
  return {
    year: Number(parts.year),
    month: Number(parts.month),
    day: Number(parts.day),
    date: `${parts.year}-${parts.month}-${parts.day}`,
  }
}

/** Jan 1 and Dec 31 fall in Eastern Standard Time, so the window is UTC−5 on both ends. */
export function reviewWindow(year = REVIEW_YEAR) {
  const start = new Date(Date.UTC(year, 0, 1, 5, 0, 0))
  const end = new Date(Date.UTC(year + 1, 0, 1, 5, 0, 0))
  return { start: start.toISOString(), end: end.toISOString() }
}

export function daysElapsedIn2026(now = new Date()) {
  const today = etDateParts(now)
  if (today.year > REVIEW_YEAR) return 365
  if (today.year < REVIEW_YEAR) return 1
  const start = Date.UTC(REVIEW_YEAR, 0, 1)
  const current = Date.UTC(today.year, today.month - 1, today.day)
  return (current - start) / 86400000 + 1
}

export function formatReviewDate(isoDate) {
  if (!isoDate) return ''
  const [year, month, day] = isoDate.split('-').map(Number)
  return new Date(year, month - 1, day).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
  })
}

export function formatMiles(miles) {
  if (miles < 0.1) return 'under a tenth of a mile'
  if (miles < 10) return `${miles.toFixed(1)} miles`
  return `${Math.round(miles).toLocaleString('en-US')} miles`
}

function dumpsWord(count) {
  return count === 1 ? 'dump' : 'dumps'
}

/** A supporting line: `lead` is the highlighted bit, `rest` explains it, `text` is both. */
export function reviewNote(lead, rest = '') {
  const joiner = rest && /^[,.]/.test(rest) ? '' : ' '
  return { lead, rest, text: rest ? `${lead}${joiner}${rest}` : lead }
}

export function paceLine(total, days) {
  if (!total || !days) return null
  const perDay = total / days
  const lead = perDay >= 1
    ? `${perDay >= 10 ? String(Math.round(perDay)) : perDay.toFixed(1)} dumps a day`
    : `About one every ${days / total >= 10 ? String(Math.round(days / total)) : (days / total).toFixed(1)} days`
  return reviewNote(lead, ', averaged over every day since January 1.')
}

export function activeDaysNote(activeDays) {
  if (!activeDays) return null
  const lead = activeDays === 1 ? '1 different day' : `${activeDays} different days`
  return reviewNote(lead, 'with at least one dump.')
}

export function haversineMiles(a, b) {
  const radius = 3958.7613
  const dLat = ((b.latitude - a.latitude) * Math.PI) / 180
  const dLng = ((b.longitude - a.longitude) * Math.PI) / 180
  const lat1 = (a.latitude * Math.PI) / 180
  const lat2 = (b.latitude * Math.PI) / 180
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2
  return 2 * radius * Math.asin(Math.min(1, Math.sqrt(h)))
}

export function furthestPair(places) {
  let best = null
  for (let i = 0; i < places.length; i += 1) {
    for (let j = i + 1; j < places.length; j += 1) {
      const miles = haversineMiles(places[i], places[j])
      if (!best || miles > best.miles) {
        best = { miles, from: places[i], to: places[j] }
      }
    }
  }
  if (!best || best.miles < 0.05) return null
  return best
}

export function orderWestToEast(pair) {
  if (!pair) return null
  if (pair.from.longitude <= pair.to.longitude) return pair
  return { miles: pair.miles, from: pair.to, to: pair.from }
}

function pluralNoun(noun, count) {
  if (count === 1) return noun
  if (noun.endsWith('dump')) return `${noun}s`
  return `${noun}s`
}

export function personalityFrom(review) {
  const ranked = SPECIALTIES
    .map((specialty) => ({ ...specialty, count: review.types[specialty.key] || 0 }))
    .filter((specialty) => specialty.count > 0)
    .sort((a, b) => b.count - a.count || SPECIALTIES.findIndex((s) => s.key === a.key) - SPECIALTIES.findIndex((s) => s.key === b.key))

  if (ranked.length > 0) {
    const top = ranked[0]
    const tied = ranked.find((specialty, index) => index > 0 && specialty.count === top.count) || null
    const noun = pluralNoun(top.noun, top.count)
    const note = tied
      ? reviewNote(
        `${top.count} ${noun}`,
        `, tied with ${tied.label}. ${top.label} takes the title on a tie.`,
      )
      : reviewNote(
        `${top.count} ${noun}`,
        ', more than any other specialty.',
      )
    return {
      reason: 'specialty',
      key: top.key,
      title: top.title,
      emoji: top.emoji,
      label: top.label,
      count: top.count,
      tiedWith: tied ? { label: tied.label, count: tied.count } : null,
      blurb: note.text,
      note,
      theme: top.theme,
    }
  }

  const topPlace = review.top_locations[0]
  const share = review.total > 0 && topPlace ? topPlace.count / review.total : 0
  if (topPlace && share >= 0.6) {
    const note = reviewNote(
      `${topPlace.name} was ${Math.round(share * 100)}% of the year`,
      'so this title comes from your top place, not a specialty.',
    )
    return {
      reason: 'home',
      key: null,
      title: 'Home Base',
      emoji: '🏠',
      blurb: note.text,
      note,
      theme: FALLBACK_THEMES.home,
    }
  }
  if (review.distinct_locations >= 8 && (!topPlace || share <= 0.3)) {
    const note = reviewNote(
      `${review.distinct_locations} different places`,
      'and no single place was more than 30% of the year.',
    )
    return {
      reason: 'tourist',
      key: null,
      title: 'The Tourist',
      emoji: '🧳',
      blurb: note.text,
      note,
      theme: FALLBACK_THEMES.tourist,
    }
  }
  if ((review.longest_streak?.days || 0) >= 7) {
    const note = reviewNote(
      `${review.longest_streak.days} days in a row`,
      'with at least one dump, and no specialty pulled ahead.',
    )
    return {
      reason: 'regular',
      key: null,
      title: 'The Regular',
      emoji: '📅',
      blurb: note.text,
      note,
      theme: FALLBACK_THEMES.regular,
    }
  }
  const mixNote = review.types.classic > 0 && ranked.length === 0
    ? reviewNote('Classics carried the year', 'Every specialty sat this year out, and classic does not get the title.')
    : reviewNote('No specialty took the year', 'Ghost, messy, liquid, and explosive never pulled ahead.')
  return {
    reason: 'mix',
    key: null,
    title: 'The Mix',
    emoji: '🚽',
    blurb: mixNote.text,
    note: mixNote,
    theme: FALLBACK_THEMES.mix,
  }
}

export function typeBars(review) {
  return [
    { key: 'ghost_wipe', emoji: '👻', label: 'Ghost', count: review.types.ghost_wipe },
    { key: 'messy', emoji: '💩', label: 'Messy', count: review.types.messy },
    { key: 'liquid', emoji: '💧', label: 'Liquid', count: review.types.liquid },
    { key: 'explosive', emoji: '💣', label: 'Blast', count: review.types.explosive },
    { key: 'classic', emoji: '🚽', label: 'Classic', count: review.types.classic },
  ]
}

export function busiestMonth(months) {
  let index = 0
  months.forEach((count, i) => {
    if (count > months[index]) index = i
  })
  return { index, count: months[index] || 0, name: MONTH_NAMES[index], short: MONTH_SHORT[index] }
}

export function buildSlides(review, globe) {
  const slides = [{ id: 'intro' }]
  if (review.total > 0) slides.push({ id: 'total' })
  slides.push({ id: 'personality' })
  if (review.top_locations.length > 0) slides.push({ id: 'home' })
  if (globe) slides.push({ id: 'globe' })
  if (review.total >= 5) slides.push({ id: 'months' })
  if (review.total >= 5 && review.busiest_day && review.busiest_day.count >= 2) slides.push({ id: 'peak' })
  if (review.total >= 5 && review.longest_streak && review.longest_streak.days >= 2) slides.push({ id: 'streak' })
  if (review.wipes.logged > 0) slides.push({ id: 'wipes' })
  slides.push({ id: 'finale' })
  return slides
}

export function homeNotes(review) {
  const top = review.top_locations[0]
  if (!top || !review.total) return []
  const rest = review.top_locations.slice(1)
  if (rest.length === 0) return []
  const listed = rest
    .map((place) => `${place.name} (${place.count} ${dumpsWord(place.count)})`)
    .join(rest.length === 2 ? ' and ' : ', ')
  return [reviewNote('Next most visited', `were ${listed}.`)]
}

export function fewestNote(review) {
  const fewest = review.fewest_locations || []
  if (fewest.length !== 2) return null
  return reviewNote(
    `Even ${fewest[0].name} and ${fewest[1].name}`,
    'made the list.',
  )
}

export function globeNote() {
  return reviewNote(
    'Furthest pair',
    'of places you dumped.',
  )
}

export function monthNotes(review) {
  const month = busiestMonth(review.months)
  const notes = [
    reviewNote(
      `${month.count} ${dumpsWord(month.count)}`,
      ', more than any other month this year.',
    ),
  ]
  if (review.favorite_weekday) {
    const day = review.favorite_weekday
    notes.push(reviewNote(
      day.name,
      `was the weekday you dumped most often, with ${day.count} ${dumpsWord(day.count)}.`,
    ))
  }
  return notes
}

export function peakNote(review) {
  const count = review.busiest_day.count
  return reviewNote(
    `${count} ${dumpsWord(count)} on this one day`,
    ', the most you logged on any single day this year.',
  )
}

export function streakNote(review) {
  const streak = review.longest_streak
  return reviewNote(
    'A dump every day',
    `from ${formatReviewDate(streak.start)} through ${formatReviewDate(streak.end)}.`,
  )
}

export function wipesNote(review) {
  const max = review.wipes.max
  return reviewNote(
    `${max} ${max === 1 ? 'wipe' : 'wipes'} on one dump`,
    ', the most you used in a single sitting.',
  )
}

export function finaleFacts(review, globe) {
  const facts = [
    reviewNote(
      `${review.total.toLocaleString('en-US')} ${dumpsWord(review.total)}`,
      'logged in 2026.',
    ),
  ]
  if (review.top_locations[0]) {
    const top = review.top_locations[0]
    facts.push(reviewNote(
      top.name,
      `was the place you dumped most, with ${top.count} ${dumpsWord(top.count)}.`,
    ))
  }
  if (globe) {
    facts.push(reviewNote(
      formatMiles(globe.miles),
      'between your two furthest dump locations.',
    ))
  }
  if ((review.longest_streak?.days || 0) >= 2) {
    facts.push(reviewNote(
      `${review.longest_streak.days} days in a row`,
      'with at least one dump.',
    ))
  }
  if (review.wipes.logged > 0) {
    facts.push(reviewNote(
      `${review.wipes.total.toLocaleString('en-US')} wipes`,
      'logged across the year.',
    ))
  }
  return facts
}

function coordinate(value) {
  if (value == null || value === '') return NaN
  const number = Number(value)
  return Number.isFinite(number) ? number : NaN
}

function weekdayIndex(isoDate) {
  const [year, month, day] = isoDate.split('-').map(Number)
  return new Date(year, month - 1, day).getDay()
}

function longestStreak(dates) {
  if (dates.length === 0) return null
  const sorted = [...dates].sort()
  let best = { days: 1, start: sorted[0], end: sorted[0] }
  let runStart = sorted[0]
  let run = 1
  for (let i = 1; i < sorted.length; i += 1) {
    const prev = dateUtc(sorted[i - 1])
    const current = dateUtc(sorted[i])
    const diff = Math.round((current - prev) / 86400000)
    if (diff === 1) {
      run += 1
    } else if (diff > 1) {
      run = 1
      runStart = sorted[i]
    }
    if (run > best.days) {
      best = { days: run, start: runStart, end: sorted[i] }
    }
  }
  return best
}

function dateUtc(isoDate) {
  const [year, month, day] = isoDate.split('-').map(Number)
  return Date.UTC(year, month - 1, day)
}

export function buildYearReview(entries, locations, year = REVIEW_YEAR) {
  const byId = new Map(locations.map((location) => [location.id, location]))
  const inYear = entries.filter((entry) => etDateParts(entry.created_at).year === year)
  const types = { classic: 0, ghost_wipe: 0, messy: 0, liquid: 0, explosive: 0 }
  const months = Array(12).fill(0)
  const weekdayCounts = Array(7).fill(0)
  const dateCounts = new Map()
  const locationCounts = new Map()
  let wipeTotal = 0
  let wipeMax = 0
  let wipeLogged = 0

  inYear.forEach((entry) => {
    if (entry.classic_dump) types.classic += 1
    if (entry.ghost_wipe) types.ghost_wipe += 1
    if (entry.messy_dump) types.messy += 1
    if (entry.liquid_dump) types.liquid += 1
    if (entry.explosive_dump) types.explosive += 1
    const parts = etDateParts(entry.created_at)
    months[parts.month - 1] += 1
    weekdayCounts[weekdayIndex(parts.date)] += 1
    dateCounts.set(parts.date, (dateCounts.get(parts.date) || 0) + 1)
    locationCounts.set(entry.location_id, (locationCounts.get(entry.location_id) || 0) + 1)
    if (entry.wipes != null && Number(entry.wipes) > 0) {
      const wipes = Number(entry.wipes)
      wipeTotal += wipes
      wipeMax = Math.max(wipeMax, wipes)
      wipeLogged += 1
    }
  })

  const rankedLocations = [...locationCounts.entries()]
    .map(([id, count]) => ({
      id,
      name: byId.get(id)?.location_name || 'Unknown',
      count,
    }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))

  const places = []
  const ungeocoded = []
  rankedLocations.forEach((row) => {
    const location = byId.get(row.id)
    const latitude = coordinate(location?.latitude)
    const longitude = coordinate(location?.longitude)
    const address = location?.address || ''
    const base = { id: row.id, name: row.name, address, count: row.count }
    if (Number.isFinite(latitude) && Number.isFinite(longitude)) {
      places.push({ ...base, latitude, longitude })
    } else if (looksLikeAddress(address)) {
      ungeocoded.push(base)
    }
  })

  let busiest = null
  dateCounts.forEach((count, date) => {
    if (!busiest || count > busiest.count || (count === busiest.count && date < busiest.date)) {
      busiest = { date, count }
    }
  })

  let favoriteWeekday = null
  weekdayCounts.forEach((count, index) => {
    if (count > 0 && (!favoriteWeekday || count > favoriteWeekday.count)) {
      favoriteWeekday = { index, count, name: WEEKDAY_NAMES[index] }
    }
  })

  const sorted = [...inYear].sort((a, b) => new Date(a.created_at) - new Date(b.created_at))
  const first = sorted[0]
  const firstLocation = first ? byId.get(first.location_id) : null

  return {
    year,
    total: inYear.length,
    first_dump: first
      ? {
        date: etDateParts(first.created_at).date,
        location_name: firstLocation?.location_name || 'Unknown',
      }
      : null,
    types,
    top_locations: rankedLocations.slice(0, 3).map(({ name, count }) => ({ name, count })),
    fewest_locations: rankedLocations
      .filter((row) => row.id !== rankedLocations[0]?.id)
      .sort((a, b) => a.count - b.count || a.name.localeCompare(b.name))
      .slice(0, 2)
      .map(({ name, count }) => ({ name, count })),
    distinct_locations: locationCounts.size,
    months,
    busiest_day: busiest,
    longest_streak: longestStreak([...dateCounts.keys()]),
    favorite_weekday: favoriteWeekday,
    active_days: dateCounts.size,
    wipes: { total: wipeTotal, max: wipeMax, logged: wipeLogged },
    places,
    ungeocoded,
  }
}

function looksLikeAddress(address) {
  if (!address || address.length < 8) return false
  return /\d/.test(address) || address.includes(',')
}

function readGeoCache(address) {
  try {
    const raw = sessionStorage.getItem(`dt-geocode:${address}`)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

function writeGeoCache(address, value) {
  try {
    sessionStorage.setItem(`dt-geocode:${address}`, JSON.stringify(value))
  } catch {
    // Private mode can refuse storage. The lookup still works for this view.
  }
}

function sleep(ms) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms)
  })
}

/** Turn saved street addresses into points so the furthest-dump map can use them. */
export async function fillMissingCoordinates(review, onProgress) {
  const pending = review.ungeocoded || []
  const total = pending.length
  if (!total) {
    onProgress?.({ done: 0, total: 0 })
    return review
  }
  const places = [...review.places]
  let paused = false
  let done = 0
  const report = () => onProgress?.({ done, total })
  report()
  for (const place of pending) {
    const cached = readGeoCache(place.address)
    let hit = null
    if (!cached?.miss) {
      if (cached?.latitude != null) {
        hit = cached
      } else {
        if (paused) await sleep(1100)
        paused = true
        try {
          hit = await geocodeAddress(place.address)
        } catch (err) {
          console.error('Address lookup failed', err)
        }
      }
      if (hit && Number.isFinite(hit.latitude) && Number.isFinite(hit.longitude)) {
        places.push({ ...place, ...hit })
      }
    }
    done += 1
    report()
  }
  return { ...review, places }
}

export async function geocodeAddress(address) {
  const cached = readGeoCache(address)
  if (cached?.miss) return null
  if (cached?.latitude != null) return cached
  const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&addressdetails=1&limit=1&q=${encodeURIComponent(address)}`
  const response = await fetch(url, {
    headers: {
      Accept: 'application/json',
      'Accept-Language': 'en',
    },
  })
  if (!response.ok) return null
  const data = await response.json()
  const hit = data?.[0]
  if (!hit) {
    writeGeoCache(address, { miss: true })
    return null
  }
  const cityName = hit.address?.city || hit.address?.town || hit.address?.village || hit.address?.municipality || ''
  const region = hit.address?.state || ''
  const result = {
    latitude: Number(hit.lat),
    longitude: Number(hit.lon),
    city: [cityName, region].filter(Boolean).join(', ') || cityFromAddress(address),
  }
  if (!Number.isFinite(result.latitude) || !Number.isFinite(result.longitude)) return null
  writeGeoCache(address, result)
  return result
}

export function cityFromAddress(address) {
  if (!address || typeof address !== 'string') return ''
  const parts = address.split(',').map((part) => part.trim()).filter(Boolean)
  if (parts.length < 2) return ''
  const stateIndex = parts.findIndex((part) => {
    const withoutZip = part.replace(/\s+\d{5}(?:-\d{4})?$/, '').trim()
    if (STATE_NAMES.has(withoutZip)) return true
    const abbr = withoutZip.split(/\s+/)[0]
    return STATE_ABBR.has(abbr)
  })
  if (stateIndex <= 0) return ''
  let cityIndex = stateIndex - 1
  if (/county/i.test(parts[cityIndex]) && cityIndex > 0) cityIndex -= 1
  const city = parts[cityIndex]
  if (!city || /\d/.test(city)) return ''
  const state = parts[stateIndex].replace(/\s+\d{5}(?:-\d{4})?$/, '').trim()
  return state ? `${city}, ${state}` : city
}

export async function lookupCity(latitude, longitude) {
  const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(latitude)}&lon=${encodeURIComponent(longitude)}&zoom=10&addressdetails=1`
  const response = await fetch(url, {
    headers: {
      Accept: 'application/json',
      'Accept-Language': 'en',
    },
  })
  if (!response.ok) return ''
  const data = await response.json()
  const address = data.address || {}
  const city = address.city || address.town || address.village || address.hamlet || address.municipality || ''
  const region = address.state || ''
  if (city && region) return `${city}, ${region}`
  return city || region || ''
}

export async function resolveCity(place) {
  try {
    const lookedUp = await lookupCity(place.latitude, place.longitude)
    if (lookedUp) return lookedUp
  } catch (err) {
    console.error('City lookup failed', err)
  }
  return cityFromAddress(place.address)
}
