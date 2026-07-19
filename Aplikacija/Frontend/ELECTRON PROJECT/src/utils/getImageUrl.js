import songAlternative from "../assets/songAlternative.jpg";
 

function getImageUrl(path) {
  if (!path) return null;
  return `https://groove-wired-ensnare.ngrok-free.dev/${path.replace(/\\/g, "/")}`;
};

export default getImageUrl;