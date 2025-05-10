'use client'

import { useState, useEffect } from 'react'
import { 
  getZipTempFluct,
  getOpportunityZones,
  getConsistentlyAppreciatingAreas
} from '@/services/api'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar
} from 'recharts'

// interface defs for diff data types used in regional trends analysis

// data structure for temp and price trends over time
interface TrendData {
  year_month: string
  zip: string
  temp_range: number
  avg_temp: number
  avg_price: number
}

// data structure for areas w/ high growth potential
interface OpportunityZoneData {
  zip: string
  first_year: number
  last_year: number
  starting_ppsf: number  // price per square foot at start
  ending_ppsf: number    // price per square foot at end
  avg_ratio: number      // average sale to list ratio
  ppsf_growth_percent: number  // growth percentage
  avg_temp: number
  avg_precip: number
}

// data structure for areas w/ consistent price appreciation
interface AppreciatingAreaData {
  zip: string
  years_tracked: number
  starting_price: number
  latest_price: number
  avg_temp: number
  avg_precip: number
}

export default function RegionalTrends() {
  // state management for data and UI
  const [trendData, setTrendData] = useState<TrendData[]>([])  // temp and price trends
  const [opportunityZones, setOpportunityZones] = useState<OpportunityZoneData[]>([])  // hight growth areas
  const [appreciatingAreas, setAppreciatingAreas] = useState<AppreciatingAreaData[]>([])  // consistently appreciating areas
  const [loading, setLoading] = useState(true)  // loading state indicator
  const [error, setError] = useState<string | null>(null)  // error state management
  const [selectedZip, setSelectedZip] = useState<string | null>(null)  // curr selected ZIP code

  // fetch data
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)
        setError(null)
        
        // fetch all required data in parallel
        const [trends, opportunities, appreciating] = await Promise.all([
          getZipTempFluct(),
          getOpportunityZones(),
          getConsistentlyAppreciatingAreas()
        ])

        setTrendData(trends)
        setOpportunityZones(opportunities)
        setAppreciatingAreas(appreciating)
        
        // set initial selected ZIP code if data exists
        if (trends.length > 0) {
          setSelectedZip(trends[0].zip)
        }
      } catch (err) {
        setError('Failed to fetch regional trends data')
        console.error(err)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  // filter trend data based on selected ZIP code
  const filteredData = selectedZip
    ? trendData.filter(item => item.zip === selectedZip)
    : trendData

  // get unique ZIP codes for dropdown
  const uniqueZips = [...new Set(trendData.map(item => item.zip))]

  // loading state UI
  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading regional trends data...</p>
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
      {/* header w/ ZIP code selector */}
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Regional Trends Analysis</h1>
        <select
          value={selectedZip || ''}
          onChange={(e) => setSelectedZip(e.target.value)}
          className="px-4 py-2 rounded-md border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        >
          <option value="">All Regions</option>
          {uniqueZips.map((zip) => (
            <option key={zip} value={zip}>
              ZIP: {zip}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* temp vs price trend chart */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold mb-4">Temperature vs Property Value Trend</h2>
          <div className="h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={filteredData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="year_month" />
                <YAxis yAxisId="left" />
                <YAxis yAxisId="right" orientation="right" />
                <Tooltip />
                <Legend />
                <Line
                  yAxisId="left"
                  type="monotone"
                  dataKey="avg_temp"
                  stroke="#8884d8"
                  name="Average Temperature (°F)"
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="avg_price"
                  stroke="#82ca9d"
                  name="Average Price ($)"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* temp range impact chart */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold mb-4">Temperature Range Impact</h2>
          <div className="h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={filteredData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="year_month" />
                <YAxis yAxisId="left" />
                <YAxis yAxisId="right" orientation="right" />
                <Tooltip />
                <Legend />
                <Line
                  yAxisId="left"
                  type="monotone"
                  dataKey="temp_range"
                  stroke="#ff7300"
                  name="Temperature Range (°F)"
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="avg_price"
                  stroke="#82ca9d"
                  name="Average Price ($)"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* top opportunity zones chart */}
        <div className="bg-white p-6 rounded-lg shadow-md lg:col-span-2">
          <h2 className="text-xl font-semibold mb-4">Top Opportunity Zones</h2>
          <div className="h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={opportunityZones.slice(0, 10)}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="zip" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="ppsf_growth_percent" fill="#8884d8" name="Price Growth (%)" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* consistently appreciating areas cards */}
        <div className="bg-white p-6 rounded-lg shadow-md lg:col-span-2">
          <h2 className="text-xl font-semibold mb-4">Consistently Appreciating Areas</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {appreciatingAreas.slice(0, 3).map((area) => (
              <div key={area.zip} className="p-4 bg-gray-50 rounded-lg">
                <h3 className="font-semibold mb-2">ZIP: {area.zip}</h3>
                <p className="text-sm text-gray-600">
                  Years Tracked: {area.years_tracked}
                </p>
                <p className="text-sm text-gray-600">
                  Starting Price: ${Math.round(area.starting_price).toLocaleString()}
                </p>
                <p className="text-sm text-gray-600">
                  Latest Price: ${Math.round(area.latest_price).toLocaleString()}
                </p>
                <p className="text-sm text-gray-600">
                  Average Temperature: {Math.round(area.avg_temp)}°F
                </p>
                <p className="text-sm text-gray-600">
                  Average Precipitation: {area.avg_precip.toFixed(1)} inches
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* regional insights summary */}
        <div className="bg-white p-6 rounded-lg shadow-md lg:col-span-2">
          <h2 className="text-xl font-semibold mb-4">Regional Insights</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-4 bg-gray-50 rounded-lg">
              <h3 className="font-semibold mb-2">Temperature Impact</h3>
              <p className="text-sm text-gray-600">
                {selectedZip 
                  ? `Properties in ZIP ${selectedZip} show ${filteredData[0]?.temp_range > 70 ? 'high' : 'moderate'} temperature variation`
                  : 'Select a ZIP code to view temperature impact'}
              </p>
            </div>
            <div className="p-4 bg-gray-50 rounded-lg">
              <h3 className="font-semibold mb-2">Price Trends</h3>
              <p className="text-sm text-gray-600">
                {selectedZip
                  ? `Average property value in ZIP ${selectedZip}: $${Math.round(filteredData[0]?.avg_price).toLocaleString()}`
                  : 'Select a ZIP code to view price trends'}
              </p>
            </div>
            <div className="p-4 bg-gray-50 rounded-lg">
              <h3 className="font-semibold mb-2">Market Stability</h3>
              <p className="text-sm text-gray-600">
                {selectedZip
                  ? `Market shows ${filteredData[0]?.temp_range > 70 ? 'high' : 'moderate'} sensitivity to temperature changes`
                  : 'Select a ZIP code to view market stability'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
} 