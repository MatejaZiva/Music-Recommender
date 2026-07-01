import { useEffect } from "react";
import useStore from "../store/store";
import UserCard from "./reusable/UserCard";
import { getFriends } from "../api/friendApi";

export default function Friends({ user_id }) {
  // 1. Povlačimo friends i setFriends iz Zustand-a
  const friends = useStore((state) => state.friends);
  const setFriends = useStore((state) => state.setFriends);

  useEffect(() => {
    if (!user_id) return;

    getFriends(user_id)
      .then((data) => {
        console.log("FRIENDS DATA:", data);
        // 2. Umesto lokalnog state-a, punimo globalni store
        setFriends(data);
      })
      .catch(console.error);
  }, [user_id, setFriends]);

  return (
    <div className="flex-row-center p-10">
      {friends.map((user) => (
        <div style={{ margin: "10px" }}>
        <UserCard
          key={user.id}
          user={user}
          />
        </div>
      ))}
    </div>
  );
}