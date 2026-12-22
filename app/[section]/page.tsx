import WeatherApp from '@/components/weather-app'

export default async function SectionPage({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params
  return <WeatherApp initialSection={section} />
}