'use client'

import { useState, useEffect } from 'react'
import { searchProperties } from '@/services/api'
import { useRouter } from 'next/navigation'

export default function Search() {
  const router = useRouter()
  const [filters, setFilters] = useState({
    location: '',
    priceMin: '',
    priceMax: '',
    bedrooms: '',
    bathrooms: '',
    tempMin: '',
    tempMax: '',
    precipitation: '',
  })

  useEffect(() => {
    // check if there's a search query from home page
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

  const handleFilterChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFilters(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleSearch = async () => {
    try {
      // convert string values to numbers where appropriate
      const searchParams = {
        ...filters,
        priceMin: filters.priceMin ? Number(filters.priceMin) : undefined,
        priceMax: filters.priceMax ? Number(filters.priceMax) : undefined,
        bedrooms: filters.bedrooms ? Number(filters.bedrooms) : undefined,
        bathrooms: filters.bathrooms ? Number(filters.bathrooms) : undefined,
        tempMin: filters.tempMin ? Number(filters.tempMin) : undefined,
        tempMax: filters.tempMax ? Number(filters.tempMax) : undefined,
        precipitation: filters.precipitation ? Number(filters.precipitation) : undefined,
      }

      const results = await searchProperties(searchParams)
      // store results in localStorage for listings page to use
      localStorage.setItem('searchResults', JSON.stringify(results))
      // nav to listings page
      router.push('/listings')
    } catch (error) {
      console.error('Error searching properties:', error)
    }
  }

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold">Advanced Property Search</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Location Filters */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold mb-4">Location</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Zip Code</label>
              <input
                type="text"
                name="location"
                value={filters.location}
                onChange={handleFilterChange}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                placeholder="Enter zip code"
              />
            </div>
          </div>
        </div>

        {/* Property Filters */}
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
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Bedrooms</label>
                <input
                  type="number"
                  name="bedrooms"
                  value={filters.bedrooms}
                  onChange={handleFilterChange}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  placeholder="Min"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Bathrooms</label>
                <input
                  type="number"
                  name="bathrooms"
                  value={filters.bathrooms}
                  onChange={handleFilterChange}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  placeholder="Min"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Weather Filters */}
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