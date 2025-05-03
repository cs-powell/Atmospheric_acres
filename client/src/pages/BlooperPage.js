import { useEffect, useState } from 'react';
import { Container, Divider, Link } from '@mui/material';
import { NavLink } from 'react-router-dom';

import LazyTable from '../components/LazyTable';
import SongCard from '../components/SongCard';
const config = require('../config.json');

export default function BlooperPage() {
  // We use the setState hook to persist information across renders (such as the result of our API calls)
  // TODO (TASK 13): add a state variable to store the app author (default to '')
  // const [author, setAuthor] = useState('');

  // The useEffect hook by default runs the provided callback after every render
  // The second (optional) argument, [], is the dependency array which signals
  // to the hook to only run the provided callback if the value of the dependency array
  // changes from the previous render. In this case, an empty array means the callback
  // will only run on the very first render.
//   useEffect(() => {
//     // Fetch request to get the song of the day. Fetch runs asynchronously.
//     // The .then() method is called when the fetch request is complete
//     // and proceeds to convert the result to a JSON which is finally placed in state.
//     fetch(`http://${config.server_host}:${config.server_port}/zip`)
//       .then(res => res.json())
//       //.then(resJson => setSongOfTheDay(resJson));
//   }, []);
    useEffect(() => {
        // Fetch request to get the song of the day. Fetch runs asynchronously.
        // The .then() method is called when the fetch request is complete
        // and proceeds to convert the result to a JSON which is finally placed in state.
        fetch(`http://${config.server_host}:${config.server_port}/bloopers`)
        .then(res => res.json())
    }, []);

  return (
    <><Container>
      <h2>Overview:&nbsp;
      </h2>
      {/* fill in overview */}
      Our application does this and that. Blah Blah. Please change this line.
      <Divider />

      <h2>Interactive Map:</h2>
      {/* add map here */}
      A cool map goes here. WOW
      
      <Divider />
      

      <h2>Search Bar:</h2>
      {/*a search bar*/}
      This will be a search bar (trust). what will it do? idk
      
      <Divider />

    </Container>
    <p></p></>
    
  );
};