# Atmospheric Acres

Atmospheric Acres is a real estate platform that combines property data with weather insights to help users make informed decisions about property investments. This platform provides detailed analysis of weather patterns, property values, and their correlations across different regions.

## Code for Cleaning, Wrangling, and Ingesting the Data

This code was run on Google Colab and is contained in the Python file called `final_main_4500_datacleaning.py`.

## Dependencies

The dependencies for the application code are located in the `package.json` file. 

## Features

- **Property Search**: search properties by location, price range, and weather preferences
- **Weather Analysis**: view detailed weather patterns and historical data for any location
- **Climate Zones**: explore properties in diff precipitation zones
- **Weather Safety**: identify areas with safe weather conditions
- **Affordable Climate**: find properties in areas with good climate at affordable prices
- **Market Trends**: analyze property value appreciation and weather correlations
- **Interactive Map**: visualize property locations and weather stations

## Tech Stack

- **Frontend**: Next.js, React, TypeScript, Tailwind CSS
- **Backend**: Node.js, Express.js
- **Database**: PostgreSQL
- **Maps**: MapLibre GL
- **API**: RESTful API architecture

## Prerequisites

- Node.js (v14 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn package manager

## Setup Instructions

1. **Clone the repo**
   ```bash
   git clone https://github.com/cs-powell/4500Group28Project.git
   ```

2. **Install dependencies**
   ```bash
   # install backend dependencies
   cd server
   npm install

   # install frontend dependencies
   cd frontend
   npm install
   ```

3. **Start application**
   ```bash
   # start backend server
   cd server
   node server.js

   # in another terminal --> start frontend
   cd frontend
   npm run dev
   ```

6. **Access application**
   - Backend API: http://localhost:8080
   - Frontend: http://localhost:3000

## Project Structure

```
/
├── frontend/               # Next.js frontend app
│   ├── src/
│   │   ├── app/           # Page components
│   │   ├── services/      # API services
├── server/                # Backend server
│   ├── routes.js         # API routes
│   ├── server.js         # Server configuration
│   └── config.json       # Database configuration
└── package.json          # Project dependencies
```

## API Endpoints

### Main Endpoints
- `GET /search`: search properties with filters (location, price, temp, precipitation)
- `GET /zip`: get all zip codes from census data
- `GET /stations`: get weather station coordinates

### Analysis Queries
- `GET /zip_avg_temp` (Q1): returns zip codes and their average temperatures --> ordered by temperature
- `GET /weather_correlation` (Q2): returns average temperature for each zip code based on weather station data
- `GET /weather_median_correlation` (Q3): groups areas into precipitation zones and calcs average prices for each zone
- `GET /affordable_areas/climate` (Q4): returns properties with affordable prices and their weather conditions
- `GET /areas/weather_safety` (Q5): identifies areas with safe weather conditions (temperature between 50 to 80°F)
- `GET /investment/consistently_appreciating_areas` (Q6): finds areas with consistent property value appreciation and favurable weather
- `GET /affordable/climate` (Q7): calcs price per degree ratio to find affordable areas with good climate
- `GET /season/climate_zone` (Q8): returns climate data for each zip code over different time periods
- `GET /price_trends/extreme_temperature` (Q9): shows temperature fluctuations and price trends for each zip code
- `GET /weather_market_volatility` (Q10): calcs ratio between temperature and price volatility for each area
- `GET /opportunity_zones` (Q11): identifies areas with consistent price growth and good sale-to-list ratios