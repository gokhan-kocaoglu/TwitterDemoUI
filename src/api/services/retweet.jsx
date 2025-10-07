import http from "../http";

export const retweetService = {
  retweet(tweetId) {
    return http.post("/retweet", { tweetId }).then((r) => r.data);
  },
  undoByTweetId(tweetId) {
    return http.delete("/retweet", { params: { tweetId } }).then((r) => r.data);
  },
};
