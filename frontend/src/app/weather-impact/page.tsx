'use client'

import { useState, useEffect } from 'react'
import { 
  getPrecipitationZones,
  getWeatherMarketVolatility,
  getZipTemp,
  getClimateZone
} from '@/services/api'

// interface defs for diff data types used in weather impact analysis

// data structure for precipitation zones and their impact on property values
interface PrecipitationZoneData {
  precipitation_zone: string
  zip_count: number
  avg_median_price: number
  avg_price_change_yoy: number
  zone_avg_precipitation: number
}

// data structure for market volatility metrics related to temp changes
interface MarketVolatilityData {
  zip: string
  temp_stddev: number        // standard deviation of temp
  price_stddev: number       // standard deviation of prices
  temp_to_price_volatility_ratio: number  // corr btw temp and price volatility
}

// data structure for avg temp by zip code
interface ZipTempData {
  zip: string
  avg_temperature: number
}

// data structure for climate zone analysis including listings and weather data
interface ClimateZoneData {
  zip_code: string
  period_begin: string
  period_end: string
  new_listings: number | null
  avg_temp: number
  total_prcp: number
}

// weather impact dashboard component
export default function WeatherImpact() {
  // state management for diff data types
  const [precipitationZones, setPrecipitationZones] = useState<PrecipitationZoneData[]>([])
  const [marketVolatility, setMarketVolatility] = useState<MarketVolatilityData[]>([])
  const [zipTemps, setZipTemps] = useState<ZipTempData[]>([])
  const [climateZones, setClimateZones] = useState<ClimateZoneData[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // fetch data
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)
        setError(null)
        
        // fetch all data in parallel for better performance
        const [
          precipZones, 
          volatility,
          zipTempData,
          climateZoneData
        ] = await Promise.all([
          getPrecipitationZones(),
          getWeatherMarketVolatility(),
          getZipTemp(),
          getClimateZone()
        ])

        // process and validate precipitation zones data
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

        // set market volatility data
        if (Array.isArray(volatility)) {
          setMarketVolatility(volatility)
        }

        // set zip temp data
        if (Array.isArray(zipTempData)) {
          const validZipTemps = zipTempData.map(zip => ({
            zip: zip.zip || 'Unknown',
            avg_temperature: typeof zip.avg_temperature === 'number' ? zip.avg_temperature : 0
          })).filter(zip => zip.zip !== 'Unknown' && zip.avg_temperature > 0)
          setZipTemps(validZipTemps)
        }

        // set climate zone data
        if (Array.isArray(climateZoneData)) {
          const validClimateZones = climateZoneData.map(zone => ({
            zip_code: zone.zip_code || 'Unknown Zone',
            period_begin: zone.period_begin || 'Unknown Period',
            period_end: zone.period_end || 'Unknown Period',
            new_listings: zone.new_listings || null,
            avg_temp: Number(zone.avg_temp) || 0,
            total_prcp: Number(zone.total_prcp) || 0
          }))
          setClimateZones(validClimateZones)
        }
      } catch (err) {
        console.error('Error in fetchData:', err)
        setError('Failed to fetch weather impact data')
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  // loading state UI
  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading weather impact data...</p>
        </div>
      </div>
    )
  }

  // error state UI
  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600">{error}</p>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* dashboard header */}
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Weather Impact Dashboard</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* market volatility analysis table */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold mb-4">Market Volatility by Zip Code</h2>
          <div className="max-h-[400px] overflow-y-auto">
            <table className="min-w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-2 text-left text-sm font-medium text-gray-500">Zip Code</th>
                  <th className="px-4 py-2 text-left text-sm font-medium text-gray-500">Temp Std Dev</th>
                  <th className="px-4 py-2 text-left text-sm font-medium text-gray-500">Price Std Dev</th>
                  <th className="px-4 py-2 text-left text-sm font-medium text-gray-500">Volatility Ratio</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {marketVolatility.map((v, idx) => (
                  <tr key={`${v.zip}-${idx}`}>
                    <td className="px-4 py-2 text-sm">{v.zip}</td>
                    <td className="px-4 py-2 text-sm">{v.temp_stddev.toFixed(2)}</td>
                    <td className="px-4 py-2 text-sm">{v.price_stddev.toFixed(2)}</td>
                    <td className="px-4 py-2 text-sm">{v.temp_to_price_volatility_ratio.toFixed(4)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* temp analysis by zip code */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold mb-4">Zip Code Temperature Analysis</h2>
          <div className="max-h-[400px] overflow-y-auto">
            <table className="min-w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-2 text-left text-sm font-medium text-gray-500">Zip Code</th>
                  <th className="px-4 py-2 text-left text-sm font-medium text-gray-500">Temperature</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {zipTemps.map((zip, index) => (
                  <tr key={`${zip.zip}-${index}`}>
                    <td className="px-4 py-2 text-sm">{zip.zip}</td>
                    <td className="px-4 py-2 text-sm">
                      {zip.avg_temperature > 0 
                        ? `${zip.avg_temperature.toFixed(1)}°F`
                        : 'Temperature data unavailable'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* climate zone analysis section */}
        <div className="bg-white p-6 rounded-lg shadow-md lg:col-span-2">
          <h2 className="text-xl font-semibold mb-4">Climate Zone Analysis</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {climateZones && climateZones.length > 0 ? (
              climateZones.map((zone, index) => (
                <div key={`${zone.zip_code}-${zone.period_begin}-${index}`} className="p-4 bg-gray-50 rounded-lg">
                  <h3 className="font-semibold mb-2">Zip Code: {zone.zip_code}</h3>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div>
                      <p className="text-gray-600">Period</p>
                      <p className="font-medium">{zone.period_begin} to {zone.period_end}</p>
                    </div>
                    <div>
                      <p className="text-gray-600">New Listings</p>
                      <p className="font-medium">{zone.new_listings || 0}</p>
                    </div>
                    <div>
                      <p className="text-gray-600">Average Temperature</p>
                      <p className="font-medium">
                        {typeof zone.avg_temp === 'number' ? zone.avg_temp.toFixed(1) + '°F' : 'N/A'}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-600">Total Precipitation</p>
                      <p className="font-medium">
                        {typeof zone.total_prcp === 'number' ? zone.total_prcp.toFixed(2) + ' inches' : 'N/A'}
                      </p>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-gray-500">No climate zone data available</p>
            )}
          </div>
        </div>

        {/* regional analysis section */}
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
      </div>
    </div>
  )
}