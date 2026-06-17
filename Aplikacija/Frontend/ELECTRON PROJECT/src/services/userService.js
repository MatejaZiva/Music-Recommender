import User from "../models/User";

export function createUserFromJson(response) {
  const user = response.user?.[0]; 

  return new User({
    id: user.id,
    name: user.name,
    username: user.username,
    icon: user.icon,
    typeOfUser: user.type || user.typeOfUser,
  });
}