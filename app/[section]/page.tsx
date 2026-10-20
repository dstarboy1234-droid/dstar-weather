import Link from 'next/link'
import { ArrowLeft, CloudRain, Map, Newspaper, PlaySquare, Wind } from 'lucide-react'

const content: Record<string, { title: string; eyebrow: string; description: string }> = {
  today: { title: 'Today in Lagos', eyebrow: 'Current weather', description: 'A closer look at the conditions shaping your day, from temperature and wind to rain chances.' },
  hourly: { title: 'Hourly forecast', eyebrow: 'Forecast detail', description: 'Track the changing sky hour by hour with a clear look at temperature, wind, and precipitation.' },
  daily: { title: 'Daily forecast', eyebrow: '7-day outlook', description: 'Your week at a glance, with practical details for planning commutes, errands, and outdoor time.' },
  radar: { title: 'Weather maps', eyebrow: 'Radar', description: 'Follow incoming rain and cloud cover across Lagos and the surrounding region.' },
  minutecast: { title: 'MinuteCast', eyebrow: 'Next 120 minutes', description: 'Minute-by-minute precipitation guidance for your exact location.' },
  monthly: { title: 'Monthly outlook', eyebrow: 'Long range', description: 'A simple view of typical conditions and the forecast trend for the month ahead.' },
  'air-quality': { title: 'Air quality', eyebrow: 'Health & safety', description: 'Lagos air quality is currently good. Normal outdoor activities are encouraged.' },
  'health-activities': { title: 'Health & activities', eyebrow: 'Plan your day', description: 'See how the weather may affect running, travel, gardening, and other activities.' },
  maps: { title: 'Weather maps', eyebrow: 'Explore', description: 'Explore weather patterns and regional conditions with our map collection.' },
  news: { title: 'Weather news', eyebrow: 'Stories & insights', description: 'The latest local weather stories, explained clearly and without the noise.' },
  video: { title: 'Weather video', eyebrow: 'Watch', description: 'Short, useful weather explainers and forecasts for Lagos and Nigeria.' },
  favorites: { title: 'My favorites', eyebrow: 'Saved places', description: 'Keep the locations you check most close at hand.' },
  settings: { title: 'Settings', eyebrow: 'Preferences', description: 'Choose your units, notification preferences, and forecast display.' },
}

export default async function SectionPage({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params
  const item = content[section] ?? { title: 'Lagos weather', eyebrow: 'Weatherly', description: 'Weather information for your day, your week, and wherever you are going next.' }
  return <main className="min-h-screen bg-[#f4f8fb] text-[#16324a]"><header className="border-b border-[#dce7ee] bg-white"><div className="mx-auto flex max-w-[1180px] items-center justify-between px-5 py-4"><Link href="/" className="text-2xl font-extrabold tracking-tight text-[#07689f]">weather<span className="text-[#f5a623]">ly</span></Link><Link href="/" className="flex items-center gap-2 text-sm font-bold text-[#07689f]"><ArrowLeft className="size-4" /> Back to weather</Link></div></header><div className="mx-auto max-w-[920px] px-5 py-16"><p className="text-sm font-bold uppercase tracking-[0.2em] text-[#4d9ac4]">{item.eyebrow}</p><h1 className="mt-3 text-4xl font-extrabold tracking-tight sm:text-5xl">{item.title}</h1><p className="mt-4 max-w-2xl text-lg leading-8 text-[#6d8393]">{item.description}</p><section className="mt-10 grid gap-5 sm:grid-cols-3"><div className="rounded-2xl bg-[#126b9d] p-6 text-white"><CloudRain className="size-8 text-[#ffd166]" /><p className="mt-8 text-sm text-white/70">Precipitation</p><p className="mt-1 text-3xl font-bold">42%</p></div><div className="rounded-2xl border border-[#dce7ee] bg-white p-6"><Wind className="size-8 text-[#4d9ac4]" /><p className="mt-8 text-sm text-[#7890a0]">Wind</p><p className="mt-1 text-3xl font-bold">13 km/h</p></div><div className="rounded-2xl border border-[#dce7ee] bg-white p-6"><Map className="size-8 text-[#4d9ac4]" /><p className="mt-8 text-sm text-[#7890a0]">Location</p><p className="mt-1 text-3xl font-bold">Lagos</p></div></section><div className="mt-8 rounded-2xl border border-[#dce7ee] bg-white p-6"><h2 className="text-xl font-bold">Explore more</h2><div className="mt-4 flex flex-wrap gap-3"><Link href="/news" className="flex items-center gap-2 rounded-lg bg-[#eef6fa] px-4 py-3 text-sm font-bold text-[#07689f]"><Newspaper className="size-4" /> Weather news</Link><Link href="/video" className="flex items-center gap-2 rounded-lg bg-[#eef6fa] px-4 py-3 text-sm font-bold text-[#07689f]"><PlaySquare className="size-4" /> Forecast videos</Link></div></div></div></main>
}
