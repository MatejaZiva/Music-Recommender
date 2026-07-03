import { apiFetch } from "./apiClient";

const normalizeCommentsResponse = async (res) => {
  try {
    if (!res.ok) return [];
    const text = await res.text();
    if (!text) return [];
    const data = JSON.parse(text);
    return data?.comments ? (Array.isArray(data.comments) ? data.comments : [data.comments]) : (Array.isArray(data) ? data : []);
  } catch (e) {
    return [];
  }
};

export const getInitialComments = async (songId, sortBy = "newest") => {
  const timeStamp = Date.now();
  const url = `https://192.168.1.30:3000/comment/list/${songId}?sort=${sortBy}&timeStamp=${timeStamp}`;
  const res = await apiFetch(url, { method: "GET", credentials: "include" });
  return normalizeCommentsResponse(res);
};

export const getMoreComments = async (songId, sortBy, lastComment, timeStamp) => {
  console.log("🌐 getMoreComments called");

  const url = `https://192.168.1.30:3000/comment/list/more/${songId}?timeStamp=${timeStamp}&sort=${sortBy}`;

  // 1. Uvek šaljemo lastCommentId, i OBAVEZNO ga pretvaramo u broj
  let body = { 
    lastCommentId: parseInt(lastComment.id, 10) 
  };

  // 2. Dodajemo isključivo ono polje koje je tražio, u zavisnosti od sortiranja
  if (sortBy === "newest") {
    // Uzimamo createdate (ili createdDate) i pretvaramo u čist broj
    body.lastCreateDate = parseInt(lastComment.createdate || lastComment.createdDate, 10);
  } else if (sortBy === "mostLiked") {
    // Uzimamo broj lajkova i pretvaramo u čist broj (ako iz nekog razloga nema, šaljemo 0)
    body.lastLikeCountComment = parseInt(lastComment.likeCounter, 10) || 0; 
  }

  console.log("📤 PERFEKTAN request body:", body);

  const res = await apiFetch(url, {
    method: "PUT",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  return normalizeCommentsResponse(res);
};

export const postComment = async (songId, commentData) => {
  const url = `https://192.168.1.30:3000/comment/post/${songId}`;
  return apiFetch(url, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ comment: commentData.text }),
  });
}; // <-- OVO JE ZATVARANJE FUNKCIJE KOJE TI JE FALILO

export const likeComment = (commentId, songId) => {
  const url = `https://192.168.1.30:3000/comment/like/${commentId}/song/${songId}`;
  return apiFetch(url, { method: "PATCH", credentials: "include" });
};

export const deleteComment = (commentId, songId) => {
  const url = `https://192.168.1.30:3000/comment/delete/${commentId}/song/${songId}`;
  return apiFetch(url, { method: "DELETE", credentials: "include" });
};