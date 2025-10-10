import http from "../http";

export const retweetService = {
  retweet(tweetId) {
    return http.post("/retweet", tweetId).then((r) => r.data);
  },
  undoRetweet(tweetId) {
    return http.delete(`/retweet/${tweetId}`).then((r) => r.data);
  },
  findRetweet() {
    return http.get(`/retweet/by-tweet`).then((r) => r.data);
  },
};
