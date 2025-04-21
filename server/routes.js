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


/*
Instructions for Adding new Routes:
1. Add a new method following the two examples below (and the HW3 code if needed)
2. add the method name to the module.exports List at the bottom 
3. in server.js, add a line of the form "app.get('/zip', routes.zip);" 
*/



/***
 * GROUP 28 SPECIFIC ROUTES
 */

///EXAMPLE ROUTES
// Route 0: /zip
const zip = async function(req, res) {
  const population = req.query.population;
  connection.query(`
    SELECT zip
    FROM census c
  `, (err, data) => {
    if (err) {
 
      console.log(err);
    
      res.json({});
    } else {
      res.json({
        zip: data.rows
      });
    }
  });
}

const zipPop = async function(req, res) {
  const population = req.query.population;
  connection.query(`
    SELECT zip
    FROM census c
    WHERE c.population > ${population}
  `, (err, data) => {
    if (err) {
      console.log(err);
      res.json({});
    } else {
      res.json({
        zip: data.rows
      });
    }
  });
}

//Main Routes
// Route 7 / Query 7
const query7 = async function(req, res) {
  const population = req.query.population;
  connection.query(`
    SELECT c.zip, c.city, c.state_name, 
            AVG(r.Median_sale_price) AS avg_sale_price,
            AVG(w.PRCP) AS avg_precip,
            AVG(r.Median_sale_price) / NULLIF(AVG(w.TEMP), 0) AS price_per_degree
    FROM Census c
    JOIN At a ON c.zip = a.Zip
    JOIN Weather w ON a.Station = w.STATION
    JOIN Real_Estate r ON r.region = c.zip
    WHERE r.Median_sale_price IS NOT NULL
    AND w.TEMP BETWEEN 30 AND 100
    AND w.PRCP < 99.99
    GROUP BY c.zip, c.city, c.state_name
    ORDER BY price_per_degree ASC
    LIMIT 20;
  `, (err, data) => {
    if (err) {
      console.log(err);
      res.json({});
    } else {
      res.json(data.rows);
    }
  });
}


// SELECT c.zip, c.city, c.state_name,
//        AVG(r.Median_sale_price) AS avg_sale_price,
//        AVG(w.TEMP) AS avg_temp,
//        AVG(w.PRCP) AS avg_precip,
//        AVG(r.Median_sale_price) / NULLIF(AVG(w.TEMP), 0) AS price_per_degree
// FROM Census c
// JOIN At a ON c.zip = a.Zip
// JOIN Weather w ON a.Station = w.STATION
// JOIN Real_Estate r ON r.region = c.zip
// WHERE r.Median_sale_price IS NOT NULL
// AND w.TEMP BETWEEN 30 AND 100
// AND w.PRCP < 99.99
// GROUP BY c.zip, c.city, c.state_name
// ORDER BY price_per_degree ASC
// LIMIT 20;



// Route 8 / Query 8
const query8 = async function(req, res) {
  const population = req.query.population;
  connection.query(`
      SELECT
          CASE
              WHEN SUBSTRING(r.Period_begin, 6, 2) IN ('12', '01', '02') THEN 'Winter'
              WHEN SUBSTRING(r.Period_begin, 6, 2) IN ('03', '04', '05') THEN 'Spring'
              WHEN SUBSTRING(r.Period_begin, 6, 2) IN ('06', '07', '08') THEN 'Summer'
              WHEN SUBSTRING(r.Period_begin, 6, 2) IN ('09', '10', '11') THEN 'Fall'
              ELSE 'Unknown'
          END AS season,
          CASE
              WHEN AVG(w.TEMP) < 45 THEN 'Cold'
              WHEN AVG(w.TEMP) BETWEEN 45 AND 65 THEN 'Moderate'
              ELSE 'Warm'
          END AS climate_zone,
          AVG(r.homes_sold_yoy) AS avg_homes_sold,
          COUNT(*) AS records_count
      FROM Real_Estate r
      JOIN Census c ON r.region = c.zip
      JOIN At a ON c.zip = a.Zip
      JOIN Weather w ON a.Station = w.STATION
      WHERE r.homes_sold_yoy IS NOT NULL
        AND w.TEMP IS NOT NULL
      GROUP BY season, climate_zone
      ORDER BY climate_zone, season;
  `, (err, data) => {
    if (err) {
      console.log(err);
      res.json({});
    } else {
      res.json(data.rows);
    }
  });
}


// Route 9 / Query 9
const query9 = async function(req, res) {
  const population = req.query.population;
  connection.query(`
    WITH TempFluctuations AS (
      SELECT
          a.Zip AS zip,
          (MAX(w.TEMP) - MIN(w.TEMP)) AS temp_range,
          AVG(w.TEMP) AS avg_temp
      FROM Weather w
      JOIN At a ON w.STATION = a.Station
      WHERE w.TEMP IS NOT NULL
      GROUP BY a.Zip
      HAVING (MAX(w.TEMP) - MIN(w.TEMP)) > 40 -- threshold for "extreme" fluctuation
    ),
    PriceTrends AS (
        SELECT
            SUBSTRING(r.Period_begin, 1, 7) AS year_month,
            c.zip,
            AVG(r.Median_sale_price) AS avg_price
        FROM Real_Estate r
        JOIN Census c ON r.region = c.zip
        WHERE r.Median_sale_price IS NOT NULL
        GROUP BY year_month, c.zip
    )
    SELECT
        p.year_month,
        tf.zip,
        tf.temp_range,
        tf.avg_temp,
        p.avg_price
    FROM PriceTrends p
    JOIN TempFluctuations tf ON p.zip = tf.zip
    ORDER BY p.year_month, tf.zip;
  `, (err, data) => {
    if (err) {
      console.log(err);
      res.json({});
    } else {
      res.json(data.rows);
    }
  });
}






/*
HW3 CODE BELOW HERE:
*/
/******************
 * WARM UP ROUTES *
 ******************/

// Route 1: GET /author/:type
const author = async function(req, res) {
  // TODO (TASK 1): replace the values of name and pennkey with your own
  const name = 'Christopher Powell';
  const pennkey = 'cspowell';

  // checks the value of type in the request parameters
  // note that parameters are required and are specified in server.js in the endpoint by a colon (e.g. /author/:type)
  if (req.params.type === 'name') {
    // res.json returns data back to the requester via an HTTP response
    res.json({ data: name });
  } else if (req.params.type === 'pennkey') {
    res.json({ data: pennkey });
  } else {
    res.status(400).json({});
  }
}

// Route 2: GET /random
const random = async function(req, res) {
  // you can use a ternary operator to check the value of request query values
  // which can be particularly useful for setting the default value of queries
  // note if users do not provide a value for the query it will be undefined, which is falsey
  const explicit = req.query.explicit === 'true' ? 1 : 0;

  // Here is a complete example of how to query the database in JavaScript.
  // Only a small change (unrelated to querying) is required for TASK 3 in this route.
  connection.query(`
    SELECT zip
    FROM census
  `, (err, data) => {
    if (err) {
      // If there is an error for some reason, print the error message and
      // return an empty object instead
      console.log(err);
      // Be cognizant of the fact we return an empty object {}. For future routes, depending on the
      // return type you may need to return an empty array [] instead.
      res.json({});
    } else {
      // Here, we return results of the query as an object, keeping only relevant data
      // being song_id and title which you will add. In this case, there is only one song
      // so we just directly access the first element of the query results array (data.rows[0])
      // TODO (TASK 3): also return the song title in the response
      res.json({
        zip: data.rows
      });
    }
  });
}

/********************************
 * BASIC SONG/ALBUM INFO ROUTES *
 ********************************/

// Route 3: GET /song/:song_id
const song = async function(req, res) {
  // TODO (TASK 4): implement a route that given a song_id, returns all information about the song
  // Hint: unlike route 2, you can directly SELECT * and just return data.rows[0]
  // Most of the code is already written for you, you just need to fill in the query
  // const newID = '3UMrglJeju5yWyYIW6o99b'
  // console.log(req.query.id)
  const newID = req.params.song_id

  connection.query(`SELECT *
    FROM Songs A
    WHERE song_id = '${newID}' `, (err, data) => {
    if (err) {
      console.log(err);
      res.json({});
    } else {
      res.json(data.rows[0]);
    }
  });
}

// Route 4: GET /album/:album_id
const album = async function(req, res) {
  // TODO (TASK 5): implement a route that given a album_id, returns all information about the album
  const newID = req.params.album_id
  connection.query(`SELECT *
    FROM albums A
    WHERE album_id = '${newID}'`, (err, data) => {
    if (err) {
      console.log(err);
      res.json({});
    } else {
      res.json(data.rows[0]);
    }
  });
}

// Route 5: GET /albums
const albums = async function(req, res) {
  // TODO (TASK 6): implement a route that returns all albums ordered by release date (descending)
  // Note that in this case you will need to return multiple albums, so you will need to return an array of objects
  connection.query(`SELECT *
    FROM albums A
    ORDER BY A.release_date DESC`, (err, data) => {
    if (err) {
      console.log(err);
      res.json({});
    } else {
      res.json(data.rows);
    }
  });
}

// Route 6: GET /album_songs/:album_id
const album_songs = async function(req, res) {
  // TODO (TASK 7): implement a route that given an album_id, 
  // returns all songs on that album ordered by track number (ascending)
  const newID = req.params.album_id
  connection.query(`
    SELECT song_id, title, number, duration, plays
    FROM songs S 
    WHERE S.album_id IN (
        SELECT album_id
        FROM albums A
        WHERE album_id = '${newID}')
    ORDER BY S.number`, (err, data) => {
    if (err) {
      console.log(err);
      res.json({fail: "Yeehaw"});
    } else {
      res.json(data.rows);
    }
  });
}

/************************
 * ADVANCED INFO ROUTES *
 ************************/

// Route 7: GET /top_songs
const top_songs = async function(req, res) {
  const page = req.query.page;
  // TODO (TASK 8): use the ternary (or nullish) operator to set the pageSize based on the query or default to 10
  const pageSize = req.query.page_size ?? 10;

  if (!page) {
    // TODO (TASK 9)): query the database and return all songs ordered by number of plays (descending)
    // Hint: you will need to use a JOIN to get the album title as well
    connection.query(`SELECT S.song_id,S.title,S.album_id,A.title AS Album, S.plays
      FROM Songs S JOIN albums A ON S.album_id = A.album_id
      ORDER BY S.plays DESC`, (err, data) => {
      if (err) {
        console.log(err);
        res.json({});
      } else {
        res.json(data.rows);
      }
    });
  } else {
    //LIMIT ${n} OFFSET ${m}
    // TODO (TASK 10): reimplement TASK 9 with pagination
    // Hint: use LIMIT and OFFSET (see https://www.w3schools.com/php/php_mysql_select_limit.asp)
    const m = Math.max((page-1) * pageSize,0)
    const n = pageSize
    connection.query(`SELECT S.song_id,S.title,S.album_id,A.title AS Album, S.plays
      FROM Songs S JOIN albums A ON S.album_id = A.album_id
      ORDER BY S.plays DESC
      LIMIT ${n} OFFSET ${m}`, (err, data) => {
      if (err) {
        console.log(err);
        res.json({test:"paginated version"});
      } else {
        res.json(data.rows);
      }
    });
  }
}


// Route 8: GET /top_albums
const top_albums = async function(req, res) {
  // TODO (TASK 11): return the top albums ordered by aggregate number of plays of all songs on the album (descending), with optional pagination (as in route 7)
  // Hint: you will need to use a JOIN and aggregation to get the total plays of songs in an album
  const page = req.query.page;
  // TODO (TASK 8): use the ternary (or nullish) operator to set the pageSize based on the query or default to 10
  const pageSize = req.query.page_size ?? 10;

  if (!page) {
    // TODO (TASK 9)): query the database and return all songs ordered by number of plays (descending)
    // Hint: you will need to use a JOIN to get the album title as well
    connection.query(`SELECT A.album_id,A.title, SUM(S.plays) as plays
      FROM Songs S JOIN albums A ON S.album_id = A.album_id
      GROUP BY A.album_id, A.title
      ORDER BY plays DESC`, (err, data) => {
      if (err) {
        console.log(err);
        res.json({});
      } else {
        res.json(data.rows);
      }
    });
  } else {
    //LIMIT ${n} OFFSET ${m}
    // TODO (TASK 10): reimplement TASK 9 with pagination
    // Hint: use LIMIT and OFFSET (see https://www.w3schools.com/php/php_mysql_select_limit.asp)
    const m = Math.max((page-1) * pageSize,0)
    const n = pageSize
    connection.query(`SELECT A.album_id,A.title, SUM(S.plays) as plays
      FROM Songs S JOIN albums A ON S.album_id = A.album_id
      GROUP BY A.album_id, A.title
      ORDER BY plays DESC
      LIMIT ${n} OFFSET ${m}`, (err, data) => {
      if (err) {
        console.log(err);
        res.json({test:"paginated version"});
      } else {
        res.json(data.rows);
      }
    });
  }
}

// Route 9: GET /search_songs
const search_songs = async function(req, res) {
  // TODO (TASK 12): return all songs that match the given search query with parameters defaulted to those specified in API spec ordered by title (ascending)
  // Some default parameters have been provided for you, but you will need to fill in the rest
  const title = req.query.title ?? '%';
  const durationLow = req.query.duration_low ?? 60;
  const durationHigh = req.query.duration_high ?? 660;

  const playsLow = req.query.plays_low ?? 0;
  const playsHigh = req.query.plays_high ?? 1100000000;
  const danceabilityLow = req.query.danceability_low ?? 0;
  const danceabilityHigh = req.query.danceability_high ?? 1;
  const energyLow = req.query.energy_low ?? 0;
  const energyHigh = req.query.energy_high ?? 1;
  const valenceLow = req.query.valence_low ?? 0;
  const valenceHigh = req.query.valence_high ?? 1;
  const explicit = (req.query.explicit === 'true') ? 1 : 0;


  // SELECT *
  //   FROM Songs S
  //   WHERE S.title LIKE ${title} 
  //   AND S.duration >= ${durationLow} 
  //   AND S.duration <= ${durationHigh} 
  //   AND S.plays >= ${playsLow}
  //   AND S.plays <= ${playsHigh} 
  //   AND S.danceability >= ${danceabilityLow} 
  //   AND S.danceability <= ${danceabilityHigh} 
  //   AND S.energy >= ${energyLow} 
  //   AND S.energy <= ${energyHigh} 
  //   AND S.valence >= ${valenceLow} 
  //   AND S.valence <= ${valenceHigh} 
  //   AND S.explicit <= ${explicit}
  //   ORDER BY S.title ASC
  connection.query(`
    SELECT *
    FROM Songs S
    WHERE S.title LIKE '%${title}%' 
    AND S.duration >= ${durationLow} 
    AND S.duration <= ${durationHigh} 
    AND S.plays >= ${playsLow}
    AND S.plays <= ${playsHigh} 
    AND S.danceability >= ${danceabilityLow} 
    AND S.danceability <= ${danceabilityHigh} 
    AND S.energy >= ${energyLow} 
    AND S.energy <= ${energyHigh} 
    AND S.valence >= ${valenceLow} 
    AND S.valence <= ${valenceHigh} 
    AND S.explicit <= ${explicit}
    ORDER BY S.title ASC`, (err, data) => {
    if (err) {
      console.log(err);
      res.json({});
    } else {
      res.json(data.rows);
    }
  });
}

module.exports = {
  author,
  zip,
  zipPop,
  random,
  song,
  album,
  albums,
  album_songs,
  top_songs,
  top_albums,
  search_songs,
  query7,
  query8,
  query9
}
