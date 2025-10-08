import http from "../http";

export const likeService = {
  like(tweetId) {
    return http.post("/like", tweetId).then((r) => r.data);
  },
  unlike(tweetId) {
    // backend nasıl tasarladıysa ona göre:
    return http.post("/dislike", tweetId).then((r) => r.data);
  },
  getByUser(userId) {
    return http.get("/like/byUser", { params: { userId } }).then((r) => r.data);
  },
};
