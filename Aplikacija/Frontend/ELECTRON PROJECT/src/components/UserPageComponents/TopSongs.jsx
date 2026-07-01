import { useState, useEffect } from "react";
import useStore from "../../store/store";
import getImageUrl from "../../utils/getImageUrl";
import songAlternative from "../../assets/songAlternative.jpg";

export default function TopSongs({ listOfSongs = [] }) {


  return (
    <div className="flex-column  top-songs-container">
      {listOfSongs.map((song, index) => (
        <div className="top-song p-10 flex-row-center gap-32" key={song?.id ?? index}>
          {song ? (
            <>
              <div>{index}.</div>
              <img
                src={
                  song?.pictureLocation
                    ? getImageUrl(song.pictureLocation)
                    
                    : songAlternative
                }
                alt={song?.name}
                className="size-50"
              />{" "}
              <div>{song.name}</div>
              <div>{song.popularity}</div>
            </>
          ) : (
            <></>
          )}
        </div>
      ))}
    </div>
  );
}
