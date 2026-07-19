import useStore from "../store/store";
import { refreshToken } from "./refreshToken";

export const apiFetch = async (url, options = {}) => {
  let token = useStore.getState().accessToken;

  const headers = {
    ...options.headers,
      "ngrok-skip-browser-warning": "true",
  };

  if (token) {
    headers.Authorization = token;
  }

  let response = await fetch(url, {
    ...options,
    headers,
    credentials: "include",
    
  });

  if (response.status !== 401) return response;

  try {
    const refreshData = await refreshToken();

    useStore.getState().setAccessToken(refreshData.token);

    const newHeaders = {
      ...options.headers,
      Authorization: refreshData.token,
     "ngrok-skip-browser-warning": "true",
    };

    return await fetch(url, {
      ...options,
      headers: newHeaders,
      credentials: "include",
    });

  } catch (err) {
    useStore.getState().logout();
    throw err;
  }
};