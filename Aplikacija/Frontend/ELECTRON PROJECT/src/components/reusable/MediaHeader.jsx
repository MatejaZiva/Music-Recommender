//za plejlistu, album i pesmu
import { useNavigate } from "react-router-dom";
import albumAlternative from "../../assets/albumAlternative.jpg"
import playlistAlternative from "../../assets/playlistAlternative.jpg"
import songAlternative from "../../assets/songAlternative.jpg"
import getImageUrl from "../../utils/getImageUrl";

export default function MediaHeader({item, type, /*,editMode*/}) 
{
    const navigate = useNavigate();
    if (!item) return null;
      const fallbackPictureMap = {
      album: albumAlternative,
      playlist: playlistAlternative,
      song: songAlternative
    };
    const imgSrc = getImageUrl(item.pictureLocation) || fallbackPictureMap[type];
    return(
        <>
        <div className="media-header">
            
            <img src={imgSrc} alt={item.name}
            onError={(e) => e.currentTarget.src = fallbackPictureMap[type]}
            className="media-cover"/>
            {/* {editMode && (
                <div
                className="cover-overlay"
                onClick={() => fileInputRef.current.click()}>
               Change photo </div>
            )} */}
            <div className="media-header-info">
                <h1 className = "clickable" onClick={() => navigate(-1)}>
                    {item.name}</h1>
                <div className = "clickable" onClick={() => navigate(-1)}>
                    {item.ownerName}</div>

                {type === "song" && ( 
                <div className = "clickable" onClick={() => navigate(-1)}>{item.album}</div>
                )}
            </div>
        </div>
        </>
    
    )
}