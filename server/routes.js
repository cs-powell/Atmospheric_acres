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



module.exports = {
  zip,
  zipPop,
}
