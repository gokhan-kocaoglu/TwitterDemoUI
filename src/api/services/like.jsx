import http from "../http";

export const likeService = {
  like(tweetId) {
    return http.post("/like", { params: { tweetId } }).then((r) => r.data);
  },
  unlikeByTweetId(tweetId) {
    // backend nasıl tasarladıysa ona göre:
    return http.delete("/like", { params: { tweetId } }).then((r) => r.data);
  },
};
