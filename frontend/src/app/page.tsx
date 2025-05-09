"use client"
import * as React from 'react';
import Map from 'react-map-gl/maplibre';
import 'maplibre-gl/dist/maplibre-gl.css';
import { useRouter } from 'next/navigation';

export default function Home() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = React.useState('');

  const handleSearch = () => {
    if (searchQuery.trim()) {
      // store search query in localStorage for search page to use
      localStorage.setItem('homeSearchQuery', searchQuery);
      // nav to search page
      router.push('/search');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  return (
    
    <div className="space-y-8">
        {/* Hero Section (Title and Description) */}
        <div className="text-center space-y-4">
          <h1 className="text-4xl font-bold tracking-tight text-gray-900 sm:text-6xl">
            Find Your Perfect Property with Weather Insights!
          </h1>
          <p className="text-lg leading-8 text-gray-600">
            Make decisions by combining property data with detailed weather analysis
          </p>
        </div>

        {/* Search Bar */}
        <div className="max-w-2xl mx-auto">
          <div className="relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyPress={handleKeyPress}
              className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Search by location, zip code, or city..." />
            <button 
              onClick={handleSearch}
              className="absolute right-2 top-2 bg-blue-600 text-white px-4 py-1 rounded-md hover:bg-blue-700">
              Search
            </button>
          </div>
        </div>

        {/* Map Visualization */}
        <div className="bg-gray-100 rounded-lg p-4 h-[500px] flex items-center justify-center">
          <div className="text-center">

          <Map
      initialViewState={{
        longitude: -122.4,
        latitude: 37.8,
        zoom: 14
      }}
      style={{width: 900, height: 450}}
      mapStyle="https://api.maptiler.com/maps/streets/style.json?key=lUQtlihru3XqPrsS0dLA"/>

            {/* <h2 className="text-2xl font-semibold text-gray-700">Interactive Map</h2>
            <p className="text-gray-500">TODO: implement map visualization</p> */}
          </div>

      

        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-12">
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h3 className="text-xl font-semibold mb-2">Weather Analysis</h3>
            <p className="text-gray-600">Get detailed weather patterns and historical data for any location</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h3 className="text-xl font-semibold mb-2">Property Insights</h3>
            <p className="text-gray-600">Compare properties with comprehensive weather impact analysis</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h3 className="text-xl font-semibold mb-2">Regional Trends</h3>
            <p className="text-gray-600">Explore how weather affects property values across different regions</p>
          </div>
        </div>
      </div>
  )
}
