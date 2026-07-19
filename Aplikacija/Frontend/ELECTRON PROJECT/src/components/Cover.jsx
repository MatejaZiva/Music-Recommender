import React from 'react'
import { useRef } from 'react';
import { useEffect } from 'react'
import useStore from '../store/store'
import '../styles/index.css'


export default function Cover() {
  const currentSong = useStore((state) => state.currentSong);

  if (!currentSong?.cover) {
    return <div className="no-cover">No Cover</div>; 
  }

  return (
    <img 
      src={currentSong.cover}
      alt={currentSong.name}
      className="cover-image"
    />
  );
}