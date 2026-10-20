'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import { z } from 'zod'
import { CloudRain, CloudSun, Droplets, Menu, Navigation, Search, Sun, Wind, X } from 'lucide-react'

const forecastSchema = z.object({
  day: z.string(),
  date: z.string(),
  icon: z.enum(['sunny', 'partly', 'rain']),
  high: z.number(),
  low: z.number(),
  detail: z.string(),
})

const forecast = [
  { day: 'Today', date: 'Oct 20', icon: 'partly', high: 30, low: 25, detail: 'A blend of clouds and sun' },
  { day: 'Wed', date: 'Oct 21', icon: 'rain', high: 29, low: 24, detail: 'A couple of showers' },
  { day: 'Thu', date: 'Oct 22', icon: 'rain', high: 28, low: 24, detail: 'Cloudy with a shower' },
  { day: 'Fri', date: 'Oct 23', icon: 'partly', high: 30, low: 25, detail: 'Mostly cloudy' },
  { day: 'Sat', date: 'Oct 24', icon: 'sunny', high: 31, low: 25, detail: 'Mostly sunny' },
  { day: 'Sun', date: 'Oct 25', icon: 'sunny', high: 31, low: 25, detail: 'Sunny to partly cloudy' },
  { day: 'Mon', date: 'Oct 26', icon: 'rain', high: 29, low: 24, detail: 'Thunderstorms possible' },
].map((item) => forecastSchema.parse(item))

const locations = ['Lagos', 'Abuja', 'Port Harcourt', 'Kano', 'Ibadan', 'Enugu', 'Benin City']
const navItems = [
  ['Today', '/today'], ['Hourly', '/hourly'], ['Daily', '/daily'], ['Radar', '/radar'], ['MinuteCast', '/minutecast'], ['Monthly', '/monthly'], ['Air Quality', '/air-quality'], ['Health & Activities', '/health-activities'],
]

function WeatherIcon({ type, className = '' }: { type: string; className?: string }) {
  if (type === 'rain') return <CloudRain className={className} aria-label="Rain" />
  if (type === 'sunny') return <Sun className={className} aria-label="Sunny" />
  return <CloudSun className={className} aria-label="Partly cloudy" />
}

export default function Page() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [showLocations, setShowLocations] = useState(false)
  const [query, setQuery] = useState('')
  const visibleLocations = useMemo(() => locations.filter((location) => location.toLowerCase().includes(query.toLowerCase())), [query])

  return (
    <main className="min-h-screen bg-[#f4f8fb] text-[#16324a]">
      <header className="border-b border-[#dce7ee] bg-white">
        <div className="mx-auto flex max-w-[1180px] items-center gap-5 px-5 py-4">
          <button className="rounded-lg p-2 hover:bg-[#eef6fa] md:hidden" onClick={() => setMenuOpen(!menuOpen)} aria-label="Open navigation">
            {menuOpen ? <X /> : <Menu />}
          </button>
          <Link href="/" className="flex items-center gap-2 text-2xl font-extrabold tracking-tight text-[#07689f]">weather<span className="text-[#f5a623]">ly</span></Link>
          <nav className={`${menuOpen ? 'flex' : 'hidden'} absolute left-4 right-4 top-20 z-10 flex-col gap-1 rounded-xl border border-[#dce7ee] bg-white p-3 shadow-xl md:static md:flex md:flex-row md:items-center md:border-0 md:p-0 md:shadow-none`}>
            <Link className="rounded-lg px-3 py-2 text-sm font-semibold text-[#07689f]" href="/">Weather</Link>
            <Link className="rounded-lg px-3 py-2 text-sm font-semibold hover:bg-[#eef6fa]" href="/maps">Maps</Link>
            <Link className="rounded-lg px-3 py-2 text-sm font-semibold hover:bg-[#eef6fa]" href="/news">News</Link>
            <Link className="rounded-lg px-3 py-2 text-sm font-semibold hover:bg-[#eef6fa]" href="/video">Video</Link>
          </nav>
          <div className="ml-auto flex items-center gap-3 text-sm font-semibold"><Link href="/favorites" className="hidden sm:block">Favorites</Link><Link href="/settings" className="rounded-lg border border-[#cddde6] px-3 py-2">Settings</Link></div>
        </div>
      </header>

      <section className="border-b border-[#dce7ee] bg-white">
        <div className="mx-auto max-w-[1180px] px-5 py-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div><div className="flex items-center gap-2 text-sm font-semibold text-[#5f788c]"><Navigation className="size-4" /> Nigeria / Lagos</div><h1 className="mt-1 text-2xl font-bold">Lagos Weather</h1></div>
            <label className="flex min-w-[250px] flex-1 items-center gap-2 rounded-full border border-[#ccdce6] bg-[#f9fcfe] px-4 py-2.5 md:max-w-[360px]"><Search className="size-4 text-[#7890a0]" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search city or region" className="w-full bg-transparent text-sm outline-none" aria-label="Search city or region" /></label>
          </div>
          <div className="mt-4 flex gap-1 overflow-x-auto pb-1">{navItems.map(([label, href], index) => <Link key={href} href={href} className={`whitespace-nowrap rounded-lg px-3 py-2 text-sm font-semibold ${index === 0 ? 'bg-[#e5f3fb] text-[#07689f]' : 'text-[#5f788c] hover:bg-[#f0f6f9]'}`}>{label}</Link>)}</div>
        </div>
      </section>

      <div className="mx-auto grid max-w-[1180px] gap-6 px-5 py-6 lg:grid-cols-[1fr_300px]">
        <div className="flex flex-col gap-6">
          <section className="overflow-hidden rounded-2xl bg-gradient-to-br from-[#126b9d] to-[#073e6a] p-6 text-white shadow-sm sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-5"><div><p className="text-sm font-semibold text-white/75">Tuesday, October 20 · 11:42 AM</p><p className="mt-3 text-lg font-semibold">Current conditions</p><div className="mt-1 flex items-center gap-4"><span className="text-7xl font-extrabold tracking-tight">29°</span><div><p className="text-2xl font-bold">Partly sunny</p><p className="text-sm text-white/75">Feels like 33°</p></div></div></div><CloudSun className="size-24 text-[#ffd166]" strokeWidth={1.2} /></div>
            <div className="mt-8 grid grid-cols-2 gap-3 border-t border-white/20 pt-5 text-sm sm:grid-cols-4"><div><p className="text-white/65">High / Low</p><p className="mt-1 font-bold">30° / 25°</p></div><div><p className="text-white/65">Wind</p><p className="mt-1 font-bold">SW 13 km/h</p></div><div><p className="text-white/65">Humidity</p><p className="mt-1 font-bold">79%</p></div><div><p className="text-white/65">Visibility</p><p className="mt-1 font-bold">10 km</p></div></div>
          </section>

          <section className="rounded-2xl border border-[#dce7ee] bg-white p-5 shadow-sm sm:p-6"><div className="flex items-center justify-between"><div><h2 className="text-xl font-bold">7-day forecast</h2><p className="mt-1 text-sm text-[#6d8393]">Plan your week with confidence</p></div><Link href="/daily" className="text-sm font-bold text-[#07689f]">View full forecast →</Link></div><div className="mt-5 grid gap-2 sm:grid-cols-4 lg:grid-cols-7">{forecast.map((day) => <Link href={`/daily/${day.day.toLowerCase()}`} key={day.day} className="rounded-xl border border-[#e2ebf0] p-3 transition hover:-translate-y-0.5 hover:border-[#99c9e1] hover:shadow-sm"><p className="text-sm font-bold">{day.day}</p><p className="text-xs text-[#7890a0]">{day.date}</p><WeatherIcon type={day.icon} className={`my-4 size-9 ${day.icon === 'rain' ? 'text-[#4d9ac4]' : day.icon === 'sunny' ? 'text-[#f5a623]' : 'text-[#e69a27]'}`} /><p className="text-sm font-bold">{day.high}° <span className="font-normal text-[#89a0ad]">{day.low}°</span></p><p className="mt-2 text-xs leading-4 text-[#6d8393]">{day.detail}</p></Link>)}</div></section>

          <section className="grid gap-6 md:grid-cols-2"><div className="rounded-2xl border border-[#dce7ee] bg-white p-6"><h2 className="text-xl font-bold">Today&apos;s details</h2><div className="mt-5 grid grid-cols-2 gap-5 text-sm"><div className="flex items-center gap-3"><Wind className="size-5 text-[#4d9ac4]" /><div><p className="text-[#7890a0]">Wind gusts</p><p className="font-bold">24 km/h</p></div></div><div className="flex items-center gap-3"><Droplets className="size-5 text-[#4d9ac4]" /><div><p className="text-[#7890a0]">Dew point</p><p className="font-bold">25°</p></div></div></div><Link href="/hourly" className="mt-6 inline-block text-sm font-bold text-[#07689f]">See hourly details →</Link></div><div className="rounded-2xl border border-[#dce7ee] bg-white p-6"><h2 className="text-xl font-bold">Rain chances</h2><p className="mt-1 text-sm text-[#7890a0]">Next 12 hours</p><div className="mt-6 flex items-end gap-2">{[18, 20, 42, 58, 35, 24, 18, 12].map((height, index) => <div key={index} className="flex flex-1 flex-col items-center gap-2"><span className="text-[10px] text-[#7890a0]">{height}%</span><div className="w-full rounded-t-md bg-[#8bc8e5]" style={{ height: `${height}px` }} /><span className="text-[10px] text-[#7890a0]">{index + 12}h</span></div>)}</div></div></section>
        </div>

        <aside className="flex flex-col gap-6"><section className="rounded-2xl border border-[#dce7ee] bg-white p-5 shadow-sm"><div className="flex items-center justify-between"><h2 className="font-bold">My locations</h2><button onClick={() => setShowLocations(!showLocations)} className="text-sm font-bold text-[#07689f]">{showLocations ? 'Less' : 'More'}</button></div><div className="mt-4 flex flex-col gap-1">{visibleLocations.slice(0, showLocations ? locations.length : 3).map((location, index) => <Link key={location} href={`/locations/${location.toLowerCase().replaceAll(' ', '-')}`} className={`flex items-center justify-between rounded-lg px-3 py-3 text-sm hover:bg-[#eef6fa] ${index === 0 ? 'bg-[#eef6fa] font-bold text-[#07689f]' : ''}`}><span>{location}</span><span className="text-xs text-[#7890a0]">{index % 2 ? 'Rain' : '29°'} →</span></Link>)}</div></section><section className="rounded-2xl bg-[#fff8e9] p-5"><p className="text-xs font-bold uppercase tracking-wider text-[#b87700]">Air quality</p><p className="mt-2 text-2xl font-extrabold text-[#765000]">Good</p><p className="mt-1 text-sm text-[#8c6d2c]">Enjoy normal outdoor activities.</p><Link href="/air-quality" className="mt-4 inline-block text-sm font-bold text-[#a36b00]">More about air quality →</Link></section><section className="rounded-2xl border border-[#dce7ee] bg-white p-5"><p className="text-sm font-bold">Weather news</p><p className="mt-3 font-semibold leading-5">Tropical showers return across southern Nigeria this week</p><p className="mt-2 text-xs text-[#7890a0]">Updated 2 hours ago</p><Link href="/news" className="mt-4 inline-block text-sm font-bold text-[#07689f]">Read all news →</Link></section></aside>
      </div>
      <footer className="border-t border-[#dce7ee] bg-white"><div className="mx-auto flex max-w-[1180px] flex-wrap gap-5 px-5 py-6 text-sm text-[#6d8393]"><span>© 2026 Weatherly</span><Link href="/about">About</Link><Link href="/privacy">Privacy</Link><Link href="/contact">Contact</Link></div></footer>
    </main>
  )
}
