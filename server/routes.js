const { Pool, types } = require('pg');
const config = require('./config.json')

// Override the default parsing for BIGINT (PostgreSQL type ID 20)
types.setTypeParser(20, val => parseInt(val, 10)); //DO NOT DELETE THIS
// Create PostgreSQL connection using database credentials provided in config.json
// Do not edit. If the connection fails, make sure to check that config.json is filled out correctly
const connection = new Pool({
  host: config.rds_host,
  user: config.rds_user,
  password: config.rds_password,
  port: config.rds_port,
  database: config.rds_db,
  ssl: {
    rejectUnauthorized: false,
  },
});
connection.connect((err) => err && console.log(err));

/***
 * GROUP 28 SPECIFIC ROUTES
 */

// returns all zip codes from census data
const zip = async function(req, res) {
  const population = req.query.population;
  connection.query(`
    SELECT zip
    FROM census1 c;
  `, (err, data) => {
    if (err) {
 
      console.log(err);
      res.json({});
    } else {
      res.json(data.rows);
    }
  });
}

// returns zip codes w/ population greater than specified value
const zipPop = async function(req, res) {
  const population = req.query.population;
  connection.query(`
    SELECT zip
    FROM census1 c
    WHERE c.population > ${population}
  `, (err, data) => {
    if (err) {
      console.log(err);
      res.json({});
    } else {
      res.json(data.rows);
    }
  });
}

// returns zip codes and their average temperatures --> ordered by temp
const Q1_zipTemp = async function(req, res) {
  const page = req.query.page ?? 1;
  const pageSize = req.query.page_size ?? 100;
  const m = Math.max((page-1) * pageSize,0)
  const n = pageSize
  connection.query(`
    SELECT
c.zip,
v.avg_temperature
FROM census1 c
JOIN avg_temp_by_zip2 v
ON c.zip = v.zip_code
ORDER BY
v.avg_temperature DESC
LIMIT ${n} OFFSET ${m};
  `, (err, data) => {
    if (err) {
      console.log(err);
      res.json({});
    } else {
      res.json(data.rows);
    }
  });
}

// returns average temperature for each zip code based on weather station data
const Q2_weatherCorrelation = async function(req, res) { 
  const page = req.query.page ?? 1;
  const pageSize = req.query.page_size ?? 100;
  const m = Math.max((page-1) * pageSize,0)
  const n = pageSize
  connection.query(`
SELECT
  a.Zip                AS zip_code,
  AVG(w.TEMP)          AS avg_temperature
FROM At a
JOIN Weather w
ON a.Station = w.STATION
GROUP BY a.Zip
LIMIT ${n} OFFSET ${m};
  `, (err, data) => {
    if (err) {
      console.log(err);
      res.json({});
    } else {
      res.json(data.rows);
    }
  });
}

// groups areas into precipitation zones and calcs average prices for each zone
const Q3_precipitationZones = async function(req, res) {
  // get bounds from query params or set defaults
  const precipLowerBound = req.query.lower ?? 0.1;
  const precipUpperBound = req.query.upper ?? 0.3;
  const page = req.query.page ?? 1;
  const pageSize = req.query.page_size ?? 100;
  const m = Math.max((page-1) * pageSize,0)
  const n = pageSize

  connection.query(`
    WITH PrecipitationZones AS (
 SELECT
   c.zip,
   c.city,
   c.state_name,
   CASE
     WHEN AVG(wm.prcp) < ${precipLowerBound} THEN 'Low Precipitation'
     WHEN AVG(wm.prcp) BETWEEN ${precipLowerBound} AND ${precipUpperBound} THEN 'Moderate Precipitation'
     ELSE 'High Precipitation'
   END AS precipitation_zone,
   AVG(wm.prcp) AS avg_precipitation
 FROM census1 c
 JOIN at a
   ON c.zip = a.zip
 JOIN weather_main wm
   ON a.station = wm.station
  AND a.date    = wm.date
 WHERE
   wm.prcp < 99.99
   AND wm.prcp_attributes NOT LIKE 'I'
   AND wm.prcp_attributes NOT LIKE 'H'
 GROUP BY
   c.zip, c.city, c.state_name
)
SELECT
 pz.precipitation_zone,
 COUNT(DISTINCT pz.zip)             AS zip_count,
 AVG(rem.median_sale_price)         AS avg_median_price,
 AVG(rem.median_sale_price_yoy)     AS avg_price_change_yoy,
 AVG(pz.avg_precipitation)          AS zone_avg_precipitation
FROM PrecipitationZones pz
JOIN real_estate_main rem
 ON rem.region = pz.zip
WHERE
 rem.median_sale_price IS NOT NULL
GROUP BY
 pz.precipitation_zone
ORDER BY
 zone_avg_precipitation;
  `, (err, data) => {
    if (err) {
      console.log('Error in precipitation zones query:', err);
      res.json([]);
    } else {
      console.log('Raw database response:', data);
      console.log('Data rows:', data.rows);
      // return an array
      const result = Array.isArray(data.rows) ? data.rows : [data.rows];
      console.log('Final response:', result);
      res.json(result);
    }
  });
}

// returns properties w/ affordable prices and their weather conditions
const Q4_affordableClimate = async function(req, res) {
  const page = req.query.page ?? 1;
  const pageSize = req.query.page_size ?? 100;
  const m = Math.max((page-1) * pageSize,0)
  const n = pageSize
  connection.query(`
    SELECT
c.zip,
c.city,
c.state_name,
p.avg_price        AS avg_median_price,
w.avg_temp         AS avg_temperature,
w.avg_prcp         AS avg_precipitation
FROM mv_zip_price2    p
JOIN mv_zip_weather2 w USING (zip)
JOIN census1         c ON c.zip = p.zip
ORDER BY p.avg_price
LIMIT ${n} OFFSET ${m};
  `, (err, data) => {
    if (err) {
      console.log(err);
      res.json({});
    } else {
      res.json(data.rows);
    }
  });
}

// identifies areas w/ safe weather conditions (temp between 50-80°F)
const Q5_weatherSafety = async function(req, res) {
  const page = req.query.page ?? 1;
  const pageSize = req.query.page_size ?? 100;
  const m = Math.max((page-1) * pageSize,0)
  const n = pageSize
  connection.query(`
    SELECT
c.zip,
c.city,
c.state_name,
AVG(wm.temp)                           AS avg_temperature,
AVG(wm.prcp)                           AS avg_precipitation,
SUM(CASE WHEN wm.frshtt > 0 THEN 1 ELSE 0 END) AS extreme_weather_events
FROM census1 c
JOIN at a
ON c.zip = a.zip
JOIN weather_main wm
ON a.station = wm.station
AND a.date    = wm.date
WHERE
wm.prcp < 99.99
GROUP BY
c.zip, c.city, c.state_name
HAVING
AVG(wm.temp) BETWEEN 50 AND 80
ORDER BY
extreme_weather_events,
avg_temperature DESC
LIMIT ${n} OFFSET ${m};
  `, (err, data) => {
    if (err) {
      console.log(err);
      res.json([]);
    } else {
      res.json(data.rows);
    }
  });
}

// finds areas w/ consistent property value appreciation and favourable weather
const Q6_consistentlyAppreciatingAreas = async function(req, res) {
  const page = req.query.page ?? 1;
  const pageSize = req.query.page_size ?? 100;
  const m = Math.max((page-1) * pageSize,0)
  const n = pageSize
  connection.query(`
   SELECT
 yp.zip,
 COUNT(*)                   AS years_tracked,
 MIN(yp.avg_price)          AS starting_price,
 MAX(yp.avg_price)          AS latest_price,
 fw.avg_temp,
 fw.avg_precip
FROM mv_yearly_prices2   yp
JOIN mv_favorable_weather2 fw
 ON yp.zip = fw.zip
GROUP BY
 yp.zip,
 fw.avg_temp,
 fw.avg_precip
ORDER BY
 latest_price DESC
LIMIT ${n} OFFSET ${m};
  `, (err, data) => {
    if (err) {
      console.log(err);
      res.json({});
    } else {
      res.json(data.rows);
    }
  });
}

// calcs price per degree ratio to find affordable areas w/ good climate
const Q7_affordableClimate = async function(req, res) {
  const page = req.query.page ?? 1;
  const pageSize = req.query.page_size ?? 20;
  const m = Math.max((page-1) * pageSize,0)
  const n = pageSize
  connection.query(`
  WITH RealEstateJoin AS (
 SELECT
   c.zip,
   c.city,
   c.state_id,
   r.median_sale_price
 FROM Real_Estate_Filtered r
 JOIN census1 c
   ON r.region = c.zip
),
WeatherJoin AS (
 SELECT
   a.zip,
   w.temp,
   w.prcp
 FROM Weather_Filtered w
 JOIN At a
   ON w.station = a.station
  AND w.date    = a.date
),
Combined AS (
 SELECT
   r.zip,
   r.city,
   r.state_id,
   r.median_sale_price,
   w.temp,
   w.prcp
 FROM RealEstateJoin r
 JOIN WeatherJoin w
   ON r.zip = w.zip
)
SELECT
 zip,
 city,
 state_id,
 AVG(median_sale_price)                      AS avg_sale_price,
 AVG(temp)                                   AS avg_temp,
 AVG(prcp)                                   AS avg_precip,
 AVG(median_sale_price) / NULLIF(AVG(temp),0) AS price_per_degree
FROM Combined
GROUP BY
 zip, city, state_id
ORDER BY
 price_per_degree
LIMIT ${n} OFFSET ${m};

  `, (err, data) => {
    if (err) {
      console.log(err);
      res.json({});
    } else {
      res.json(data.rows);
    }
  });
}

// returns climate data for each zip code over diff time periods
const Q8_climateZone = async function(req, res) {
  const page = req.query.page ?? 1;
  const pageSize = req.query.page_size ?? 100;
  const m = Math.max((page-1) * pageSize,0)
  const n = pageSize
  connection.query(`
   SELECT
 re.region               AS zip_code,
 re.period_begin,
 peri.period_end,
 re.new_listings,
 ROUND(AVG(wm.temp) * 100) / 100    AS avg_temp,
 ROUND(SUM(wm.prcp) * 100) / 100    AS total_prcp
FROM real_estate_main re
 -- bring in the period_end for your date-range join
 JOIN period_info peri
   ON re.period_begin = peri.period_begin


 -- join to At on zip + date range
 JOIN At a
   ON re.region = a.zip
  AND a.date BETWEEN re.period_begin AND peri.period_end


 -- join to the normalized weather table
 JOIN weather_main wm
   ON wm.station = a.station
  AND wm.date    = a.date
WHERE
 re.region_type = 'zip code'
GROUP BY
 re.region,
 re.period_begin,
 peri.period_end,
 re.new_listings
ORDER BY
 re.region,
 re.period_begin
LIMIT ${n} OFFSET ${m};

  `, (err, data) => {
    if (err) {
      console.log(err);
      res.json({});
    } else {
      res.json(data.rows);
    }
  });
}

// shows temp fluctuations and price trends for each zip code
const Q9_zipTempFluct = async function(req, res) {
  const page = req.query.page ?? 1;
  const pageSize = req.query.page_size ?? 100;
  const m = Math.max((page-1) * pageSize,0)
  const n = pageSize
  connection.query(`
SELECT
 p.year_month,
 tf.zip,
 tf.temp_range,
 tf.avg_temp,
 p.avg_price
FROM mv_price_trends p
JOIN mv_temp_fluctuations tf
 ON p.zip = tf.zip
ORDER BY
 p.year_month,
 tf.zip
 LIMIT ${n} OFFSET ${m};



  `, (err, data) => {
    if (err) {
      console.log(err);
      res.json({});
    } else {
      res.json(data.rows);
    }
  });
}

// calcs ratio between temp and price volatility for each area
const Q10_weatherMarketVolatility = async function(req, res) {
  const page = req.query.page ?? 1;
  const pageSize = req.query.page_size ?? 100;
  const m = Math.max((page-1) * pageSize,0)
  const n = pageSize
  connection.query(`
SELECT
 t.zip,
 t.temp_stddev,
 p.price_stddev,
ROUND((t.temp_stddev / NULLIF(p.price_stddev, 0)) * 10000) / 10000 AS temp_to_price_volatility_ratio
FROM mv_temp_volatility2 t
JOIN mv_price_volatility2 p USING (zip)
ORDER BY temp_to_price_volatility_ratio DESC
 LIMIT ${n} OFFSET ${m};
;

  `, (err, data) => {
    if (err) {
      console.log(err);
      res.json({});
    } else {
      res.json(data.rows);
    }
  });
}

// identifies areas w/ consistent price growth and good sale-to-list ratios
const Q11_opportunityZones = async function(req, res) {
  const page = req.query.page ?? 1;
  const pageSize = req.query.page_size ?? 100;
  const m = Math.max((page-1) * pageSize,0)
  const n = pageSize
  connection.query(`
  SELECT
  y.zip,
  MIN(y.year)                               AS first_year,
  MAX(y.year)                               AS last_year,
  MIN(y.avg_ppsf)                           AS starting_ppsf,
  MAX(y.avg_ppsf)                           AS ending_ppsf,
  s.avg_ratio                               AS avg_sale_to_list_ratio,
  ROUND(
    CAST(
      (
        (MAX(y.avg_ppsf) - MIN(y.avg_ppsf))
        / NULLIF(MIN(y.avg_ppsf), 0)
        * 100
      )
      AS numeric
    ), 2
  ) / 100                                    AS ppsf_growth_percent
FROM mv_yearly_ppsf2 y
JOIN mv_sale_to_list2 s USING (zip)
WHERE NOT EXISTS (
  SELECT 1
  FROM mv_ppsf_drops2 d
  WHERE d.zip = y.zip
)
GROUP BY
  y.zip,
  s.avg_ratio
ORDER BY
  ppsf_growth_percent DESC
 LIMIT ${n} OFFSET ${m};
  `, (err, data) => {
    if (err) {
      console.log(err);
      res.json({});
    } else {
      res.json(data.rows);
    }
  });
}

// main search function that filters properties based on location, price, and weather criteria
const search = async function(req, res) {
  const {
    location,
    priceMin,
    priceMax,
    bedrooms,
    bathrooms,
    tempMin,
    tempMax,
    precipitation
  } = req.query;

  // build WHERE clause based on provided filters
  const conditions = [];
  const params = [];
  let paramIndex = 1;

  if (location) {
    conditions.push(`c.zip LIKE $${paramIndex}`);
    params.push(`${location}%`);
    paramIndex++;
  }

  if (priceMin) {
    conditions.push(`rem.median_sale_price >= $${paramIndex}`);
    params.push(priceMin);
    paramIndex++;
  }

  if (priceMax) {
    conditions.push(`rem.median_sale_price <= $${paramIndex}`);
    params.push(priceMax);
    paramIndex++;
  }

  if (tempMin) {
    conditions.push(`wm.temp >= $${paramIndex}`);
    params.push(tempMin);
    paramIndex++;
  }

  if (tempMax) {
    conditions.push(`wm.temp <= $${paramIndex}`);
    params.push(tempMax);
    paramIndex++;
  }

  if (precipitation) {
    conditions.push(`wm.prcp <= $${paramIndex}`);
    params.push(precipitation);
    paramIndex++;
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

  const query = `
    WITH WeatherStats AS (
      SELECT 
        a.zip,
        AVG(wm.temp) as avg_temperature,
        AVG(wm.prcp) as avg_precipitation
      FROM at a
      JOIN weather_main wm ON a.station = wm.station AND a.date = wm.date
      WHERE wm.prcp < 99.99
      GROUP BY a.zip
    )
    SELECT DISTINCT
      c.zip,
      c.city,
      c.state_name,
      rem.median_sale_price as avg_median_price,
      ws.avg_temperature,
      ws.avg_precipitation
    FROM census1 c
    JOIN real_estate_main rem ON c.zip = rem.region
    JOIN WeatherStats ws ON c.zip = ws.zip
    ${whereClause}
    ORDER BY rem.median_sale_price
  `;

  console.log('Search query:', query);
  console.log('Query parameters:', params);

  connection.query(query, params, (err, data) => {
    if (err) {
      console.log('Error in search query:', err);
      res.status(500).json({ error: 'Failed to search properties' });
    } else {
      console.log('Search results:', data.rows);
      res.json(data.rows);
    }
  });
};

// returns coords of all weather stations
const stations = async function(req, res){
  connection.query(`
    SELECT s.latitude, s.longitude
FROM station_info s
    `, (err, data) => {
      if (err) {
        console.log(err);
        res.json({});
      } else {
        res.json(data.rows);
      }
    });
}

module.exports = {
  zip,
  zipPop,
  Q1_zipTemp,
  Q2_weatherCorrelation,
  Q3_precipitationZones,
  Q4_affordableClimate,
  Q5_weatherSafety,
  Q6_consistentlyAppreciatingAreas,
  Q7_affordableClimate,
  Q8_climateZone,
  Q9_zipTempFluct,
  Q10_weatherMarketVolatility,
  Q11_opportunityZones,
  search,
  stations
}
