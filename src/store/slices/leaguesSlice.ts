import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { set } from "lodash";
import {
  getAlbumByIdThunk,
  getAlbumsThunk,
  getArticlesThunk,
  getBattingStatsThunk,
  getBowlingStatsThunk,
  getDocumentsThunk,
  getFeildingStatsThunk,
  getInternationalNewsThunk,
  getLeagueMatchesThunk,
  getLeagueSchedulesThunk,
  getleaguesDetailsThunk,
  getLeagueSocialThunk,
  getNewsThunk,
  getNumbersThunk,
  getPlayerRankingsThunk,
  getPlayerStatsThunk,
  getPointsTableThunk,
  getPostsByLeaguePageThunk,
  getSeriesListThunk,
  getSponsorThunk,
  getTeamsListThunk,
} from "../../api/thunks/leaguesThunk";
import {
  AlbumsDataResponse,
  Article,
  BattingStats,
  BowlingStats,
  CoverPhoto,
  Document,
  FieldingStats,
  LeagueDetails,
  LeagueMatches,
  LeagueSchedule,
  LeagueSocialDataProps,
  LeagueTeam,
  News,
  Numbers,
  PlayerRankings,
  PlayerStats,
  PointsTable,
  PostsByLeaguePage,
  Series,
  Sponsors,
} from "../../interfaces/LeaguesInterface";
import { IdValue, StringOrNumber } from "../../interfaces/ScoringInterface";
import { Club } from "../../screens/MyGamesScreen/LeaguesScreen";

interface InitialValues {
  selectedLeague?: Club;
  clubsList?: Club[];
  internationalNews?: News[];
  [key: number]: {
    meta: { isLoading: boolean };
    data: {
      news?: News[];
      articles?: Article[];
      numbers?: Numbers;
      sponsers?: Sponsors[];
      postsByLeaguePage?: PostsByLeaguePage[];
      leagueDetails?: LeagueDetails;
      leagueSocialData?: LeagueSocialDataProps;
      pointsTable?: PointsTable[];
      teamsList?: LeagueTeam;
      seriesList?: Series;
      matchesList?: LeagueMatches[];
      schedulesList?: LeagueSchedule;
      albums?: AlbumsDataResponse[];
      albumsById?: CoverPhoto[];
      documents?: Document[];
      playerStats?: PlayerStats[];
      playerRankings?: PlayerRankings[];
      battingStats?: BattingStats[];
      bowlingStats?: BowlingStats[];
      fieldingStats?: FieldingStats[];
      battingStatsFilters?: {
        selectedSeries: IdValue | null;
        selectedTeam: IdValue | null;
        selectedPowerplay: IdValue | null;
      };
      bowlingStatsFilters?: {
        selectedSeries: IdValue | null;
        selectedTeam: IdValue | null;
        selectedPowerplay: IdValue | null;
      };
      fieldingStatsFilters?: {
        selectedSeries: IdValue | null;
        selectedTeam: IdValue | null;
        selectedPowerplay: IdValue | null;
      };
      transformedSeriesList?: IdValue[];
      isControlPanelOpen: boolean;
      showShareActionSheet: boolean;
      matchesResultFilter: {
        clubId?: number;
        teamId: StringOrNumber;
        year: StringOrNumber;
        seriesId: StringOrNumber;
      };
      leagueTeamFilter: {
        seriesId?: IdValue;
      };
    };
  };
}

const initialValues: InitialValues = {
  selectedLeague: undefined,
};

const getClubId = (state: InitialValues) => {
  return state.selectedLeague?.clubId;
};

export const leaguesSlice = createSlice({
  name: "leagueSlice",
  initialState: initialValues,

  reducers: {
    setSelectedLeague: (state, action: PayloadAction<Club>) => {
      const clubId = action.payload?.clubId ?? 0;
      if (!state[clubId]) {
        state[clubId] = { data: {} };
      }
      state[clubId].data.matchesResultFilter = undefined;

      set(state, "selectedLeague", action.payload);
    },
    setBattingStatsFilters: (state, action) => {
      const clubId = getClubId(state) ?? 0;
      if (!state[clubId]) {
        state[clubId] = { data: {} };
      }
      state[clubId].data.battingStatsFilters = action.payload;
    },
    setBowlingStatsFilters: (state, action) => {
      const clubId = getClubId(state) ?? 0;
      if (!state[clubId]) {
        state[clubId] = { data: {} };
      }
      state[clubId].data.bowlingStatsFilters = action.payload;
    },
    setFieldingStatsFilters: (state, action) => {
      const clubId = getClubId(state) ?? 0;
      if (!state[clubId]) {
        state[clubId] = { data: {} };
      }
      state[clubId].data.fieldingStatsFilters = action.payload;
    },
    setTransformedSeriesList: (state, action) => {
      const clubId = getClubId(state) ?? 0;
      if (!state[clubId]) {
        state[clubId] = { data: {} };
      }
      state[clubId].data.transformedSeriesList = action.payload;
    },
    clearLeaguesData: (state, action) => {
      state = { selectedLeague: undefined };
    },
    setIsControlPanelOpen: (state, action) => {
      const clubId = getClubId(state) ?? 0;
      if (!state[clubId]) {
        state[clubId] = { data: {} };
      }
      state[clubId].data.isControlPanelOpen = action.payload;
    },
    setClubsList: (state, action) => {
      set(state, "clubsList", action.payload);
    },
    setShowShareActionSheet: (state, action) => {
      const clubId = getClubId(state) ?? 0;
      if (!state[clubId]) {
        state[clubId] = { data: {} };
      }
      state[clubId].data.showShareActionSheet = action.payload;
    },
    setMatchesResultFilter: (state, action) => {
      const clubId = getClubId(state) ?? 0;
      if (!state[clubId]) {
        state[clubId] = { data: {} };
      }
      state[clubId].data.matchesResultFilter = {
        ...(state?.[clubId]?.data?.matchesResultFilter ?? {}),
        ...action.payload,
      };
    },
    setLeagueTeamFilter: (state, action) => {
      const clubId = getClubId(state) ?? 0;
      if (!state[clubId]) {
        state[clubId] = { data: {} };
      }
      state[clubId].data.leagueTeamFilter = action.payload;
    },
    setTeamsData: (state, action) => {
      const clubId = getClubId(state) ?? 0;
      if (!state[clubId]) {
        state[clubId] = { data: {} };
      }
      state[clubId].data.teamsList = action.payload;
    },
    updateLeagueDetails: (state, action) => {
      const clubId = getClubId(state) ?? 0;
      if (!state[clubId]) {
        state[clubId] = { data: {} };
      }
      state[clubId].data.leagueDetails = {
        ...(state?.[clubId]?.data?.leagueDetails ?? {}),
        ...action.payload,
      };
    },
    clearNewsData: (state, action) => {
      const clubId = getClubId(state) ?? 0;
      if (!state[clubId]) {
        state[clubId] = { data: {} };
      }
      state[clubId].data.news = [];
    },
    clearSchedulesList: (state, action) => {
      const clubId = getClubId(state) ?? 0;
      if (!state[clubId]) {
        state[clubId] = { data: {} };
      }
      state[clubId].data.schedulesList = undefined;
    },
    clearMatchesList: (state, action) => {
      const clubId = getClubId(state) ?? 0;
      if (!state[clubId]) {
        state[clubId] = { data: {} };
      }
      state[clubId].data.matchesList = undefined;
    },
    updateFollowCount: (state, action) => {
      const clubId = getClubId(state) ?? 0;
      if (!state[clubId]) {
        state[clubId] = { data: {} };
      }

      const leagueSocialData = state?.[clubId]?.data?.leagueSocialData;

      state[clubId].data.leagueSocialData = {
        ...(leagueSocialData ?? {}),
        followersCount:
          leagueSocialData?.following === 1
            ? (leagueSocialData?.followersCount ?? 1) - 1
            : (leagueSocialData?.followersCount ?? 0) + 1,
        following: leagueSocialData?.following === 1 ? 0 : 1,
      };
    },
  },

  extraReducers(builder) {
    builder

      .addCase(getleaguesDetailsThunk.pending, (state) => {
        set(state, "meta", { isLoading: true });
      })
      .addCase(getleaguesDetailsThunk.fulfilled, (state, action) => {
        const clubId = getClubId(state) ?? 0;
        if (!state[clubId]) {
          state[clubId] = { data: {} };
        }
        state[clubId].data.leagueDetails = action.payload?.data;
        set(state, "meta", { isLoading: false, status: "success" });
      })
      .addCase(getleaguesDetailsThunk.rejected, (state) => {
        set(state, "meta", { isLoading: false });
      })

      .addCase(getNewsThunk.pending, (state) => {
        set(state, "meta", { isLoading: true });
      })
      .addCase(getNewsThunk.fulfilled, (state, action) => {
        const payload = action.payload;
        const clubId = getClubId(state) ?? 0;
        // if (
        //   (state?.[clubId]?.data?.pagination?.newsPage ?? 0) < payload?.page
        // ) {
        // Ensure state[clubId] exists
        if (!state[clubId]) {
          state[clubId] = { data: {} };
        }

        // Ensure state[clubId].data exists
        if (!state[clubId].data) {
          state[clubId].data = {};
        }

        // // Ensure state[clubId].data.pagination exists
        // if (!state[clubId].data.pagination) {
        //   state[clubId].data.pagination = { newsPage: 0 };
        // }

        // Now it's safe to assign values
        state[clubId].data.news = [
          ...(state[clubId].data.news ?? []),
          ...(payload?.data?.data ?? []),
        ];
        // state[clubId].data.pagination.newsPage = payload?.page;
        // }
        set(state, "meta", { isLoading: false, status: "success" });
      })
      .addCase(getNewsThunk.rejected, (state) => {
        set(state, "meta", { isLoading: false });
      })

      .addCase(getInternationalNewsThunk.pending, (state) => {
        set(state, "meta", { isLoading: true });
      })
      .addCase(getInternationalNewsThunk.fulfilled, (state, action) => {
        const payload = action.payload;
        state.internationalNews = [
          ...(Array.isArray(state.internationalNews)
            ? state.internationalNews
            : []),
          ...(payload?.data ?? []),
        ];
        set(state, "meta", { isLoading: false, status: "success" });
      })
      .addCase(getInternationalNewsThunk.rejected, (state) => {
        set(state, "meta", { isLoading: false });
      })

      .addCase(getArticlesThunk.pending, (state) => {
        set(state, "meta", { isLoading: true });
      })
      .addCase(getArticlesThunk.fulfilled, (state, action) => {
        const clubId = getClubId(state) ?? 0;
        if (!state[clubId]) {
          state[clubId] = { data: {} };
        }
        state[clubId].data.articles = action.payload?.data;
        set(state, "meta", { isLoading: false, status: "success" });
      })
      .addCase(getArticlesThunk.rejected, (state) => {
        set(state, "meta", { isLoading: false });
      })

      .addCase(getPostsByLeaguePageThunk.pending, (state) => {
        set(state, "meta", { isLoading: true });
      })
      .addCase(getPostsByLeaguePageThunk.fulfilled, (state, action) => {
        const clubId = getClubId(state) ?? 0;
        if (!state[clubId]) {
          state[clubId] = { data: {} };
        }
        state[clubId].data.postsByLeaguePage = action.payload?.data;
        set(state, "meta", { isLoading: false, status: "success" });
      })
      .addCase(getPostsByLeaguePageThunk.rejected, (state) => {
        set(state, "meta", { isLoading: false });
      })

      .addCase(getNumbersThunk.pending, (state) => {
        set(state, "meta", { isLoading: true });
      })
      .addCase(getNumbersThunk.fulfilled, (state, action) => {
        const clubId = getClubId(state) ?? 0;
        if (!state[clubId]) {
          state[clubId] = { data: {} };
        }
        state[clubId].data.numbers = action.payload?.data;
        set(state, "meta", { isLoading: false, status: "success" });
      })
      .addCase(getNumbersThunk.rejected, (state) => {
        set(state, "meta", { isLoading: false });
      })

      .addCase(getPointsTableThunk.pending, (state) => {
        set(state, "meta", { isLoading: true });
      })
      .addCase(getPointsTableThunk.fulfilled, (state, action) => {
        const clubId = getClubId(state) ?? 0;
        if (!state[clubId]) {
          state[clubId] = { data: {} };
        }
        state[clubId].data.pointsTable = action.payload?.data;
        set(state, "meta", { isLoading: false, status: "success" });
      })
      .addCase(getPointsTableThunk.rejected, (state) => {
        set(state, "meta", { isLoading: false });
      })

      .addCase(getTeamsListThunk.pending, (state) => {
        set(state, "meta", { isLoading: true });
      })
      .addCase(getTeamsListThunk.fulfilled, (state, action) => {
        const clubId = getClubId(state) ?? 0;
        if (!state[clubId]) {
          state[clubId] = { data: {} };
        }
        state[clubId].data.teamsList = action.payload?.data ?? [];
        set(state, "meta", { isLoading: false, status: "success" });
      })
      .addCase(getTeamsListThunk.rejected, (state) => {
        set(state, "meta", { isLoading: false });
      })

      .addCase(getSeriesListThunk.pending, (state) => {
        set(state, "meta", { isLoading: true });
      })
      .addCase(getSeriesListThunk.fulfilled, (state, action) => {
        const clubId = getClubId(state) ?? 0;
        if (!state[clubId]) {
          state[clubId] = { data: {} };
        }
        state[clubId].data.seriesList = {
          ...(action.payload?.data ?? {}),
          seriesList:
            action.payload?.data?.seriesList?.sort(
              (a, b) => b?.seriesID - a?.seriesID
            ) ?? [],
        };

        set(state, "meta", { isLoading: false, status: "success" });
      })
      .addCase(getSeriesListThunk.rejected, (state) => {
        set(state, "meta", { isLoading: false });
      })

      .addCase(getSponsorThunk.pending, (state) => {
        set(state, "meta", { isLoading: true });
      })
      .addCase(getSponsorThunk.fulfilled, (state, action) => {
        const clubId = getClubId(state) ?? 0;
        if (!state[clubId]) {
          state[clubId] = { data: {} };
        }
        state[clubId].data.sponsers = action.payload?.data ?? [];
        set(state, "meta", { isLoading: false, status: "success" });
      })
      .addCase(getSponsorThunk.rejected, (state) => {
        set(state, "meta", { isLoading: false });
      })

      .addCase(getLeagueMatchesThunk.pending, (state) => {
        set(state, "meta", { isLoading: true });
      })
      .addCase(getLeagueMatchesThunk.fulfilled, (state, action) => {
        const clubId = getClubId(state) ?? 0;
        if (!state[clubId]) {
          state[clubId] = { data: {} };
        }

        state[clubId].data.matchesList = [
          ...(state[clubId].data.matchesList ?? []),
          ...(action.payload?.data ?? []),
        ];
        set(state, "meta", { isLoading: false, status: "success" });
      })
      .addCase(getLeagueMatchesThunk.rejected, (state) => {
        set(state, "meta", { isLoading: false });
      })

      .addCase(getLeagueSchedulesThunk.pending, (state) => {
        set(state, "meta", { isLoading: true });
      })
      .addCase(getLeagueSchedulesThunk.fulfilled, (state, action) => {
        const clubId = getClubId(state) ?? 0;
        if (!state[clubId]) {
          state[clubId] = { data: {} };
        }
        state[clubId].data.schedulesList = {
          ...action?.payload?.data,
          fixtureList: [
            ...(state[clubId].data.schedulesList?.fixtureList ?? []),
            ...(action?.payload?.data?.fixtureList ?? []),
          ],
        };
        set(state, "meta", { isLoading: false, status: "success" });
      })
      .addCase(getLeagueSchedulesThunk.rejected, (state) => {
        set(state, "meta", { isLoading: false });
      })

      .addCase(getLeagueSocialThunk.pending, (state) => {
        set(state, "meta", { isLoading: true });
      })
      .addCase(getLeagueSocialThunk.fulfilled, (state, action) => {
        const clubId = getClubId(state) ?? 0;
        if (!state[clubId]) {
          state[clubId] = { data: {} };
        }
        state[clubId].data.leagueSocialData = action?.payload;
        set(state, "meta", { isLoading: false, status: "success" });
      })
      .addCase(getLeagueSocialThunk.rejected, (state) => {
        set(state, "meta", { isLoading: false });
      })

      .addCase(getAlbumsThunk.pending, (state) => {
        set(state, "meta", { isLoading: true });
      })
      .addCase(getAlbumsThunk.fulfilled, (state, action) => {
        const clubId = getClubId(state) ?? 0;
        if (!state[clubId]) {
          state[clubId] = { data: {} };
        }
        state[clubId].data.albums = action.payload?.data;
        set(state, "meta", { isLoading: false, status: "success" });
      })
      .addCase(getAlbumsThunk.rejected, (state) => {
        set(state, "meta", { isLoading: false });
      })

      .addCase(getAlbumByIdThunk.pending, (state) => {
        set(state, "meta", { isLoading: true });
      })
      .addCase(getAlbumByIdThunk.fulfilled, (state, action) => {
        const clubId = getClubId(state) ?? 0;
        if (!state[clubId]) {
          state[clubId] = { data: {} };
        }
        state[clubId].data.albumsById = action.payload?.data?.[0]?.photos;
        set(state, "meta", { isLoading: false, status: "success" });
      })
      .addCase(getAlbumByIdThunk.rejected, (state) => {
        set(state, "meta", { isLoading: false });
      })

      .addCase(getPlayerStatsThunk.pending, (state) => {
        set(state, "meta", { isLoading: true });
      })
      .addCase(getPlayerStatsThunk.fulfilled, (state, action) => {
        const clubId = getClubId(state) ?? 0;
        if (!state[clubId]) {
          state[clubId] = { data: {} };
        }
        state[clubId].data.playerStats = action.payload?.data;
        set(state, "meta", { isLoading: false, status: "success" });
      })
      .addCase(getPlayerStatsThunk.rejected, (state) => {
        set(state, "meta", { isLoading: false });
      })

      .addCase(getPlayerRankingsThunk.pending, (state) => {
        set(state, "meta", { isLoading: true });
      })
      .addCase(getPlayerRankingsThunk.fulfilled, (state, action) => {
        const clubId = getClubId(state) ?? 0;
        if (!state[clubId]) {
          state[clubId] = { data: {} };
        }
        state[clubId].data.playerRankings = action.payload?.data;
        set(state, "meta", { isLoading: false, status: "success" });
      })
      .addCase(getPlayerRankingsThunk.rejected, (state) => {
        set(state, "meta", { isLoading: false });
      })

      .addCase(getBattingStatsThunk.pending, (state) => {
        set(state, "meta", { isLoading: true });
      })
      .addCase(getBattingStatsThunk.fulfilled, (state, action) => {
        const clubId = getClubId(state) ?? 0;
        if (!state[clubId]) {
          state[clubId] = { data: {} };
        }
        state[clubId].data.battingStats = action.payload?.data;
        set(state, "meta", { isLoading: false, status: "success" });
      })
      .addCase(getBattingStatsThunk.rejected, (state) => {
        set(state, "meta", { isLoading: false });
      })

      .addCase(getFeildingStatsThunk.pending, (state) => {
        set(state, "meta", { isLoading: true });
      })
      .addCase(getFeildingStatsThunk.fulfilled, (state, action) => {
        const clubId = getClubId(state) ?? 0;
        if (!state[clubId]) {
          state[clubId] = { data: {} };
        }
        state[clubId].data.fieldingStats = action.payload?.data;
        set(state, "meta", { isLoading: false, status: "success" });
      })
      .addCase(getFeildingStatsThunk.rejected, (state) => {
        set(state, "meta", { isLoading: false });
      })

      .addCase(getBowlingStatsThunk.pending, (state) => {
        set(state, "meta", { isLoading: true });
      })
      .addCase(getBowlingStatsThunk.fulfilled, (state, action) => {
        const clubId = getClubId(state) ?? 0;
        if (!state[clubId]) {
          state[clubId] = { data: {} };
        }
        state[clubId].data.bowlingStats = action.payload?.data;
        set(state, "meta", { isLoading: false, status: "success" });
      })
      .addCase(getBowlingStatsThunk.rejected, (state) => {
        set(state, "meta", { isLoading: false });
      })

      .addCase(getDocumentsThunk.pending, (state) => {
        set(state, "meta", { isLoading: true });
      })
      .addCase(getDocumentsThunk.fulfilled, (state, action) => {
        const clubId = getClubId(state) ?? 0;
        if (!state[clubId]) {
          state[clubId] = { data: {} };
        }
        state[clubId].data.documents = action.payload?.data;
        set(state, "meta", { isLoading: false, status: "success" });
      })
      .addCase(getDocumentsThunk.rejected, (state) => {
        set(state, "meta", { isLoading: false });
      });
  },
});

export const {
  setTeamsData,
  setClubsList,
  clearNewsData,
  clearLeaguesData,
  clearMatchesList,
  setSelectedLeague,
  clearSchedulesList,
  updateLeagueDetails,
  setLeagueTeamFilter,
  setIsControlPanelOpen,
  setMatchesResultFilter,
  setBattingStatsFilters,
  setBowlingStatsFilters,
  setFieldingStatsFilters,
  setShowShareActionSheet,
  setTransformedSeriesList,
  updateFollowCount,
} = leaguesSlice.actions;

export default leaguesSlice.reducer;
