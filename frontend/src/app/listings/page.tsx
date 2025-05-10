'use client'

import { useState, useEffect } from 'react'
import { 
  getAffordableClimate,
  getWeatherSafety,
  getAffordableClimateAlt
} from '@/services/api'
import { useSearchParams } from 'next/navigation'

// interface definitions for diff data types used in application

// basic property data structure containing location and weather info
interface PropertyData {
  zip: string
  city: string
  state_name: string
  avg_median_price: number
  avg_temperature: number
  avg_precipitation: number
}

// data structure for properties with good weather safety ratings
interface WeatherSafetyData {
  zip: string
  city: string
  state_name: string
  avg_temperature: number
  avg_precipitation: number
  extreme_weather_events: number
}

// data structure for properties with affordable climate conditions
interface AffordableClimateData {
  zip: string
  city: string
  state_id: string
  avg_sale_price: number
  avg_temp: number
  avg_precip: number
  price_per_degree: number
}

// response structure from affordable climate API
interface AffordableClimateResponse {
  zip: string
  city: string
  state_name: string
  avg_median_price: number
  avg_temperature: number
  avg_precipitation: number
}

export default function Listings() {
  // state management for view preferences and data
  const [view, setView] = useState<'grid' | 'list'>('grid')  // toggle btw grid and list views
  const [properties, setProperties] = useState<PropertyData[]>([])  // main property listings
  const [weatherSafety, setWeatherSafety] = useState<WeatherSafetyData[]>([])  // weather-safe properties
  const [affordableClimate, setAffordableClimate] = useState<AffordableClimateData[]>([])  // affordable-climate properties
  const [loading, setLoading] = useState(true)  // loading state indicator
  const [error, setError] = useState<string | null>(null)  // error state management
  const [selectedView, setSelectedView] = useState<'all' | 'safe' | 'affordable'>('all')  // curr view filter

  // get search params from URL
  const searchParams = useSearchParams();
  const query = searchParams.get('query')?.toLowerCase() || '';
  const priceMin = Number(searchParams.get('priceMin')) || null;
  const priceMax = Number(searchParams.get('priceMax')) || null;
  const tempMin = Number(searchParams.get('tempMin')) || null;
  const tempMax = Number(searchParams.get('tempMax')) || null;
  const precipitationParam = searchParams.get('precipitation');
  const precipitation = precipitationParam !== null && precipitationParam !== '' ? Number(precipitationParam) : null;

  // fetch data
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)
        setError(null)
        
        // check for cached search results
        const searchResults = localStorage.getItem('searchResults')
        if (searchResults) {
          const results = JSON.parse(searchResults)
          setProperties(results)
          // clear stored results
          localStorage.removeItem('searchResults')
        } else {
          // if no search results --> fetch default data
          const [affordable, safety, altAffordable] = await Promise.all([
            getAffordableClimate(),
            getWeatherSafety(),
            getAffordableClimateAlt()
          ])

          // transform and combine fetched data
          const combinedProperties = affordable.map((prop: AffordableClimateResponse) => ({
            zip: prop.zip,
            city: prop.city,
            state_name: prop.state_name,
            avg_median_price: prop.avg_median_price,
            avg_temperature: prop.avg_temperature,
            avg_precipitation: prop.avg_precipitation
          }))

          setProperties(combinedProperties)
          setWeatherSafety(safety)
          setAffordableClimate(altAffordable)
        }
      } catch (err) {
        setError('Failed to fetch property listings')
        console.error(err)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  // filter properties based on search criteria and selected view
  const filteredProperties = properties.filter(property => {
    // apply text search filter (zip, city, or state)
    const matchesQuery = !query ||
      property.zip.toLowerCase().includes(query) ||
      property.city.toLowerCase().includes(query) ||
      property.state_name.toLowerCase().includes(query);

    if (!matchesQuery) return false;

    // price filter
    if (priceMin !== null && property.avg_median_price < priceMin) return false;
    if (priceMax !== null && property.avg_median_price > priceMax) return false;

    // temp filter
    if (tempMin !== null && property.avg_temperature < tempMin) return false;
    if (tempMax !== null && property.avg_temperature > tempMax) return false;

    // precipitation filter
    if (precipitation !== null && property.avg_precipitation > precipitation) return false;

    // bedrooms and bathrooms are not available in PropertyData, so skip!!!

    // apply selectedView filter
    if (selectedView === 'safe') {
      return weatherSafety.some(safe => safe.zip === property.zip);
    }
    if (selectedView === 'affordable') {
      return affordableClimate.some(affordable => affordable.zip === property.zip);
    }
    // default is 'all'
    return true;
  })

  // loading state UI
  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading property listings...</p>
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
    <div className="space-y-6">
      {/* header section with view toggle buttons */}
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Property Listings</h1>
        <div className="flex gap-2">
          <button
            onClick={() => setView('grid')}
            className={`px-4 py-2 rounded-md ${
              view === 'grid' ? 'bg-blue-600 text-white' : 'bg-gray-100'
            }`}
          >
            Grid
          </button>
          <button
            onClick={() => setView('list')}
            className={`px-4 py-2 rounded-md ${
              view === 'list' ? 'bg-blue-600 text-white' : 'bg-gray-100'
            }`}
          >
            List
          </button>
        </div>
      </div>

      {/* filter buttons for diff property views */}
      <div className="flex gap-4 mb-6">
        <button
          onClick={() => setSelectedView('all')}
          className={`px-4 py-2 rounded-md ${
            selectedView === 'all' ? 'bg-blue-600 text-white' : 'bg-gray-100'
          }`}
        >
          All Properties
        </button>
        <button
          onClick={() => setSelectedView('safe')}
          className={`px-4 py-2 rounded-md ${
            selectedView === 'safe' ? 'bg-blue-600 text-white' : 'bg-gray-100'
          }`}
        >
          Weather Safe
        </button>
        <button
          onClick={() => setSelectedView('affordable')}
          className={`px-4 py-2 rounded-md ${
            selectedView === 'affordable' ? 'bg-blue-600 text-white' : 'bg-gray-100'
          }`}
        >
          Affordable Climate
        </button>
      </div>

      {/* no results message */}
      {filteredProperties.length === 0 ? (
        <div className="text-center py-12">
          <h2 className="text-2xl font-semibold mb-4">No results found</h2>
          <p className="text-gray-600">Try adjusting your search or filter criteria.</p>
        </div>
      ) : view === 'grid' ? (
        // grid view layout
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProperties.map((property) => (
            <div key={property.zip} className="bg-white rounded-lg shadow-md overflow-hidden">
              <div className="p-4">
                <h2 className="text-xl font-semibold mb-2">{property.city}, {property.state_name}</h2>
                <p className="text-gray-600 mb-2">Zip: {property.zip}</p>
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <p className="text-sm text-gray-500">Price</p>
                    <p className="font-semibold">${Math.round(property.avg_median_price).toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Location</p>
                    <p className="font-semibold">{property.city}</p>
                  </div>
                </div>
                <div className="border-t pt-4">
                  <h3 className="text-sm font-semibold mb-2">Weather Indicators</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-500">Avg Temp</p>
                      <p className="font-semibold">{Math.round(property.avg_temperature)}°F</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Precipitation</p>
                      <p className="font-semibold">{property.avg_precipitation.toFixed(1)} in</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        // list view layout
        <div className="space-y-4">
          {filteredProperties.map((property) => (
            <div key={property.zip} className="bg-white rounded-lg shadow-md p-4">
              <div className="flex-1">
                <h2 className="text-xl font-semibold">{property.city}, {property.state_name}</h2>
                <p className="text-gray-600">Zip: {property.zip}</p>
                <div className="grid grid-cols-4 gap-4 mt-2">
                  <div>
                    <p className="text-sm text-gray-500">Price</p>
                    <p className="font-semibold">${Math.round(property.avg_median_price).toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Location</p>
                    <p className="font-semibold">{property.city}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Avg Temp</p>
                    <p className="font-semibold">{Math.round(property.avg_temperature)}°F</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Precipitation</p>
                    <p className="font-semibold">{property.avg_precipitation.toFixed(1)} in</p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
} 