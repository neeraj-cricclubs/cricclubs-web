import { ScrollView } from "@gluestack-ui/themed";
import { NavigationProp, useNavigation } from "@react-navigation/native";
import { unwrapResult } from "@reduxjs/toolkit";
import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import {
  getPostByIdThunk,
  pollDetailsHandlerThunk,
} from "../../api/thunks/HomeThunk";
import { getScoreCardSummaryThunk } from "../../api/thunks/scoreCardsThunk";
import { AdBanner } from "../../components/AdComponent/AdBanner";
import LoaderComponent from "../../components/LoaderComponent";
import { PostComments } from "../../components/PostComments";
import { AppStackParamList } from "../../routes/AppStack";
import { getPostsList } from "../../store/selector";
import { setSelectedPostId } from "../../store/slices/homeSlice";
import { dispatch } from "../../store/store";
import { stickyFooterAdUnitId } from "../../utils/constants";
import { PostCard } from "../HomeScreen/PostCard";

export const PostDetailsScreen = ({ route }) => {
  const { postId, pollId, item = {} } = route?.params ?? {};

  const navigation = useNavigation<NavigationProp<AppStackParamList>>();

  const postData = useSelector(getPostsList);

  const [pollsData, setPollsData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [matchSummary, setMatchSummary] = useState();
  const [showActionsheet, setShowActionsheet] = useState(false);

  const fetchData = async (fromPollOption = false) => {
    if (!fromPollOption) {
      setIsLoading(true);
    }

    if (!!pollId) {
      const response = await unwrapResult(
        await dispatch(pollDetailsHandlerThunk({ pollIds: [pollId] }))
      );

      setPollsData({ ...response });
    } else {
      const response = await unwrapResult(
        await dispatch(getPostByIdThunk({ postId, fromPostDetails: true }))
      );

      if (response?.responseState) {
        if (response?.data?.clubId > 0 && response?.data?.matchId > 0) {
          const scorecardSummaryResponse = await unwrapResult(
            await dispatch(
              getScoreCardSummaryThunk({
                clubId: Number(response?.data?.clubId),
                matchId: Number(response?.data?.matchId),
              })
            )
          );

          if (scorecardSummaryResponse?.data) {
            setMatchSummary(scorecardSummaryResponse.data);
          }
        }
      }
    }

    if (!fromPollOption) {
      setIsLoading(false);
    }
  };

  const onSuccess = () => {};

  const handleCommentsClose = () => {
    setShowActionsheet(false);
  };

  useEffect(() => {
    fetchData();
  }, []);

  return isLoading ? (
    <LoaderComponent />
  ) : (
    <>
      <ScrollView flex={1}>
        {!!pollId && pollsData?.[0] ? (
          <PostCard
            postData={{ ...(pollsData?.[0] ?? {}), ...item }}
            onSuccess={onSuccess}
            matchSummary={matchSummary}
            onPressPollOption={() => fetchData(true)}
            onPressComment={() => {
              dispatch(setSelectedPostId(postId));
              setShowActionsheet(true);
            }}
          />
        ) : (
          postData?.[0] && (
            <PostCard
              postData={postData?.[0]}
              onSuccess={onSuccess}
              matchSummary={matchSummary}
              onPressComment={() => {
                dispatch(setSelectedPostId(postId));
                setShowActionsheet(true);
              }}
            />
          )
        )}
        {showActionsheet && (
          <PostComments
            handleClose={handleCommentsClose}
            showActionsheet={showActionsheet}
            navigation={navigation}
          />
        )}
      </ScrollView>
      <AdBanner adUnitId={stickyFooterAdUnitId[0].id} />
    </>
  );
};
