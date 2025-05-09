'use client'

import { useState, useEffect } from 'react'
import { 
  getWeatherCorrelation,
  getPrecipitationZones,
  getWeatherSafety,
  getWeatherMarketVolatility,
  getZipTemp,
  getClimateZone
} from '@/services/api'

interface WeatherData {
  zip_code: string
  avg_temperature: number
  avg_precipitation: number
  median_sale_price: number
}

interface PrecipitationZoneData {
  precipitation_zone: string
  zip_count: number
  avg_median_price: number
  avg_price_change_yoy: number
  zone_avg_precipitation: number
}

interface WeatherSafetyData {
  zip: string
  city: string
  state_name: string
  avg_temperature: number
  avg_precipitation: number
  extreme_weather_events: number
}

interface MarketVolatilityData {
  zip: string
  temp_stddev: number
  price_stddev: number
  temp_to_price_volatility_ratio: number
}

interface ZipTempData {
  zip_code: string
  avg_temperature: number
  city: string
  state_name: string
}

interface ClimateZoneData {
  climate_zone: string
  zip_count: number
  avg_temperature: number
  avg_precipitation: number
  avg_median_price: number
}

export default function WeatherImpact() {
  const [selectedMetric, setSelectedMetric] = useState<'temperature' | 'precipitation'>('temperature')
  const [weatherData, setWeatherData] = useState<WeatherData[]>([])
  const [precipitationZones, setPrecipitationZones] = useState<PrecipitationZoneData[]>([])
  const [weatherSafety, setWeatherSafety] = useState<WeatherSafetyData[]>([])
  const [marketVolatility, setMarketVolatility] = useState<MarketVolatilityData[]>([])
  const [zipTemps, setZipTemps] = useState<ZipTempData[]>([])
  const [climateZones, setClimateZones] = useState<ClimateZoneData[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)
        setError(null)
        
        const [
          weatherCorr, 
          precipZones, 
          safety, 
          volatility,
          zipTempData,
          climateZoneData
        ] = await Promise.all([
          getWeatherCorrelation(),
          getPrecipitationZones(),
          getWeatherSafety(),
          getWeatherMarketVolatility(),
          getZipTemp(),
          getClimateZone()
        ])

        // set weather data
        if (Array.isArray(weatherCorr)) {
          setWeatherData(weatherCorr)
        }

        // process and set precipitation zones
        if (precipZones) {
          const zones = Array.isArray(precipZones) ? precipZones : [precipZones]
          const validZones = zones.map(zone => ({
            precipitation_zone: zone.precipitation_zone || 'Unknown Zone',
            zip_count: Number(zone.zip_count) || 0,
            avg_median_price: Number(zone.avg_median_price) || 0,
            avg_price_change_yoy: Number(zone.avg_price_change_yoy) || 0,
            zone_avg_precipitation: Number(zone.zone_avg_precipitation) || 0
          }))
          setPrecipitationZones(validZones)
        }

        // set weather safety data
        if (Array.isArray(safety)) {
          setWeatherSafety(safety)
        }

        // set market volatility data
        if (Array.isArray(volatility)) {
          setMarketVolatility(volatility)
        }

        // set zip temperature data
        if (Array.isArray(zipTempData)) {
          setZipTemps(zipTempData)
        }

        // set climate zone data
        if (Array.isArray(climateZoneData)) {
          setClimateZones(climateZoneData)
        }
      } catch (err) {
        setError('Failed to fetch weather impact data')
        console.error('Error fetching data:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-xl">Loading weather impact data...</div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-xl text-red-600">{error}</div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Weather Impact Dashboard</h1>
        <div className="flex gap-2">
          <button
            onClick={() => setSelectedMetric('temperature')}
            className={`px-4 py-2 rounded-md ${
              selectedMetric === 'temperature' ? 'bg-blue-600 text-white' : 'bg-gray-100'
            }`}
          >
            Temperature
          </button>
          <button
            onClick={() => setSelectedMetric('precipitation')}
            className={`px-4 py-2 rounded-md ${
              selectedMetric === 'precipitation' ? 'bg-blue-600 text-white' : 'bg-gray-100'
            }`}
          >
            Precipitation
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Correlation Chart */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold mb-4">
            {selectedMetric === 'temperature' ? 'Temperature vs Property Value' : 'Precipitation vs Property Value'}
          </h2>
          <div className="h-[400px] bg-gray-50 rounded-lg flex items-center justify-center">
            <p className="text-gray-500">TODO: Chart visualization with real data</p>
          </div>
        </div>

        {/* Summary Statistics */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold mb-4">Summary Statistics</h2>
          <div className="space-y-4">
            <div>
              <p className="text-sm text-gray-500">Average Property Value</p>
              <p className="text-2xl font-semibold">
                ${Math.round(weatherData.reduce((acc, curr) => acc + (curr.median_sale_price || 0), 0) / (weatherData.length || 1)).toLocaleString()}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-500">
                {selectedMetric === 'temperature' ? 'Average Temperature' : 'Average Precipitation'}
              </p>
              <p className="text-2xl font-semibold">
                {selectedMetric === 'temperature' 
                  ? `${Math.round(weatherData.reduce((acc, curr) => acc + (curr.avg_temperature || 0), 0) / (weatherData.length || 1))}°F`
                  : `${(weatherData.reduce((acc, curr) => acc + (curr.avg_precipitation || 0), 0) / (weatherData.length || 1)).toFixed(1)} inches`}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Market Volatility</p>
              <p className="text-2xl font-semibold">
                {marketVolatility[0]?.temp_to_price_volatility_ratio?.toFixed(2) || 'N/A'}
              </p>
            </div>
          </div>
        </div>

        {/* Zip Temperature Analysis */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold mb-4">Zip Code Temperature Analysis</h2>
          <div className="max-h-[400px] overflow-y-auto">
            <table className="min-w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-2 text-left text-sm font-medium text-gray-500">Zip Code</th>
                  <th className="px-4 py-2 text-left text-sm font-medium text-gray-500">Location</th>
                  <th className="px-4 py-2 text-left text-sm font-medium text-gray-500">Temperature</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {zipTemps.map((zip) => (
                  <tr key={zip.zip_code}>
                    <td className="px-4 py-2 text-sm">{zip.zip_code}</td>
                    <td className="px-4 py-2 text-sm">{`${zip.city}, ${zip.state_name}`}</td>
                    <td className="px-4 py-2 text-sm">{zip.avg_temperature.toFixed(1)}°F</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Climate Zone Analysis */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold mb-4">Climate Zone Analysis</h2>
          <div className="space-y-4">
            {climateZones.map((zone) => (
              <div key={zone.climate_zone} className="p-4 bg-gray-50 rounded-lg">
                <h3 className="font-semibold mb-2">{zone.climate_zone}</h3>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <p className="text-gray-600">Zip Codes</p>
                    <p className="font-medium">{zone.zip_count}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Avg Temperature</p>
                    <p className="font-medium">{zone.avg_temperature.toFixed(1)}°F</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Avg Precipitation</p>
                    <p className="font-medium">{zone.avg_precipitation.toFixed(1)} inches</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Avg Price</p>
                    <p className="font-medium">${Math.round(zone.avg_median_price).toLocaleString()}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Regional Analysis */}
        <div className="bg-white p-6 rounded-lg shadow-md lg:col-span-2">
          <h2 className="text-xl font-semibold mb-4">Regional Analysis</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {precipitationZones.map((zone, index) => (
              <div key={`${zone.precipitation_zone}-${index}`} className="p-4 bg-gray-50 rounded-lg">
                <h3 className="font-semibold mb-2">{zone.precipitation_zone}</h3>
                <div className="space-y-2">
                  <p className="text-sm text-gray-600">
                    {zone.zip_count} zip codes with average price ${Math.round(zone.avg_median_price).toLocaleString()}
                  </p>
                  <p className="text-sm text-gray-600">
                    Year-over-year change: {zone.avg_price_change_yoy.toFixed(1)}%
                  </p>
                  <p className="text-sm text-gray-600">
                    Average precipitation: {zone.zone_avg_precipitation.toFixed(1)} inches
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Weather Safety Analysis */}
        <div className="bg-white p-6 rounded-lg shadow-md lg:col-span-2">
          <h2 className="text-xl font-semibold mb-4">Weather Safety Analysis</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {weatherSafety.slice(0, 3).map((area) => (
              <div key={area.zip} className="p-4 bg-gray-50 rounded-lg">
                <h3 className="font-semibold mb-2">{area.city}, {area.state_name}</h3>
                <p className="text-sm text-gray-600">
                  Temperature: {Math.round(area.avg_temperature)}°F
                </p>
                <p className="text-sm text-gray-600">
                  Precipitation: {area.avg_precipitation.toFixed(1)} inches
                </p>
                <p className="text-sm text-gray-600">
                  Extreme weather events: {area.extreme_weather_events}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
} 