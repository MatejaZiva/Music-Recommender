import React from 'react'
import { useRef } from 'react';
import { useEffect } from 'react'
import useStore from '../store/store'
import '../styles/index.css'

// ... postojeći importi

export default function Cover() {
  const currentSong = useStore((state) => state.currentSong);

  // Dodajemo log da vidiš u konzoli da li slika uopšte stiže do komponente
  console.log("Trenutna slika:", currentSong?.cover);
  console.log(currentSong);
  if (!currentSong?.cover) {
    return <div className="no-cover">No Cover</div>; // Vrati bilo šta umesto null radi provere
  }

  return (
    <img 
      src={currentSong.cover}
      alt={currentSong.name}
      className="cover-image"
      // key={currentSong.id} // Dodajemo key da nateramo React da osveži sliku
    />
  );
}