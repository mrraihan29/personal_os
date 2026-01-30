"use client"

import * as React from "react"
import { Cloud, CloudRain, Sun, CloudLightning, CloudSnow, Wind, Loader2, MapPin } from "lucide-react"
import { cn } from "@/lib/utils"
import { Card } from "@/components/ui/card"

interface WeatherData {
  temperature: number
  weathercode: number
}

export function WeatherWidget() {
  const [weather, setWeather] = React.useState<WeatherData | null>(null)
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [locationName, setLocationName] = React.useState<string>("Detecting Location...")

  React.useEffect(() => {
    if (!navigator.geolocation) {
      setError("Geolocation not supported")
      setLoading(false)
      return
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords
          
          // Fetch Weather
          const weatherRes = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true`
          )
          const weatherData = await weatherRes.json()
          
          setWeather({
            temperature: weatherData.current_weather.temperature,
            weathercode: weatherData.current_weather.weathercode,
          })

          // Optional: Reverse Geocoding for city name could go here, 
          // but for now we'll just show coordinates or a generic label if simplicity is preferred.
          // Or we can try to guess timezone region as a proxy.
          // For simplicity in this widget, let's just say "Local Weather" or use a free reverse geocode if needed.
          // Let's stick to "Current Location" to keep it fast and dependency-free.
          setLocationName("Current Location")

        } catch (err) {
          setError("Failed to fetch weather")
        } finally {
          setLoading(false)
        }
      },
      (err) => {
        setError("Location access denied")
        setLoading(false)
        // Fallback to default (e.g. Jakarta) could go here
      }
    )
  }, [])

  const getWeatherIcon = (code: number, className: string = "w-8 h-8 md:w-10 md:h-10 text-black") => {
    // WMO Weather interpretation codes (WW)
    if (code === 0) return <Sun className={className} />
    if (code >= 1 && code <= 3) return <Cloud className={className} />
    if (code >= 45 && code <= 48) return <Wind className={className} />
    if (code >= 51 && code <= 67) return <CloudRain className={className} />
    if (code >= 71 && code <= 77) return <CloudSnow className={className} />
    if (code >= 80 && code <= 82) return <CloudRain className={className} />
    if (code >= 95 && code <= 99) return <CloudLightning className={className} />
    return <Sun className={className} />
  }

  const getWeatherLabel = (code: number) => {
      if (code === 0) return "Clear Sky"
      if (code >= 1 && code <= 3) return "Partly Cloudy"
      if (code >= 45 && code <= 48) return "Foggy"
      if (code >= 51 && code <= 67) return "Raining"
      if (code >= 71 && code <= 77) return "Snowing"
      if (code >= 80 && code <= 82) return "Heavy Rain"
      if (code >= 95 && code <= 99) return "Thunderstorm"
      return "Unknown"
  }

  if (loading) {
    return (
      <Card className="h-full p-5 flex items-center justify-center border-thick shadow-hard bg-neutral-100 border-black animate-pulse">
        <Loader2 className="w-8 h-8 animate-spin text-neutral-400" />
      </Card>
    )
  }

  if (error) {
    return (
      <Card className="h-full p-5 flex flex-col items-center justify-center border-thick shadow-hard bg-neutral-200 border-black text-center">
        <Cloud className="w-8 h-8 text-neutral-500 mb-2" />
        <span className="text-xs font-mono font-bold text-neutral-500">WEATHER OFFLINE</span>
      </Card>
    )
  }

  return (
    <Card className={cn(
        "h-full p-5 flex flex-col justify-between border-thick shadow-hard relative overflow-hidden group transition-all hover:bg-black hover:text-white",
        "bg-cyan-400 text-black border-black" 
    )}>
       <div className="z-10 flex justify-between items-start">
            <div className="flex flex-col">
                <span className="text-xs font-mono uppercase tracking-widest font-bold mb-1">
                    {locationName}
                </span>
                <span className="text-4xl font-black leading-none tracking-tighter">
                    {weather?.temperature}°
                </span>
            </div>
            <div className="p-2 bg-black text-white rounded-none group-hover:bg-white group-hover:text-black transition-colors">
                 {weather && getWeatherIcon(weather.weathercode, "w-6 h-6")}
            </div>
       </div>

       <div className="z-10 mt-auto pt-4">
           <div className="h-px bg-black/20 w-full mb-2 group-hover:bg-white/20" />
           <p className="text-xs font-bold font-mono uppercase">
                {weather && getWeatherLabel(weather.weathercode)}
            </p>
       </div>
    </Card>
  )
}
