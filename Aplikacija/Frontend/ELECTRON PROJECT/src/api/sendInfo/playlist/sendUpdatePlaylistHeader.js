import { apiFetch } from "../../apiClient";

export async function sendUpdatePlaylistHeader(playlist_id, name, visibility) {
  const params = new URLSearchParams();

  if (name !== undefined) params.append("name", name);
  if (visibility !== undefined) params.append("visibility", visibility);

  const res = await apiFetch(
    `https://192.168.1.30:3000/playlist/update/${playlist_id}?${params.toString()}`,
    {
      method: "PATCH",
      credentials: "include",
    },
  );

  if (!res.ok) throw new Error("Failed to update Playlist header.");

  const text = await res.text();
return text ? JSON.parse(text) : null;
}
