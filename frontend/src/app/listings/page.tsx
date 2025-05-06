'use client'

import { useState } from 'react'

// some mock data --> TODO: replace with routes!!!
const mockProperties = [
  {
    id: 1,
    address: '123 Main St',
    zip: '19104',
    price: 450000,
    bedrooms: 3,
    bathrooms: 2,
    avgTemp: 72,
    precipitation: 2.5,
    image: 'https://placehold.co/400x300'
  },
  {
    id: 2,
    address: '456 Oak Ave',
    zip: '19103',
    price: 550000,
    bedrooms: 4,
    bathrooms: 3,
    avgTemp: 68,
    precipitation: 3.1,
    image: 'https://placehold.co/400x300'
  },
]

export default function Listings() {
  const [view, setView] = useState<'grid' | 'list'>('grid')

  return (
    <div className="space-y-6">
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

      {view === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {mockProperties.map((property) => (
            <div key={property.id} className="bg-white rounded-lg shadow-md overflow-hidden">
              <img
                src={property.image}
                alt={property.address}
                className="w-full h-48 object-cover"
              />
              <div className="p-4">
                <h2 className="text-xl font-semibold mb-2">{property.address}</h2>
                <p className="text-gray-600 mb-2">Zip: {property.zip}</p>
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <p className="text-sm text-gray-500">Price</p>
                    <p className="font-semibold">${property.price.toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Bed/Bath</p>
                    <p className="font-semibold">{property.bedrooms}/{property.bathrooms}</p>
                  </div>
                </div>
                <div className="border-t pt-4">
                  <h3 className="text-sm font-semibold mb-2">Weather Indicators</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-500">Avg Temp</p>
                      <p className="font-semibold">{property.avgTemp}°F</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Precipitation</p>
                      <p className="font-semibold">{property.precipitation} in</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          {mockProperties.map((property) => (
            <div key={property.id} className="bg-white rounded-lg shadow-md p-4">
              <div className="flex gap-4">
                <img
                  src={property.image}
                  alt={property.address}
                  className="w-32 h-24 object-cover rounded"
                />
                <div className="flex-1">
                  <h2 className="text-xl font-semibold">{property.address}</h2>
                  <p className="text-gray-600">Zip: {property.zip}</p>
                  <div className="grid grid-cols-4 gap-4 mt-2">
                    <div>
                      <p className="text-sm text-gray-500">Price</p>
                      <p className="font-semibold">${property.price.toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Bed/Bath</p>
                      <p className="font-semibold">{property.bedrooms}/{property.bathrooms}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Avg Temp</p>
                      <p className="font-semibold">{property.avgTemp}°F</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Precipitation</p>
                      <p className="font-semibold">{property.precipitation} in</p>
                    </div>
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