import { createRoot } from 'react-dom/client';
import { useNavigate } from 'react-router-dom';
import icon from "../a_mockery/user/User1 - Icon.png";
import banner from "../a_mockery/user/User1 - Banner.png";

const UserPage = () => {
      const navigate = useNavigate();
        const artist = {
            name: "Alice in Chains",
            username: "alice_in_chains",
            id: 1,
            followers: 0,
            bio: "Alice in Chains is an American rock band formed in Seattle, Washington in 1987.",
            icon: icon,
            banner: banner,
            //? genre: "Grunge",
          };

        const songs = [
            {
                id: 1,
                name: "Down in a Hole",
                views: 100,
                duration: "5:38",
                songLocation: null,
                albumId: 2,
            },
            {
                id: 2,
                name: "Nutshell",
                views: 50,
                duration: "4:15",
                songLocation: null,
                albumId: 1,
            }
        ];

        const albums = [
            {
              id: 1,
              name: "Dirt",
              cover: null,
            },
            {
              id: 2,
              name: "Facelift",
              cover: null,
            }
        ];

  return (
  <>
  </>
  );

};
export default UserPage;