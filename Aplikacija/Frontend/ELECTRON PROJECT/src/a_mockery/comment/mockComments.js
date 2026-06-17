import Comment from "../../models/Comment";

 const comment1 = new Comment({
    id: "1",
    text: "Ova pesma je brutalna 🔥",
    user: {
      id: "u1",
      name: "Marko",
    },
    songId: "1",
    createdAt: "2026-01-01",
  })

 const comment2 = new Comment({
    id: "2",
    text: "Nirvana klasik, nema bolje",
    user: {
      id: "u2",
      name: "Jelena",
    },
    songId: "1",
    createdAt: "2026-01-02",
  })


export const mockComments = [
    comment1, comment2
];