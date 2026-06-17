import React from 'react'
import { useNavigate } from "react-router-dom"



export default function Uploader() {
  const navigate = useNavigate();
  return (
    <div className="uploader-container">
        
    </div>
  )
}





// import React, { useRef } from 'react'
// import '../styles/index.css'
// import useStore from '../store/store'
// import { parseCover } from '../services/parseCover';
// import * as mm from 'music-metadata-browser';
// import Song from '../models/Song'; 




// export default function Uploader() {


//   const addToQueue = useStore((state) => state.addToQueue);

//   const fileInputRef = useRef(null); //sad ne pokazuje ni nasta

//   const handleUploadClick = () => {
//     fileInputRef.current.click();
//   };

//   const handleDeDeleteClick = () => {
//     console.log("Korisnik je kliknuo na dugme za brisanje");
//   };

//  const addSongToQueue = async (event) => {
//   const file = event.target.files[0];
//   if (!file) return;

//   if (file.type !== 'audio/mpeg') return;

//   const metadata = await mm.parseBlob(file);

//   const cover = metadata.common.picture?.[0]
//   ? parseCover(metadata)
//   : null;

//   const song = {
//     id: crypto.randomUUID(),
//     name: file.name,
//     url: URL.createObjectURL(file),
//     cover: cover
//   };

//   addToQueue(song);

//   event.target.value = "";
// };


//   return (
//     <div className="uploader-container">
//         <input
//         type="file"
//         ref={fileInputRef}
//         onChange={addSongToQueue}
//         style={{display: 'none'}}
//         accept='audio/*'
//         />
//         <button onClick={handleUploadClick}>Upload</button>
//     </div>
//   )
// }
