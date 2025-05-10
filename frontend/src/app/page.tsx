"use client";
import * as React from 'react';
import Map, { Marker } from 'react-map-gl/maplibre';
import 'maplibre-gl/dist/maplibre-gl.css';
import { useRouter } from 'next/navigation';
import maplibregl from 'maplibre-gl';

// interface for weather station data
interface Station {
  latitude: number;
  longitude: number;
}

// home page component with interactive map and general search functionality
export default function Home() {
  const router = useRouter();
  // state management for search and map functionality
  const [searchQuery, setSearchQuery] = React.useState('');
  // default marker position set to UPenn coords
  const [markerPosition, setMarkerPosition] = React.useState({ lng: -75.193703, lat: 39.952305 });
  const [stations, setStations] = React.useState<Station[]>([]);

  // fetch weather station data
  React.useEffect(() => {
    fetch('/api/stations')
      .then(res => res.json())
      .then(data => setStations(data))
      .catch(err => console.error('Failed to fetch stations:', err));
  }, []);

  // handle search submission
  const handleSearch = () => {
    if (searchQuery.trim()) {
      // redirect to listings with query param
      router.push(`/listings?query=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  // handle enter key press
  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  // update marker pos after drag operation
  const onMarkerDragEnd = (event: any) => {
    const lngLat = event.target.getLngLat();
    setMarkerPosition({ lng: lngLat.lng, lat: lngLat.lat });
  };

  return (
    <div className="space-y-8">
      {/* main heading and description */}
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold tracking-tight text-gray-900 sm:text-6xl">
          Find Your Perfect Property with Weather Insights!
        </h1>
        <p className="text-lg leading-8 text-gray-600">
          Make decisions by combining property data with detailed weather analysis
        </p>
      </div>

      {/* search input w/ integrated button */}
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

      {/* interactive map section */}
      <div className="bg-gray-100 rounded-lg p-4 h-[500px] flex items-center justify-center">
        <div className="text-center">
          <Map
            initialViewState={{
              longitude: markerPosition.lng,
              latitude: markerPosition.lat,
              zoom: 6,
            }}
            style={{ width: 900, height: 450 }}
            mapStyle="https://api.maptiler.com/maps/streets/style.json?key=lUQtlihru3XqPrsS0dLA"
            mapLib={maplibregl}
          >
            {/* draggable marker for location selection */}
            <Marker
              longitude={markerPosition.lng}
              latitude={markerPosition.lat}
              draggable
              onDragEnd={onMarkerDragEnd}
              color="red"
            />
            {/* weather station markers (blue) */}
            {stations.map((station, index) => (
              <Marker
                key={index}
                longitude={station.longitude}
                latitude={station.latitude}
                color="blue"
              />
            ))}
          </Map>
          {/* display curr marker coordinates */}
          <p className="mt-2 text-gray-600">
            Longitude: {markerPosition.lng.toFixed(5)}, Latitude: {markerPosition.lat.toFixed(5)}
          </p>
        </div>
      </div>

      {/* feature highlights section */}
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
  );
}
