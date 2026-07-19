import { useState, useEffect } from "react";
import songAlternative from "../assets/songAlternative.jpg";
import { apiFetch } from "../api/apiClient"; // Zameni sa tačnom putanjom do tvog apiFetch-a

export function useImageUrl(path) {
  // Po defaultu stavljamo alternativnu sliku
  const [imageUrl, setImageUrl] = useState(songAlternative);

  useEffect(() => {
    // Ako nema putanje, ostaje alternativna slika
    if (!path) {
      setImageUrl(songAlternative);
      return;
    }

    let objectUrl = null;

    const fetchImage = async () => {
      try {
        const fullPath = path.replace(/\\/g, "/");
        // Ovde koristiš onaj apiFetch koji automatski šalje ngrok header!
        const response = await apiFetch(`https://groove-wired-ensnare.ngrok-free.dev/${fullPath}`);
        
        if (!response.ok) {
          throw new Error("Greška pri dohvatanju slike");
        }

        const blob = await response.blob();
        objectUrl = URL.createObjectURL(blob);
        setImageUrl(objectUrl);
        
      } catch (error) {
        console.error("Ne mogu da učitam sliku, koristim fallback:", error);
        setImageUrl(songAlternative);
      }
    };

    fetchImage();

    // Cleanup funkcija: kada se komponenta unmountuje, brišemo URL iz memorije
    return () => {
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [path]);

  return imageUrl;
}