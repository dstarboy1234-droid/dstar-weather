import { NextRequest, NextResponse } from 'next/server'
import type { WeatherData } from '@/lib/weather'

export const revalidate = 600

const forecastFields = [
  'temperature_2m',
  'relative_humidity_2m',
  'apparent_temperature',
  'is_day',
  'precipitation',
  'weather_code',
  'cloud_cover',
  'pressure_msl',
  'wind_speed_10m',
  'wind_direction_10m',
  'wind_gusts_10m',
]

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl
  const latitudeParam = searchParams.get('latitude')
  const longitudeParam = searchParams.get('longitude')
  let latitude: number
  let longitude: number
  let name = 'Lagos'
  let country = 'Nigeria'

  if (latitudeParam !== null && longitudeParam !== null) {
    latitude = Number(latitudeParam)
    longitude = Number(longitudeParam)
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude) || Math.abs(latitude) > 90 || Math.abs(longitude) > 180) {
      return NextResponse.json({ error: 'Coordinates are invalid.' }, { status: 400 })
    }
    name = 'Your location'
  } else {
    const city = searchParams.get('city')?.trim() || 'Lagos, Nigeria'
    try {
      const geocodingUrl = new URL('https://geocoding-api.open-meteo.com/v1/search')
      geocodingUrl.search = new URLSearchParams({ name: city, count: '1', language: 'en', format: 'json' }).toString()
      const geocodingResponse = await fetch(geocodingUrl, { next: { revalidate: 86400 } })
      if (!geocodingResponse.ok) throw new Error('Geocoding request failed')
      const geocoding = await geocodingResponse.json()
      const result = geocoding.results?.[0]
      if (!result) return NextResponse.json({ error: `No matching place found for "${city}".` }, { status: 404 })
      latitude = result.latitude
      longitude = result.longitude
      name = result.name
      country = result.country ?? ''
    } catch {
      return NextResponse.json({ error: 'Could not look up that place. Please try again.' }, { status: 502 })
    }
  }

  const forecastUrl = new URL('https://api.open-meteo.com/v1/forecast')
  forecastUrl.search = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current: forecastFields.join(','),
    hourly: 'temperature_2m,apparent_temperature,precipitation_probability,precipitation,weather_code,wind_speed_10m,relative_humidity_2m',
    daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,uv_index_max,sunrise,sunset',
    temperature_unit: 'celsius',
    wind_speed_unit: 'kmh',
    precipitation_unit: 'mm',
    timezone: 'auto',
    forecast_days: '16',
  }).toString()

  const airQualityUrl = new URL('https://air-quality-api.open-meteo.com/v1/air-quality')
  airQualityUrl.search = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current: 'us_aqi,pm2_5,pm10,ozone',
    timezone: 'auto',
  }).toString()

  try {
    const [forecastResponse, airQualityResponse] = await Promise.all([
      fetch(forecastUrl, { next: { revalidate: 600 } }),
      fetch(airQualityUrl, { next: { revalidate: 1800 } }),
    ])
    if (!forecastResponse.ok) throw new Error('Forecast request failed')
    const forecast = await forecastResponse.json()
    const airQuality = airQualityResponse.ok ? await airQualityResponse.json() : null

    const data: WeatherData = {
      location: {
        name,
        country,
        latitude,
        longitude,
        timezone: forecast.timezone ?? 'auto',
        utcOffsetSeconds: forecast.utc_offset_seconds ?? 0,
      },
      current: forecast.current,
      hourly: forecast.hourly,
      daily: forecast.daily,
      airQuality: airQuality?.current
        ? {
            time: airQuality.current.time,
            us_aqi: airQuality.current.us_aqi ?? null,
            pm2_5: airQuality.current.pm2_5 ?? null,
            pm10: airQuality.current.pm10 ?? null,
            ozone: airQuality.current.ozone ?? null,
          }
        : null,
    }
    return NextResponse.json(data)
  } catch {
    return NextResponse.json({ error: 'Weather data is temporarily unavailable. Please try again shortly.' }, { status: 502 })
  }
}