'use client'

import { useState } from 'react'

// mock data --> TODO: replace with routes!!!
const mockData = {
  temperature: [
    { temp: 60, price: 450000 },
    { temp: 65, price: 475000 },
    { temp: 70, price: 500000 },
    { temp: 75, price: 525000 },
    { temp: 80, price: 550000 },
  ],
  precipitation: [
    { precip: 1, price: 500000 },
    { precip: 2, price: 480000 },
    { precip: 3, price: 460000 },
    { precip: 4, price: 440000 },
    { precip: 5, price: 420000 },
  ],
}

export default function WeatherImpact() {
  const [selectedMetric, setSelectedMetric] = useState<'temperature' | 'precipitation'>('temperature')
  
  // calc average values from mock data
  const avgPropertyValue = selectedMetric === 'temperature' 
    ? mockData.temperature.reduce((acc, curr) => acc + curr.price, 0) / mockData.temperature.length
    : mockData.precipitation.reduce((acc, curr) => acc + curr.price, 0) / mockData.precipitation.length

  const avgMetric = selectedMetric === 'temperature'
    ? mockData.temperature.reduce((acc, curr) => acc + curr.temp, 0) / mockData.temperature.length
    : mockData.precipitation.reduce((acc, curr) => acc + curr.precip, 0) / mockData.precipitation.length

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
            <p className="text-gray-500">TODO: Chart visualization!!!</p>
          </div>
        </div>

        {/* Summary Statistics */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold mb-4">Summary Statistics</h2>
          <div className="space-y-4">
            <div>
              <p className="text-sm text-gray-500">Average Property Value</p>
              <p className="text-2xl font-semibold">${Math.round(avgPropertyValue).toLocaleString()}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">
                {selectedMetric === 'temperature' ? 'Average Temperature' : 'Average Precipitation'}
              </p>
              <p className="text-2xl font-semibold">
                {selectedMetric === 'temperature' ? `${Math.round(avgMetric)}°F` : `${avgMetric.toFixed(1)} inches`}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Correlation Coefficient</p>
              <p className="text-2xl font-semibold">
                {selectedMetric === 'temperature' ? '+0.85' : '-0.75'} {/* TODO: replace with actual data from routes!! */}
              </p>
            </div>
          </div>
        </div>

        {/* Regional Analysis */}
        <div className="bg-white p-6 rounded-lg shadow-md lg:col-span-2">
          <h2 className="text-xl font-semibold mb-4">Regional Analysis</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 bg-gray-50 rounded-lg">
              <h3 className="font-semibold mb-2">Northeast</h3> {/* TODO: replace with actual data from routes!! */}    
              <p className="text-sm text-gray-600">
                Properties in colder regions {/* TODO: replace with actual data from routes!! */}
              </p>
            </div>
            <div className="p-4 bg-gray-50 rounded-lg">
              <h3 className="font-semibold mb-2">Southeast</h3> {/* TODO: replace with actual data from routes!! */}
              <p className="text-sm text-gray-600">
                Properties in rainy regions {/* TODO: replace with actual data from routes!! */}
              </p>
            </div>
            <div className="p-4 bg-gray-50 rounded-lg">
              <h3 className="font-semibold mb-2">West Coast</h3> {/* TODO: replace with actual data from routes!! */}
              <p className="text-sm text-gray-600">
                Properties in moderate regions {/* TODO: replace with actual data from routes!! */}  
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
} 