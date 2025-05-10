'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'

/**
 * search page component that provides advanced filtering options for property search
 * includes filters for location, price range, and weather preferences
 */
export default function Search() {
  const router = useRouter()
  
  // state management for all search filters
  const [filters, setFilters] = useState({
    location: '',      // ZIP code input
    priceMin: '',      // min price filter
    priceMax: '',      // max price filter
    tempMin: '',       // min temp filter
    tempMax: '',       // max temp filter
    precipitation: '', // max precipitation filter
  })

  // check for any pre-existing search query from home page
  useEffect(() => {
    const homeSearchQuery = localStorage.getItem('homeSearchQuery')
    if (homeSearchQuery) {
      setFilters(prev => ({
        ...prev,
        location: homeSearchQuery
      }))
      // clear stored query
      localStorage.removeItem('homeSearchQuery')
    }
  }, [])

  /**
   * handles changes to filter inputs
   * includes val for ZIP code to ensure only numeric input
   * @param e - change event from input element
   */
  const handleFilterChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    // only allow numbers for zip code input
    if (name === 'location' && !/^\d*$/.test(value)) {
      return;
    }
    setFilters(prev => ({
      ...prev,
      [name]: value
    }))
  }

  /**
   * constructs search query params and navigates to listings page
   * only includes non-empty filter values in query
   */
  const handleSearch = () => {
    const params = new URLSearchParams();
    if (filters.location.trim()) params.append('query', filters.location.trim());
    if (filters.priceMin) params.append('priceMin', filters.priceMin);
    if (filters.priceMax) params.append('priceMax', filters.priceMax);
    if (filters.tempMin) params.append('tempMin', filters.tempMin);
    if (filters.tempMax) params.append('tempMax', filters.tempMax);
    if (filters.precipitation) params.append('precipitation', filters.precipitation);
    router.push(`/listings?${params.toString()}`);
  };

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold">Advanced Property Search</h1>
      
      {/* filter sections grid layout */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* location filter section */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold mb-4">Location</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Zip Code (partial matches supported)</label>
              <input
                type="text"
                name="location"
                value={filters.location}
                onChange={handleFilterChange}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                placeholder="Enter zip code (numbers only)"
                inputMode="numeric"  // shows numeric keyboard on mobile for fun
                pattern="[0-9]*"  
              />
            </div>
          </div>
        </div>

        {/* property details filter section */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold mb-4">Property Details</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Price Range</label>
              <div className="grid grid-cols-2 gap-4">
                <input
                  type="number"
                  name="priceMin"
                  value={filters.priceMin}
                  onChange={handleFilterChange}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  placeholder="Min"
                />
                <input
                  type="number"
                  name="priceMax"
                  value={filters.priceMax}
                  onChange={handleFilterChange}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  placeholder="Max"
                />
              </div>
            </div>
          </div>
        </div>

        {/* weather preferences filter section */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold mb-4">Weather Preferences</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Temperature Range (°F)</label>
              <div className="grid grid-cols-2 gap-4">
                <input
                  type="number"
                  name="tempMin"
                  value={filters.tempMin}
                  onChange={handleFilterChange}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  placeholder="Min"
                />
                <input
                  type="number"
                  name="tempMax"
                  value={filters.tempMax}
                  onChange={handleFilterChange}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  placeholder="Max"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Max Precipitation (inches)</label>
              <input
                type="number"
                name="precipitation"
                value={filters.precipitation}
                onChange={handleFilterChange}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                placeholder="Enter max precipitation"
              />
            </div>
          </div>
        </div>
      </div>

      {/* search button section */}
      <div className="flex justify-end">
        <button 
          onClick={handleSearch}
          className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700">
          Search Properties
        </button>
      </div>
    </div>
  )
} 