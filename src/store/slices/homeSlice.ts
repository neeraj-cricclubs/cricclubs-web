import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { set } from "lodash";
import {
  getAllLiveStreamingMatchesThunk,
  getHomePageFeedThunk,
  getPostByIdThunk,
  getPostsByHashTagThunk,
  voteForPollThunk,
} from "../../api/thunks/HomeThunk";
import { getConnectionSuggestionsThunk } from "../../api/thunks/searchScreenThunk";
import { LiveStreams } from "../../interfaces/homeInterface";
import { ConnectionSuggestionsProps } from "../../interfaces/SearchScreenInterface";
import {
  GroupedComments,
  PollResponse,
  Post,
} from "../../screens/HomeScreen/HomeScreen.interface";

interface InitialValues {
  meta: { loading: boolean };
  liveStreams?: LiveStreams[];
  connectionsSuggestions?: ConnectionSuggestionsProps[];
  posts?: Post[];
  pagination?: { postPage: number; liveStreamsPage: number };
  votePollLoading?: { pollId: number; loading: boolean };
  showAd: boolean;
  comments?: GroupedComments;
  selectedPostId?: string;
  selectedCommentId?: string;
  isPostCommentLoading: boolean;
  hashTagPosts?: Post[];
}

const initialValues: InitialValues = {
  meta: { loading: false },
  connectionsSuggestions: undefined,
  liveStreams: undefined,
  posts: undefined,
  pagination: { postPage: 0, liveStreamsPage: 0 },
  votePollLoading: { pollId: -1, loading: false },
  showAd: false,
  comments: {},
  isPostCommentLoading: false,
  hashTagPosts: undefined,
};

export const homeSlice = createSlice({
  name: "home",
  initialState: initialValues,

  reducers: {
    setConnectionSuggestions: (state, action) => {
      set(state, "connectionsSuggestions", action.payload);
    },
    setLiveStreams: (state, action) => {
      set(state, "liveStreams", action.payload);
    },
    setPagination: (state, action) => {
      set(state, "pagination", action.payload);
    },
    clearPosts: (state, action) => {
      set(state, "posts", undefined);
    },

    setPostPage: (state, action) => {
      if (state.pagination) state.pagination.postPage = action.payload;
    },
    setShowAd: (state, action) => {
      set(state, "showAd", action.payload);
    },
    managePostLikes: (
      state,
      action: PayloadAction<{
        postId: string;
        likeOrDisLike: 0 | 1;
        type: "add" | "remove";
      }>
    ) => {
      const { likeOrDisLike, postId, type } = action.payload;

      const key1 = likeOrDisLike === 1 ? "isLiked" : "isDisLiked";
      const key2 = likeOrDisLike === 1 ? "likedCount" : "disLikedCount";

      state.posts = state?.posts?.map((item) => {
        if (item.postId === postId) {
          return {
            ...item,
            [key1]: type === "add" ? "1" : "0",
            [key2]:
              Number(item?.[key2]) !== 0
                ? String(Number(item?.[key2]) + (type === "add" ? 1 : -1))
                : String(Number(item?.[key2]) + 1),
          };
        }
        return item;
      });

      state.hashTagPosts = state?.hashTagPosts?.map((item) => {
        if (item.postId === postId) {
          return {
            ...item,
            [key1]: type === "add" ? "1" : "0",
            [key2]:
              Number(item?.[key2]) !== 0
                ? String(Number(item?.[key2]) + (type === "add" ? 1 : -1))
                : String(Number(item?.[key2]) + 1),
          };
        }
        return item;
      });
    },
    managePostShares: (
      state,
      action: PayloadAction<{
        postId: string;
      }>
    ) => {
      const { postId } = action.payload;

      state.posts = state?.posts?.map((item) => {
        if (item.postId === postId) {
          return {
            ...item,
            sharesCount: String(Number(item?.sharesCount) + 1),
          };
        }
        return item;
      });

      state.hashTagPosts = state?.hashTagPosts?.map((item) => {
        if (item.postId === postId) {
          return {
            ...item,
            sharesCount: String(Number(item?.sharesCount) + 1),
          };
        }
        return item;
      });
    },
    setPostComments: (state, action) => {
      set(state, "comments", action.payload);
    },
    setSelectedPostId: (state, action) => {
      set(state, "selectedPostId", action.payload);
    },
    setSelectedCommentId: (state, action) => {
      set(state, "selectedCommentId", action.payload);
    },
    setIsPostCommentLoading: (state, action) => {
      set(state, "isPostCommentLoading", action.payload);
    },
    setPosts: (state, action) => {
      set(state, "posts", action.payload);
    },
    setHashTagPosts: (state, action) => {
      set(state, "hashTagPosts", action.payload);
    },
  },
  extraReducers(builder) {
    builder

      .addCase(getAllLiveStreamingMatchesThunk.pending, (state) => {
        set(state, "meta", { loading: true });
      })
      .addCase(getAllLiveStreamingMatchesThunk.fulfilled, (state, action) => {
        const payload = action.payload;

        if ((state.pagination?.liveStreamsPage ?? 0) < payload?.page) {
          set(state, "liveStreams", [
            ...(state?.liveStreams ?? []),
            ...(payload?.data?.data ?? []),
          ]);
          set(state, "pagination", { liveStreamsPage: payload.page });
        }
        set(state, "meta", { loading: false, status: "success" });
      })
      .addCase(getAllLiveStreamingMatchesThunk.rejected, (state) => {
        set(state, "meta", { loading: false });
      })

      .addCase(getConnectionSuggestionsThunk.pending, (state) => {
        set(state, "meta", { loading: true });
      })
      .addCase(getConnectionSuggestionsThunk.fulfilled, (state, action) => {
        set(state, "connectionsSuggestions", action.payload?.data);
        set(state, "meta", { loading: false, status: "success" });
      })
      .addCase(getConnectionSuggestionsThunk.rejected, (state) => {
        set(state, "meta", { loading: false });
      })
      .addCase(getHomePageFeedThunk.pending, (state) => {
        set(state, "meta", { loading: true });
      })
      .addCase(getHomePageFeedThunk.fulfilled, (state, action) => {
        const { data, isRefresh } = action.payload;

        // if ((state?.pagination?.postPage ?? 0) < page) {
        if (isRefresh) {
          set(state, "posts", data);
        } else {
          set(state, "posts", [...(state?.posts ?? []), ...(data ?? [])]);
        }

        //   set(state, "pagination", { postPage: page });
        // }

        set(state, "meta", { loading: false, status: "success" });
      })
      .addCase(getHomePageFeedThunk.rejected, (state) => {
        set(state, "meta", { loading: false });
      })
      .addCase(voteForPollThunk.pending, (state) => {
        set(state, "meta", { loading: true });
      })
      .addCase(
        voteForPollThunk.fulfilled,
        (
          state,
          action: PayloadAction<{ data: PollResponse; pollId: number }>
        ) => {
          const { data, pollId } = action.payload;
          state.posts = state?.posts?.map((item) => {
            if (item.pollId === pollId) {
              return {
                ...item,
                pollsResponse: {
                  ...(item?.pollsResponse ?? {}),
                  ...(data ?? {}),
                },
                pollsData: {
                  ...item?.pollsData,
                  status: 1,
                  pollVotes: (item?.pollsData?.pollVotes ?? 0) + 1,
                },
              };
            }
            return item;
          });

          state.hashTagPosts = state?.hashTagPosts?.map((item) => {
            if (item.pollId === pollId) {
              return {
                ...item,
                pollsResponse: {
                  ...(item?.pollsResponse ?? {}),
                  ...(data ?? {}),
                },
                pollsData: {
                  ...item?.pollsData,
                  status: 1,
                  pollVotes: (item?.pollsData?.pollVotes ?? 0) + 1,
                },
              };
            }
            return item;
          });
          set(state, "meta", { loading: false, status: "success" });
        }
      )
      .addCase(voteForPollThunk.rejected, (state) => {
        set(state, "meta", { loading: false });
      })
      .addCase(getPostByIdThunk.pending, (state) => {
        set(state, "meta", { loading: true });
      })
      .addCase(getPostByIdThunk.fulfilled, (state, action) => {
        const { fromPostDetails, data } = action.payload;

        if (fromPostDetails) {
          set(state, "posts", [data]);
        }
      })
      .addCase(getPostByIdThunk.rejected, (state) => {
        set(state, "meta", { loading: false });
      })
      .addCase(getPostsByHashTagThunk.pending, (state) => {
        set(state, "meta", { loading: true });
      })
      .addCase(getPostsByHashTagThunk.fulfilled, (state, action) => {
        const { data, isRefresh } = action.payload;
        if (isRefresh) {
          set(state, "hashTagPosts", data);
        } else {
          set(state, "hashTagPosts", [
            ...(state?.hashTagPosts ?? []),
            ...(data ?? []),
          ]);
        }
      })
      .addCase(getPostsByHashTagThunk.rejected, (state) => {
        set(state, "meta", { loading: false });
      });
  },
});

export const {
  setPosts,
  setShowAd,
  clearPosts,
  setPostPage,
  setPagination,
  setLiveStreams,
  managePostLikes,
  setPostComments,
  managePostShares,
  setSelectedPostId,
  setSelectedCommentId,
  setIsPostCommentLoading,
  setConnectionSuggestions,
  setHashTagPosts,
} = homeSlice.actions;

export default homeSlice.reducer;
