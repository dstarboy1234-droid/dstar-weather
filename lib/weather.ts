export type WeatherLocation = {
  name: string
  country: string
  latitude: number
  longitude: number
  timezone: string
  utcOffsetSeconds: number
}

export type WeatherData = {
  location: WeatherLocation
  current: {
    time: string
    temperature_2m: number
    relative_humidity_2m: number
    apparent_temperature: number
    is_day: number
    precipitation: number
    weather_code: number
    cloud_cover: number
    pressure_msl: number
    wind_speed_10m: number
    wind_direction_10m: number
    wind_gusts_10m: number
  }
  daily: {
    time: string[]
    weather_code: number[]
    temperature_2m_max: number[]
    temperature_2m_min: number[]
    precipitation_probability_max: number[]
    uv_index_max: number[]
    sunrise: string[]
    sunset: string[]
  }
  hourly: {
    time: string[]
    temperature_2m: number[]
    apparent_temperature: number[]
    precipitation_probability: number[]
    precipitation: number[]
    weather_code: number[]
    wind_speed_10m: number[]
    relative_humidity_2m: number[]
  }
  airQuality: {
    time: string
    us_aqi: number | null
    pm2_5: number | null
    pm10: number | null
    ozone: number | null
  } | null
}

export function describeWeatherCode(code: number) {
  if (code === 0) return 'Clear sky'
  if (code <= 3) return ['Mainly clear', 'Partly cloudy', 'Overcast'][code - 1] ?? 'Cloudy'
  if (code === 45 || code === 48) return 'Fog'
  if (code >= 51 && code <= 57) return 'Drizzle'
  if (code >= 61 && code <= 67) return 'Rain'
  if (code >= 71 && code <= 77) return 'Snow'
  if (code >= 80 && code <= 82) return 'Rain showers'
  if (code >= 85 && code <= 86) return 'Snow showers'
  if (code >= 95) return 'Thunderstorm'
  return 'Variable conditions'
}

export function windDirection(degrees: number) {
  return ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][Math.round(degrees / 45) % 8]
}