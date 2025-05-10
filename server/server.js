const express = require('express');
const cors = require('cors');
const config = require('./config');
const routes = require('./routes');

const app = express();
app.use(cors({
  origin: '*',
}));

// We use express to define our various API endpoints and
// provide their handlers that we implemented in routes.js

/**
 * GROUP 28 SPECIFIC ROUTES
 */
app.get('/zip', routes.zip);
app.get('/zip/population', routes.zipPop);
app.get('/zip_avg_temp', routes.Q1_zipTemp); //PAGINATION ADDED
app.get('/weather_correlation', routes.Q2_weatherCorrelation);
app.get('/weather_median_correlation', routes.Q3_precipitationZones); 
app.get('/affordable_areas/climate', routes.Q4_affordableClimate); //PAGINATION
app.get('/areas/weather_safety', routes.Q5_weatherSafety); //PAGINATION 
app.get('/investment/consistently_appreciating_areas', routes.Q6_consistentlyAppreciatingAreas); //PAGINATION
app.get('/affordable/climate', routes.Q7_affordableClimate); //PAGINATION
app.get('/season/climate_zone', routes.Q8_climateZone); // PAGINATION 
app.get('/price_trends/extreme_temperature', routes.Q9_zipTempFluct); //PAGINATION
app.get('/weather_market_volatility', routes.Q10_weatherMarketVolatility); //PAGINATION 
app.get('/opportunity_zones', routes.Q11_opportunityZones); //PAGINATION
app.get('/search', routes.search); // property search endpoint
app.get('/stations', routes.stations); // Stations

app.listen(config.server_port, () => {
  console.log(`Server running at http://${config.server_host}:${config.server_port}/`)
});

module.exports = app;
