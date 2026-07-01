import songAlternative from "../assets/songAlternative.jpg";
 

function getImageUrl(path) {
  if (!path) return null;
  return `https://192.168.1.30:3000/${path.replace(/\\/g, "/")}`;
};

export default getImageUrl;