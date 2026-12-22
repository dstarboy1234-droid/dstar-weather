'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import { Activity, ArrowDown, ArrowUp, Cloud, CloudDrizzle, CloudRain, CloudSun, Droplets, MapPin, Menu, Navigation, Search, Sun, Thermometer, Wind, X } from 'lucide-react'
import { describeWeatherCode, type WeatherData, windDirection } from '@/lib/weather'

const sections = [
  ['Today', '/today'], ['Hourly', '/hourly'], ['Daily', '/daily'], ['Radar', '/radar'],
  ['MinuteCast', '/minutecast'], ['Monthly', '/monthly'], ['Air Quality', '/air-quality'],
  ['Health & Activities', '/health-activities'],
] as const

const sectionTitles: Record<string, string> = {
  today: 'Today', hourly: 'Hourly forecast', daily: '16-day forecast', radar: 'Weather map',
  minutecast: 'Precipitation outlook', monthly: 'Extended outlook', 'air-quality': 'Air quality',
  'health-activities': 'Health & activities', maps: 'Weather map', news: 'Weather brief',
}

function weatherIcon(code: number, className = 'size-8') {
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82) || code >= 95) return <CloudRain className={className} />
  if ((code >= 45 && code <= 48) || code >= 71) return <Cloud className={className} />
  if (code === 0) return <Sun className={className} />
  if (code <= 3) return <CloudSun className={className} />
  return <CloudDrizzle className={className} />
}

function temperature(value: number, unit: 'C' | 'F') {
  return `${Math.round(unit === 'F' ? value * 9 / 5 + 32 : value)}°`
}

function airQualityLabel(aqi: number | null | undefined) {
  if (aqi == null) return 'Unavailable'
  if (aqi <= 50) return 'Good'
  if (aqi <= 100) return 'Moderate'
  if (aqi <= 150) return 'Unhealthy for sensitive groups'
  if (aqi <= 200) return 'Unhealthy'
  if (aqi <= 300) return 'Very unhealthy'
  return 'Hazardous'
}

function formatDay(date: string, timezone: string, options: Intl.DateTimeFormatOptions = { weekday: 'short', month: 'short', day: 'numeric' }) {
  return new Intl.DateTimeFormat(undefined, { ...options, timeZone: 'UTC' }).format(new Date(`${date}T12:00:00Z`))
}

function forecastDate(date: string, utcOffsetSeconds: number) {
  return new Date(new Date(`${date}Z`).getTime() - utcOffsetSeconds * 1000)
}

function formatHour(date: string, timezone: string, utcOffsetSeconds?: number) {
  const offsetText = new Intl.DateTimeFormat('en-US', { timeZone: timezone, timeZoneName: 'shortOffset' }).formatToParts(new Date(`${date}Z`)).find((part) => part.type === 'timeZoneName')?.value ?? 'GMT'
  const offsetMatch = offsetText.match(/GMT([+-])(\d{1,2})(?::(\d{2}))?/)
  const inferredOffset = offsetMatch ? (offsetMatch[1] === '-' ? -1 : 1) * (Number(offsetMatch[2]) * 3600 + Number(offsetMatch[3] ?? 0) * 60) : 0
  return new Intl.DateTimeFormat(undefined, { hour: 'numeric', timeZone: timezone }).format(forecastDate(date, utcOffsetSeconds ?? inferredOffset))
}

export default function WeatherApp({ initialSection = 'today' }: { initialSection?: string }) {
  const [section, setSection] = useState(initialSection)
  const [city, setCity] = useState('Lagos, Nigeria')
  const [query, setQuery] = useState('')
  const [data, setData] = useState<WeatherData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [unit, setUnit] = useState<'C' | 'F'>('C')
  const [menuOpen, setMenuOpen] = useState(false)
  const [refreshing, setRefreshing] = useState(false)

  useEffect(() => {
    const savedCity = window.localStorage.getItem('weatherly-city')
    const savedUnit = window.localStorage.getItem('weatherly-unit')
    if (savedCity) setCity(savedCity)
    if (savedUnit === 'F') setUnit('F')
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    const load = async () => {
      setLoading(true)
      setError('')
      try {
        const response = await fetch(`/api/weather?city=${encodeURIComponent(city)}`, { signal: controller.signal })
        const result = await response.json()
        if (!response.ok) throw new Error(result.error ?? 'Weather data is unavailable.')
        setData(result as WeatherData)
      } catch (cause) {
        if (!controller.signal.aborted) setError(cause instanceof Error ? cause.message : 'Weather data is unavailable.')
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }
    void load()
    const interval = window.setInterval(() => void load(), 10 * 60 * 1000)
    return () => {
      controller.abort()
      window.clearInterval(interval)
    }
  }, [city])

  useEffect(() => {
    const onPopState = () => setSection(window.location.pathname.split('/')[1] || 'today')
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  const current = data?.current
  const daily = data?.daily
  const hourly = data?.hourly
  const timezone = data?.location.timezone ?? 'UTC'
  const aqi = data?.airQuality?.us_aqi
  const aqiLabel = airQualityLabel(aqi)
  const nextHours = useMemo(() => {
    if (!hourly || !current) return []
    let start = hourly.time.findIndex((time) => time >= current.time)
    if (start < 0) start = 0
    return Array.from({ length: 24 }, (_, offset) => start + offset).filter((index) => index < hourly.time.length)
  }, [hourly, current])

  function navigate(href: string) {
    const target = href === '/' ? 'today' : href.slice(1)
    setSection(target)
    setMenuOpen(false)
    window.history.pushState({}, '', href)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function searchCity(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const value = query.trim()
    if (!value) return
    window.localStorage.setItem('weatherly-city', value)
    setCity(value)
    setQuery('')
  }

  function useMyLocation() {
    if (!navigator.geolocation) {
      setError('Location access is not available in this browser.')
      return
    }
    setRefreshing(true)
    navigator.geolocation.getCurrentPosition(async (position) => {
      try {
        const response = await fetch(`/api/weather?latitude=${position.coords.latitude}&longitude=${position.coords.longitude}`)
        const result = await response.json()
        if (!response.ok) throw new Error(result.error ?? 'Could not load your location.')
        setData(result as WeatherData)
        setError('')
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : 'Could not load your location.')
      } finally {
        setRefreshing(false)
      }
    }, () => {
      setError('Location permission was denied. Search for a city instead.')
      setRefreshing(false)
    }, { timeout: 10000, maximumAge: 300000 })
  }

  function setTemperatureUnit(nextUnit: 'C' | 'F') {
    setUnit(nextUnit)
    window.localStorage.setItem('weatherly-unit', nextUnit)
  }

  function renderDashboard() {
    if (!data || !current || !daily || !hourly) return null
    return <>
      <section className="overflow-hidden rounded-xl bg-[#075b78] p-6 text-white sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-5"><div>
          <p className="text-sm text-white/75">{new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: timezone }).format(forecastDate(current.time, data.location.utcOffsetSeconds))}</p>
          <p className="mt-4 text-sm font-semibold text-white/75">CURRENT CONDITIONS</p>
          <div className="mt-1 flex items-center gap-4"><span className="text-7xl font-bold">{temperature(current.temperature_2m, unit)}</span><div>{weatherIcon(current.weather_code, 'size-11 text-[#ffd166]')}<p className="mt-1 text-lg font-bold">{describeWeatherCode(current.weather_code)}</p><p className="text-sm text-white/75">Feels like {temperature(current.apparent_temperature, unit)}</p></div></div>
        </div><button onClick={useMyLocation} disabled={refreshing} className="inline-flex items-center gap-2 rounded-md border border-white/35 px-3 py-2 text-sm font-semibold hover:bg-white/10 disabled:opacity-60"><Navigation className="size-4" />{refreshing ? 'Locating…' : 'Use my location'}</button></div>
        <div className="mt-7 grid grid-cols-2 gap-4 border-t border-white/20 pt-5 text-sm sm:grid-cols-4"><Metric label="Today high / low" value={`${temperature(daily.temperature_2m_max[0], unit)} / ${temperature(daily.temperature_2m_min[0], unit)}`} /><Metric label="Wind" value={`${windDirection(current.wind_direction_10m)} ${Math.round(current.wind_speed_10m)} km/h`} /><Metric label="Humidity" value={`${current.relative_humidity_2m}%`} /><Metric label="Rain chance" value={`${daily.precipitation_probability_max[0]}%`} /></div>
      </section>

      <section className="border-y border-[#d7e1e3] py-5"><div className="flex items-center justify-between"><div><h2 className="text-lg font-bold">Next 24 hours</h2><p className="mt-1 text-sm text-[#687d82]">Temperature and precipitation chance</p></div><button onClick={() => navigate('/hourly')} className="text-sm font-bold text-[#087a86]">Full hourly view →</button></div>
        <div className="mt-4 flex gap-2 overflow-x-auto pb-2">{nextHours.slice(0, 12).map((index) => <div key={hourly.time[index]} className="min-w-[74px] flex-1 border-l border-[#d7e1e3] pl-3 first:border-0 first:pl-0"><p className="text-xs text-[#687d82]">{formatHour(hourly.time[index], timezone, data.location.utcOffsetSeconds)}</p><span className="my-2 block text-[#18899a]">{weatherIcon(hourly.weather_code[index], 'size-5')}</span><p className="font-bold">{temperature(hourly.temperature_2m[index], unit)}</p><p className="mt-1 text-xs text-[#687d82]">{hourly.precipitation_probability[index]}% rain</p></div>)}</div>
      </section>

      <section><div className="flex items-end justify-between"><div><h2 className="text-lg font-bold">16-day forecast</h2><p className="mt-1 text-sm text-[#687d82]">Daily outlook from Open-Meteo</p></div><button onClick={() => navigate('/daily')} className="text-sm font-bold text-[#087a86]">View all →</button></div>
        <div className="mt-3 divide-y divide-[#d7e1e3] border-y border-[#d7e1e3]">{daily.time.slice(0, 7).map((date, index) => <div key={date} className="grid grid-cols-[1fr_auto_1fr_auto] items-center gap-4 py-3 text-sm sm:grid-cols-[1.2fr_1fr_1fr_1fr_1fr]"><p className="font-semibold">{index === 0 ? 'Today' : formatDay(date, timezone)}</p><span className="text-[#16889a]">{weatherIcon(daily.weather_code[index], 'size-6')}</span><p className="hidden text-[#687d82] sm:block">{describeWeatherCode(daily.weather_code[index])}</p><p className="text-right font-bold">{temperature(daily.temperature_2m_max[index], unit)} <span className="font-normal text-[#687d82]">{temperature(daily.temperature_2m_min[index], unit)}</span></p><p className="text-right text-xs text-[#687d82]">{daily.precipitation_probability_max[index]}% rain</p></div>)}</div>
      </section>

      <div className="grid gap-6 sm:grid-cols-2"><section className="border-t-2 border-[#18899a] pt-4"><h2 className="font-bold">Air quality</h2><p className="mt-3 text-2xl font-bold">{aqiLabel}</p><p className="mt-1 text-sm text-[#687d82]">{aqi == null ? 'Current AQI data unavailable' : `US AQI ${Math.round(aqi)} · PM2.5 ${data.airQuality?.pm2_5?.toFixed(1) ?? '—'} μg/m³`}</p><button onClick={() => navigate('/air-quality')} className="mt-3 text-sm font-bold text-[#087a86]">Air quality details →</button></section>
        <section className="border-t-2 border-[#f1a53a] pt-4"><h2 className="font-bold">Weather brief</h2><p className="mt-3 text-sm leading-6 text-[#40575d]">{daily.precipitation_probability_max[0] >= 50 ? `Rain is possible today in ${data.location.name}. Keep an eye on the hourly outlook before making outdoor plans.` : `${describeWeatherCode(current.weather_code)} conditions in ${data.location.name}, with a high of ${temperature(daily.temperature_2m_max[0], unit)}. Check the hourly view for changes through the day.`}</p><button onClick={() => navigate('/news')} className="mt-3 text-sm font-bold text-[#087a86]">Read weather brief →</button></section></div>
    </>
  }

  function renderSection() {
    if (!data || !current || !daily || !hourly) return null
    if (section === 'today') return renderDashboard()
    if (section === 'hourly' || section === 'minutecast') return <section><p className="mb-4 text-sm text-[#687d82]">{section === 'minutecast' ? 'Open-Meteo does not provide minute-by-minute rainfall for this location. This is the closest available hourly outlook.' : 'Local time · temperature, precipitation chance and wind'}</p><div className="divide-y divide-[#d7e1e3] border-y border-[#d7e1e3]">{nextHours.map((index) => <div key={hourly.time[index]} className="grid grid-cols-[1fr_auto_1fr_1fr] items-center gap-4 py-3 text-sm"><p>{formatHour(hourly.time[index], timezone, data.location.utcOffsetSeconds)}</p><span className="text-[#18899a]">{weatherIcon(hourly.weather_code[index], 'size-6')}</span><p className="font-bold">{temperature(hourly.temperature_2m[index], unit)} <span className="font-normal text-[#687d82]">feels {temperature(hourly.apparent_temperature[index], unit)}</span></p><p className="text-right text-[#687d82]">{hourly.precipitation_probability[index]}% rain · {Math.round(hourly.wind_speed_10m[index])} km/h</p></div>)}</div></section>
    if (section === 'daily' || section === 'monthly') {
      const days = section === 'monthly' ? daily.time.map((date, index) => date.slice(0, 7) === daily.time[0].slice(0, 7) ? index : -1).filter((index) => index >= 0) : daily.time.map((_, index) => index)
      return <section><p className="mb-4 text-sm text-[#687d82]">{section === 'monthly' ? 'Forecast days available for this month. Open-Meteo forecast data extends up to 16 days; this is not a full-month outlook.' : 'Daily forecast for the next 16 days · local dates'}</p><div className="divide-y divide-[#d7e1e3] border-y border-[#d7e1e3]">{days.map((index) => <div key={daily.time[index]} className="grid grid-cols-[1fr_auto_1fr_auto] items-center gap-4 py-3 text-sm sm:grid-cols-[1.3fr_auto_1fr_1fr_1fr]"><p className="font-semibold">{formatDay(daily.time[index], timezone)}</p><span className="text-[#18899a]">{weatherIcon(daily.weather_code[index], 'size-6')}</span><p className="hidden text-[#687d82] sm:block">{describeWeatherCode(daily.weather_code[index])}</p><p className="text-right font-bold">{temperature(daily.temperature_2m_max[index], unit)} / {temperature(daily.temperature_2m_min[index], unit)}</p><p className="text-right text-[#687d82]">{daily.precipitation_probability_max[index]}% rain</p></div>)}</div></section>
    }
    if (section === 'air-quality') return <div className="grid gap-8 sm:grid-cols-2"><section className="border-l-4 border-[#6da46d] pl-5"><p className="text-sm text-[#687d82]">US Air Quality Index</p><p className="mt-2 text-4xl font-bold">{aqi == null ? '—' : Math.round(aqi)}</p><p className="mt-1 font-semibold">{aqiLabel}</p><p className="mt-4 text-sm text-[#687d82]">Modelled current conditions from Open-Meteo Air Quality.</p></section><div className="grid grid-cols-2 gap-5"><Metric label="PM2.5" value={`${data.airQuality?.pm2_5?.toFixed(1) ?? '—'} μg/m³`} /><Metric label="PM10" value={`${data.airQuality?.pm10?.toFixed(1) ?? '—'} μg/m³`} /><Metric label="Ozone" value={`${data.airQuality?.ozone?.toFixed(1) ?? '—'} μg/m³`} /><Metric label="Updated" value={data.airQuality ? formatHour(data.airQuality.time, timezone, data.location.utcOffsetSeconds) : 'Unavailable'} /></div></div>
    if (section === 'health-activities') {
      const uv = daily.uv_index_max[0]
      const rain = daily.precipitation_probability_max[0]
      const heat = current.apparent_temperature
      return <div className="grid gap-x-8 sm:grid-cols-2"><Advice icon={<Activity />} title="Outdoor activity" text={rain >= 60 ? 'Rain is likely today. Consider a flexible plan or an indoor alternative.' : 'No high rain probability is forecast. Check conditions again before heading out.'} /><Advice icon={<Sun />} title="Sun exposure" text={uv >= 8 ? `UV index may reach ${Math.round(uv)}. Use sun protection during midday.` : `Forecast peak UV index is ${Math.round(uv)}. Take normal sun precautions.`} /><Advice icon={<Thermometer />} title="Heat" text={heat >= 35 ? `Feels like ${temperature(heat, unit)}. Reduce strenuous activity during the hottest hours.` : `Feels like ${temperature(heat, unit)}. Use your usual comfort and hydration routine.`} /><Advice icon={<Wind />} title="Air quality" text={`${aqiLabel}${aqi == null ? '.' : ` (US AQI ${Math.round(aqi)}).`} Adjust strenuous outdoor activity if conditions affect you.`} /></div>
    }
    if (section === 'radar' || section === 'maps') {
      const bbox = `${data.location.longitude - 0.18}%2C${data.location.latitude - 0.12}%2C${data.location.longitude + 0.18}%2C${data.location.latitude + 0.12}`
      return <section><p className="mb-4 text-sm text-[#687d82]">OpenStreetMap centered on {data.location.name}. Open-Meteo does not provide radar imagery, so this map shows the location rather than a radar layer.</p><div className="overflow-hidden border border-[#d7e1e3] bg-[#e7efec]"><iframe title={`Map centered on ${data.location.name}`} className="h-[420px] w-full border-0" loading="lazy" src={`https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${data.location.latitude}%2C${data.location.longitude}`} /></div><a className="mt-3 inline-block text-sm font-bold text-[#087a86]" href={`https://www.openstreetmap.org/?mlat=${data.location.latitude}&mlon=${data.location.longitude}#map=11/${data.location.latitude}/${data.location.longitude}`} target="_blank" rel="noreferrer">Open larger map →</a></section>
    }
    if (section === 'news') return <section className="max-w-3xl border-l-4 border-[#f1a53a] pl-5"><p className="text-sm font-semibold text-[#687d82]">LIVE WEATHER BRIEF · {data.location.name}</p><h2 className="mt-3 text-2xl font-bold">{describeWeatherCode(current.weather_code)} today</h2><p className="mt-4 leading-7 text-[#40575d]">The temperature is {temperature(current.temperature_2m, unit)} and feels like {temperature(current.apparent_temperature, unit)}. Today&apos;s high is {temperature(daily.temperature_2m_max[0], unit)} with a {daily.precipitation_probability_max[0]}% chance of precipitation. Winds are from the {windDirection(current.wind_direction_10m)} at {Math.round(current.wind_speed_10m)} km/h.</p><p className="mt-4 text-sm text-[#687d82]">This is a live summary of forecast data, not a feed of reported news articles.</p></section>
    return renderDashboard()
  }

  const title = sectionTitles[section] ?? 'Weather'
  return <main className="min-h-screen bg-[#f7f9f7] text-[#18353b]">
    <header className="border-b border-[#d7e1e3] bg-white"><div className="mx-auto flex max-w-[1180px] items-center gap-4 px-5 py-4">
      <button className="p-2 md:hidden" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle navigation">{menuOpen ? <X /> : <Menu />}</button>
      <Link href="/" onClick={(event) => { event.preventDefault(); navigate('/') }} className="text-2xl font-extrabold tracking-tight text-[#075b78]">weather<span className="text-[#e7a43a]">ly</span></Link>
      <nav className={`${menuOpen ? 'flex' : 'hidden'} absolute left-4 right-4 top-[68px] z-10 flex-col gap-1 border border-[#d7e1e3] bg-white p-3 shadow-lg md:static md:flex md:flex-row md:items-center md:border-0 md:p-0 md:shadow-none`}>
        <button onClick={() => navigate('/today')} className="px-3 py-2 text-left text-sm font-semibold hover:text-[#087a86]">Weather</button><button onClick={() => navigate('/radar')} className="px-3 py-2 text-left text-sm font-semibold hover:text-[#087a86]">Maps</button><button onClick={() => navigate('/news')} className="px-3 py-2 text-left text-sm font-semibold hover:text-[#087a86]">News</button>
      </nav>
      <form onSubmit={searchCity} className="ml-auto flex min-w-0 max-w-[360px] flex-1 items-center gap-2 border-b border-[#aebfc1] px-2 py-2"><Search className="size-4 shrink-0 text-[#687d82]" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search a city" aria-label="Search a city" className="min-w-0 flex-1 bg-transparent text-sm outline-none" /><button className="text-sm font-bold text-[#087a86]">Search</button></form>
      <div className="hidden items-center border border-[#d7e1e3] sm:flex"><button onClick={() => setTemperatureUnit('C')} aria-label="Use Celsius" className={`px-2 py-1 text-sm ${unit === 'C' ? 'bg-[#075b78] font-bold text-white' : ''}`}>°C</button><button onClick={() => setTemperatureUnit('F')} aria-label="Use Fahrenheit" className={`px-2 py-1 text-sm ${unit === 'F' ? 'bg-[#075b78] font-bold text-white' : ''}`}>°F</button></div>
    </div></header>
    <section className="border-b border-[#d7e1e3] bg-white"><div className="mx-auto max-w-[1180px] px-5 py-4"><div className="flex items-center justify-between gap-4"><div><p className="flex items-center gap-2 text-xs font-semibold uppercase text-[#687d82]"><MapPin className="size-3" />{data ? `${data.location.name}${data.location.country ? `, ${data.location.country}` : ''}` : city}</p><h1 className="mt-1 text-2xl font-bold">{section === 'today' ? `${data?.location.name ?? 'Local'} weather` : title}</h1></div><div className="flex items-center gap-2 text-xs text-[#687d82]"><span className={`size-2 rounded-full ${error ? 'bg-[#c54c3f]' : loading ? 'bg-[#dda542]' : 'bg-[#57936f]'}`} />{error ? 'Data unavailable' : loading ? 'Updating' : `Updated ${current ? formatHour(current.time, timezone) : ''}`}</div></div>
      <nav className="mt-4 flex gap-1 overflow-x-auto pb-1">{sections.map(([label, href]) => <button key={href} onClick={() => navigate(href)} className={`whitespace-nowrap px-3 py-2 text-sm font-semibold ${section === href.slice(1) ? 'border-b-2 border-[#087a86] text-[#075b78]' : 'text-[#687d82] hover:text-[#075b78]'}`}>{label}</button>)}</nav>
    </div></section>
    <div className="mx-auto grid max-w-[1180px] gap-8 px-5 py-7 lg:grid-cols-[minmax(0,1fr)_270px]"><div className="flex min-w-0 flex-col gap-7">
      {error && <div role="alert" className="flex items-center justify-between border-l-4 border-[#c54c3f] bg-[#fff2ef] p-4 text-sm text-[#743a32]"><span>{error}</span><button onClick={() => setCity((value) => `${value} `)} className="font-bold underline">Retry</button></div>}
      {loading && !data ? <div className="space-y-5"><div className="h-48 animate-pulse bg-[#e6ece9]" /><div className="h-32 animate-pulse bg-[#e6ece9]" /></div> : renderSection()}
    </div>
    <aside className="flex flex-col gap-7 border-t border-[#d7e1e3] pt-5 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
      <section><div className="flex items-center justify-between"><h2 className="font-bold">Location</h2><button onClick={useMyLocation} aria-label="Use current location" className="p-1 text-[#087a86]" title="Use current location"><Navigation className="size-4" /></button></div><p className="mt-3 text-lg font-semibold">{data?.location.name ?? city}</p><p className="text-sm text-[#687d82]">{data?.location.country}</p><p className="mt-3 text-xs text-[#687d82]">{data?.location.latitude.toFixed(2)}, {data?.location.longitude.toFixed(2)}</p></section>
      <section className="border-t border-[#d7e1e3] pt-5"><h2 className="font-bold">Conditions</h2><div className="mt-4 flex flex-col gap-4 text-sm"><SideMetric icon={<Wind />} label="Wind gusts" value={`${Math.round(current?.wind_gusts_10m ?? 0)} km/h`} /><SideMetric icon={<Droplets />} label="Precipitation" value={`${current?.precipitation ?? 0} mm`} /><SideMetric icon={<Cloud />} label="Cloud cover" value={`${current?.cloud_cover ?? 0}%`} /></div></section>
      <section className="border-t border-[#d7e1e3] pt-5"><h2 className="font-bold">Sun & UV</h2><div className="mt-4 space-y-3 text-sm"><Metric label="Sunrise" value={daily?.sunrise[0] ? formatHour(daily.sunrise[0], timezone, data?.location.utcOffsetSeconds ?? 0) : '—'} /><Metric label="Sunset" value={daily?.sunset[0] ? formatHour(daily.sunset[0], timezone, data?.location.utcOffsetSeconds ?? 0) : '—'} /><Metric label="Peak UV" value={daily?.uv_index_max[0] == null ? '—' : String(Math.round(daily.uv_index_max[0]))} /></div></section>
      <section className="border-t border-[#d7e1e3] pt-5"><h2 className="font-bold">Quick links</h2><div className="mt-2 flex flex-col">{[['Air quality', '/air-quality'], ['Health & activities', '/health-activities'], ['Map', '/radar'], ['Weather brief', '/news']].map(([label, href]) => <button key={href} onClick={() => navigate(href)} className="border-b border-[#e5ebea] py-2 text-left text-sm text-[#087a86]">{label} →</button>)}</div></section>
      <div className="flex items-center gap-2 border-t border-[#d7e1e3] pt-4 text-xs text-[#687d82]"><ArrowUp className="size-3" /><ArrowDown className="size-3" />Temperatures in {unit === 'C' ? 'Celsius' : 'Fahrenheit'}</div>
    </aside></div>
    <footer className="mt-6 border-t border-[#d7e1e3] bg-white"><div className="mx-auto flex max-w-[1180px] flex-wrap items-center justify-between gap-3 px-5 py-5 text-xs text-[#687d82]"><span>Weather data by Open-Meteo</span><span>Forecasts refresh every 10 minutes · Air quality may be delayed</span></div></footer>
  </main>
}

function Metric({ label, value }: { label: string; value: string }) {
  return <div><p className="text-xs text-[#687d82]">{label}</p><p className="mt-1 font-semibold">{value}</p></div>
}

function SideMetric({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return <div className="flex items-center gap-3"><span className="text-[#18899a]">{icon}</span><span className="flex-1 text-[#687d82]">{label}</span><span className="font-semibold">{value}</span></div>
}

function Advice({ icon, title, text }: { icon: React.ReactNode; title: string; text: string }) {
  return <div className="border-b border-[#d7e1e3] py-5"><div className="flex items-center gap-3"><span className="text-[#087a86]">{icon}</span><h2 className="font-bold">{title}</h2></div><p className="mt-2 text-sm leading-6 text-[#687d82]">{text}</p></div>
}