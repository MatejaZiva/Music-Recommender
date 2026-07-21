import { useEffect } from "react";
import useStore from "../store/store";
import UserCard from "./reusable/UserCard";
import { getFriends } from "../api/friendApi";
import { useTranslation } from "react-i18next";

export default function Friends({ user_id }) {
  const friends = useStore((state) => state.friends);
  const setFriends = useStore((state) => state.setFriends);
  const {t} = useTranslation();

  useEffect(() => {
    if (!user_id) return;

    getFriends(user_id)
      .then((data) => {
        setFriends(data);
      })
      .catch(console.error);
  }, [user_id, setFriends]);

  const updatedFriends = friends.map((friend) => ({
    ...friend,
    typeOfUser: "standard",
  }));

  return (
    <div className="flex-col">
      <p
        className="section-title green-text-glow"
        style={{ fontSize: "40px", marginLeft: "20px", marginBottom: "20px", marginTop: "15px"  }}
      >
        {t("MY FRIENDS")}
      </p>
      <div className="flex-row-center ">
        {updatedFriends.map((user) => (
          <div style={{ marginRight: "10px", marginLeft: "10px"}}>
            <UserCard key={user.id} user={user} />
          </div>
        ))}
      </div>
    </div>
  );
}
