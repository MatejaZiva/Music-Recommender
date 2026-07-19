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
  const url = `https://groove-wired-ensnare.ngrok-free.dev/comment/list/${songId}?sort=${sortBy}&timeStamp=${timeStamp}`;
  const res = await apiFetch(url, { method: "GET", credentials: "include" });
  return normalizeCommentsResponse(res);
};

export const getMoreComments = async (songId, sortBy, lastComment, timeStamp) => {

  const url = `https://groove-wired-ensnare.ngrok-free.dev/comment/list/more/${songId}?timeStamp=${timeStamp}&sort=${sortBy}`;

  let body = { 
    lastCommentId: parseInt(lastComment.id, 10) 
  };

  if (sortBy === "newest") {
    body.lastCreateDate = parseInt(lastComment.createdate || lastComment.createdDate, 10);
  } else if (sortBy === "mostLiked") {
    body.lastLikeCountComment = parseInt(lastComment.likeCounter, 10) || 0; 
  }


  const res = await apiFetch(url, {
    method: "PUT",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  return normalizeCommentsResponse(res);
};

export const postComment = async (songId, commentData) => {
  const url = `https://groove-wired-ensnare.ngrok-free.dev/comment/post/${songId}`;
  return apiFetch(url, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ comment: commentData.text }),
  });
}; 

export const likeComment = (commentId, songId) => {
  const url = `https://groove-wired-ensnare.ngrok-free.dev/comment/like/${commentId}/song/${songId}`;
  return apiFetch(url, { method: "PATCH", credentials: "include" });
};

export const deleteComment = (commentId, songId) => {
  const url = `https://groove-wired-ensnare.ngrok-free.dev/comment/delete/${commentId}/song/${songId}`;
  return apiFetch(url, { method: "DELETE", credentials: "include" });
};
