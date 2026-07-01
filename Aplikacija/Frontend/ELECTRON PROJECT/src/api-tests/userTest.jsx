import {
  updateName,
  updatePicture,
  updatePassword,
  likeSong,
  unlikeSong,
  getAllLikedSongs,
  getUserPage,
} from "../api/userApi"
import { useState } from "react";
import testPicture from "../assets/prodigy-icon.jpg"

export default function UserTest() {
    const [file, setFile] = useState(null);
  const testUserId = 7;
  const testSongId = 28;

  const run = async (label, fn) => {
    console.log(`\n=== ${label} START ===`);
    try {
      const res = await fn();
      console.log(`=== ${label} SUCCESS ===`);
      console.log(res);
    } catch (err) {
      console.error(`=== ${label} ERROR ===`);
      console.error(err);
    }
  };

  return (
    <div style={{ padding: 20, display: "flex", flexDirection: "column", gap: 10 }}>
        <input
  type="file"
  accept="image/*"
  onChange={(e) => setFile(e.target.files[0])}
/>
      <button onClick={() => run("GET USER PAGE", () => getUserPage(testUserId))}>
        Get User Page
      </button>

      <button onClick={() => run("GET LIKED SONGS", () => getAllLikedSongs())}>
        Get All Liked Songs
      </button>

      <button onClick={() => run("LIKE SONG", () => likeSong(testSongId))}>
        Like Song
      </button>

      <button onClick={() => run("UNLIKE SONG", () => unlikeSong(testSongId))}>
        Unlike Song
      </button>

      <button
        onClick={() =>
          run("UPDATE NAME", () =>
            updateName({ name: "TEST_NAME_"})
          )
        }
      >
        Update Name "TEST_NAME_"
      </button>

      <button
        onClick={() =>
          run("UPDATE PASSWORD", () =>
            updatePassword({
              password: "1234",
            })
          )
        }
      >
        Update Password
      </button>

      <button
  disabled={!file}
  onClick={() => {
    const formData = new FormData();
    formData.append("picture", file);

    run("UPDATE PICTURE", () => updatePicture(formData));
  }}
>
  Update Picture
</button>

    </div>
  );
}