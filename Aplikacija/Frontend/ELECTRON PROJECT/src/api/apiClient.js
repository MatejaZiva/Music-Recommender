import useStore from "../store/store";
import { refreshToken } from "./refreshToken";

export const apiFetch = async (
  url,
  options = {}
) => {
  
  let token = useStore.getState().accessToken;

  console.log(
  "Authorization:",
  useStore.getState().accessToken);

  let response = await fetch(url, {
    ...options,
    headers: {
      ...options.headers,
      Authorization: token,
    },
    credentials: "include",
  });

  if (response.status !== 401) {
    return response;
  }

  try {
    const refreshData = await refreshToken();

    useStore
      .getState()
      .setAccessToken(refreshData.token);

    token = refreshData.token;

    response = await fetch(url, {
      ...options,
      headers: {
        ...options.headers,
        Authorization: token,
      },
      credentials: "include",
    });

    return response;

  } catch {
    useStore.getState().logout();
    throw new Error("Session expired");
  }


};