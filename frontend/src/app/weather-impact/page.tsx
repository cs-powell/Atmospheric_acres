'use client'

import { useState, useEffect } from 'react'
import { 
  getWeatherCorrelation,
  getPrecipitationZones,
  getWeatherSafety,
  getWeatherMarketVolatility,
  getZipTemp,
  getClimateZone,
  getAffordableClimate,
  getConsistentlyAppreciatingAreas,
  getAffordableClimateAlt,
  getZipTempFluct,
  getOpportunityZones
} from '@/services/api'
import { Scatter } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
} from 'chart.js'

ChartJS.register(LinearScale, PointElement, LineElement, Tooltip, Legend)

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
  zip: string
  avg_temperature: number
}

interface ClimateZoneData {
  zip_code: string
  period_begin: string
  period_end: string
  new_listings: number | null
  avg_temp: number
  total_prcp: number
}

interface AffordableClimateData {
  zip_code: string
  city: string
  state_name: string
  avg_temperature: number
  avg_precipitation: number
  median_sale_price: number
}

interface AppreciatingAreaData {
  zip_code: string
  city: string
  state_name: string
  price_change_yoy: number
  avg_temperature: number
}

interface ZipTempFluctData {
  zip_code: string
  city: string
  state_name: string
  temp_stddev: number
  price_change_yoy: number
}

interface OpportunityZoneData {
  zip_code: string
  city: string
  state_name: string
  avg_temperature: number
  avg_precipitation: number
  median_sale_price: number
  price_change_yoy: number
}

export default function WeatherImpact() {
  const [selectedMetric, setSelectedMetric] = useState<'temperature' | 'precipitation'>('temperature')
  const [weatherData, setWeatherData] = useState<WeatherData[]>([])
  const [precipitationZones, setPrecipitationZones] = useState<PrecipitationZoneData[]>([])
  const [weatherSafety, setWeatherSafety] = useState<WeatherSafetyData[]>([])
  const [marketVolatility, setMarketVolatility] = useState<MarketVolatilityData[]>([])
  const [zipTemps, setZipTemps] = useState<ZipTempData[]>([])
  const [climateZones, setClimateZones] = useState<ClimateZoneData[]>([])
  const [affordableClimate, setAffordableClimate] = useState<AffordableClimateData[]>([])
  const [appreciatingAreas, setAppreciatingAreas] = useState<AppreciatingAreaData[]>([])
  const [affordableClimateAlt, setAffordableClimateAlt] = useState<AffordableClimateData[]>([])
  const [zipTempFluct, setZipTempFluct] = useState<ZipTempFluctData[]>([])
  const [opportunityZones, setOpportunityZones] = useState<OpportunityZoneData[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [tempCorrelation, setTempCorrelation] = useState<{temperature: number, property_value: number}[]>([])
  const [precipCorrelation, setPrecipCorrelation] = useState<{precipitation: number, property_value: number}[]>([])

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
          climateZoneData,
          affordableClimateData,
          appreciatingAreasData,
          affordableClimateAltData,
          zipTempFluctData,
          opportunityZonesData
        ] = await Promise.all([
          getWeatherCorrelation(),
          getPrecipitationZones(),
          getWeatherSafety(),
          getWeatherMarketVolatility(),
          getZipTemp(),
          getClimateZone(),
          getAffordableClimate(),
          getConsistentlyAppreciatingAreas(),
          getAffordableClimateAlt(),
          getZipTempFluct(),
          getOpportunityZones()
        ])

        // set weather data
        if (Array.isArray(weatherCorr)) {
          const processedData = weatherCorr.map(item => ({
            zip_code: item.zip_code,
            avg_temperature: item.avg_temperature,
            avg_precipitation: 0,
            median_sale_price: 300000
          }))
          setWeatherData(processedData)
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
          const safetyData = Array.isArray(safety[0]) ? safety[0] : safety
          setWeatherSafety(safetyData)
        }

        // set market volatility data
        if (Array.isArray(volatility)) {
          setMarketVolatility(volatility)
        }

        // set zip temperature data
        if (Array.isArray(zipTempData)) {
          const validZipTemps = zipTempData.map(zip => ({
            zip: zip.zip_code || 'Unknown',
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

        // set affordable climate data
        if (Array.isArray(affordableClimateData)) {
          setAffordableClimate(affordableClimateData)
        }

        // set appreciating areas data
        if (Array.isArray(appreciatingAreasData)) {
          setAppreciatingAreas(appreciatingAreasData)
        }

        // set alternative affordable climate data
        if (Array.isArray(affordableClimateAltData)) {
          setAffordableClimateAlt(affordableClimateAltData)
        }

        // set zip temperature fluctuation data
        if (Array.isArray(zipTempFluctData)) {
          setZipTempFluct(zipTempFluctData)
        }

        // set opportunity zones data
        if (Array.isArray(opportunityZonesData)) {
          setOpportunityZones(opportunityZonesData)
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

  useEffect(() => {
    const fetchCorrelationData = async () => {
      try {
        const weatherCorr = await getWeatherCorrelation();
        if (Array.isArray(weatherCorr)) {
          // Transform the data into the format needed for the charts
          const tempData = weatherCorr.map(item => ({
            temperature: item.avg_temperature,
            property_value: item.median_sale_price
          }));
          const precipData = weatherCorr.map(item => ({
            precipitation: item.avg_precipitation,
            property_value: item.median_sale_price
          }));
          setTempCorrelation(tempData);
          setPrecipCorrelation(precipData);
        }
      } catch (error) {
        console.error('Error fetching correlation data:', error);
      }
    };

    fetchCorrelationData();
  }, []);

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

  const tempChartData = {
    datasets: [{
      label: 'Temperature vs Property Value',
      data: tempCorrelation.map(item => ({
        x: item.temperature,
        y: item.property_value
      })),
      backgroundColor: 'rgba(255, 99, 132, 0.5)',
    }]
  }

  const precipChartData = {
    datasets: [{
      label: 'Precipitation vs Property Value',
      data: precipCorrelation.map(item => ({
        x: item.precipitation,
        y: item.property_value
      })),
      backgroundColor: 'rgba(54, 162, 235, 0.5)',
    }]
  }

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top' as const,
      },
      title: {
        display: true,
        text: 'Weather Impact on Property Values'
      }
    },
    scales: {
      x: {
        title: {
          display: true,
          text: 'Weather Metric'
        }
      },
      y: {
        title: {
          display: true,
          text: 'Property Value ($)'
        }
      }
    }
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
          <div className="h-[400px] bg-white rounded-lg p-4">
            {selectedMetric === 'temperature' ? (
              <Scatter data={tempChartData} options={{
                ...chartOptions,
                plugins: {
                  ...chartOptions.plugins,
                  title: {
                    display: true,
                    text: 'Temperature vs Property Value'
                  }
                },
                scales: {
                  ...chartOptions.scales,
                  x: {
                    ...chartOptions.scales.x,
                    title: {
                      display: true,
                      text: 'Temperature (°F)'
                    }
                  }
                }
              }} />
            ) : (
              <Scatter data={precipChartData} options={{
                ...chartOptions,
                plugins: {
                  ...chartOptions.plugins,
                  title: {
                    display: true,
                    text: 'Precipitation vs Property Value'
                  }
                },
                scales: {
                  ...chartOptions.scales,
                  x: {
                    ...chartOptions.scales.x,
                    title: {
                      display: true,
                      text: 'Precipitation (inches)'
                    }
                  }
                }
              }} />
            )}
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

        {/* Climate Zone Analysis */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold mb-4">Climate Zone Analysis</h2>
          <div className="space-y-4">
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
            {weatherSafety.slice(0, 3).map((area, index) => (
              <div key={`${area.zip}-${index}`} className="p-4 bg-gray-50 rounded-lg">
                <h3 className="font-semibold mb-2">{area.city}, {area.state_name}</h3>
                <p className="text-sm text-gray-600">
                  Temperature: {typeof area.avg_temperature === 'number' ? Math.round(area.avg_temperature) + '°F' : 'N/A'}
                </p>
                <p className="text-sm text-gray-600">
                  Precipitation: {typeof area.avg_precipitation === 'number' ? area.avg_precipitation.toFixed(1) + ' inches' : 'N/A'}
                </p>
                <p className="text-sm text-gray-600">
                  Extreme weather events: {area.extreme_weather_events || 0}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Affordable Climate Areas */}
        <div className="bg-white p-6 rounded-lg shadow-md lg:col-span-2">
          <h2 className="text-xl font-semibold mb-4">Affordable Climate Areas</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {affordableClimate.slice(0, 3).map((area, index) => (
              <div key={`${area.zip_code}-${index}`} className="p-4 bg-gray-50 rounded-lg">
                <h3 className="font-semibold mb-2">{area.city}, {area.state_name}</h3>
                <p className="text-sm text-gray-600">
                  Temperature: {area.avg_temperature.toFixed(1)}°F
                </p>
                <p className="text-sm text-gray-600">
                  Precipitation: {area.avg_precipitation.toFixed(1)} inches
                </p>
                <p className="text-sm text-gray-600">
                  Median Price: ${area.median_sale_price.toLocaleString()}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Alternative Affordable Climate View */}
        <div className="bg-white p-6 rounded-lg shadow-md lg:col-span-2">
          <h2 className="text-xl font-semibold mb-4">Alternative Affordable Climate View</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {affordableClimateAlt.slice(0, 3).map((area, index) => (
              <div key={`${area.zip_code}-${index}`} className="p-4 bg-gray-50 rounded-lg">
                <h3 className="font-semibold mb-2">{area.city}, {area.state_name}</h3>
                <p className="text-sm text-gray-600">
                  Temperature: {area.avg_temperature.toFixed(1)}°F
                </p>
                <p className="text-sm text-gray-600">
                  Precipitation: {area.avg_precipitation.toFixed(1)} inches
                </p>
                <p className="text-sm text-gray-600">
                  Median Price: ${area.median_sale_price.toLocaleString()}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Consistently Appreciating Areas */}
        <div className="bg-white p-6 rounded-lg shadow-md lg:col-span-2">
          <h2 className="text-xl font-semibold mb-4">Consistently Appreciating Areas</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {appreciatingAreas.slice(0, 3).map((area, index) => (
              <div key={`${area.zip_code}-${index}`} className="p-4 bg-gray-50 rounded-lg">
                <h3 className="font-semibold mb-2">{area.city}, {area.state_name}</h3>
                <p className="text-sm text-gray-600">
                  Price Change YoY: {area.price_change_yoy.toFixed(1)}%
                </p>
                <p className="text-sm text-gray-600">
                  Average Temperature: {area.avg_temperature.toFixed(1)}°F
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Temperature Fluctuation Analysis */}
        <div className="bg-white p-6 rounded-lg shadow-md lg:col-span-2">
          <h2 className="text-xl font-semibold mb-4">Temperature Fluctuation Analysis</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {zipTempFluct.slice(0, 3).map((area, index) => (
              <div key={`${area.zip_code}-${index}`} className="p-4 bg-gray-50 rounded-lg">
                <h3 className="font-semibold mb-2">{area.city}, {area.state_name}</h3>
                <p className="text-sm text-gray-600">
                  Temperature StdDev: {area.temp_stddev.toFixed(1)}°F
                </p>
                <p className="text-sm text-gray-600">
                  Price Change YoY: {area.price_change_yoy.toFixed(1)}%
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Opportunity Zones */}
        <div className="bg-white p-6 rounded-lg shadow-md lg:col-span-2">
          <h2 className="text-xl font-semibold mb-4">Investment Opportunity Zones</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {opportunityZones.slice(0, 3).map((area, index) => (
              <div key={`${area.zip_code}-${index}`} className="p-4 bg-gray-50 rounded-lg">
                <h3 className="font-semibold mb-2">{area.city}, {area.state_name}</h3>
                <p className="text-sm text-gray-600">
                  Temperature: {area.avg_temperature.toFixed(1)}°F
                </p>
                <p className="text-sm text-gray-600">
                  Precipitation: {area.avg_precipitation.toFixed(1)} inches
                </p>
                <p className="text-sm text-gray-600">
                  Median Price: ${area.median_sale_price.toLocaleString()}
                </p>
                <p className="text-sm text-gray-600">
                  Price Change YoY: {area.price_change_yoy.toFixed(1)}%
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}