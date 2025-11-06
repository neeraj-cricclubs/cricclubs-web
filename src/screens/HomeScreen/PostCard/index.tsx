import { HStack, Pressable, Text } from "@gluestack-ui/themed";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { t } from "i18next";
import { isEmpty } from "lodash";
import React, { useState } from "react";
import { useSelector } from "react-redux";
import { ScorecardSummaryComponent } from "../../../components/ScorecardSummaryComponent";
import { AppStackParamList } from "../../../routes/AppStack";
import { getUserLoginDetails } from "../../../store/selector";
import { newDesignColors } from "../../../styles/colors";
import { PollContent } from "./PollContent";
import { PostActionBar } from "./PostActionBar";
import { PostCardProps } from "./PostCard.interface";
import { PostContent } from "./PostContent";
import { PostHeader } from "./PostHeader";
import { PostImages } from "./PostImages";

export const PostCard = ({
  postData,
  onSuccess,
  matchSummary,
  onPressComment,
  onPressPollOption,
}: PostCardProps) => {
  const loggedInUserDetails = useSelector(getUserLoginDetails);

  const navigation =
    useNavigation<
      NativeStackNavigationProp<AppStackParamList, "PostPollDetailsScreen">
    >();

  const [showVoting, setShowVoting] = useState(false);

  const toggleVoting = () => {
    setShowVoting((prev) => !prev);
  };

  return (
    <Pressable
      mb={10}
      onPress={() => {
        if (
          (postData?.pollsData?.imageUrlsStr ?? postData?.imageUrl) ||
          postData?.pollId !== 0
        ) {
          navigation.navigate("PostPollDetailsScreen", {
            selectedIndex: 0,
            postData,
            onPressComment,
            onSuccess,
          });
        }
      }}
    >
      {/* Header */}
      <PostHeader postData={postData} onSuccess={onSuccess} />

      <PostImages
        postData={postData}
        onPressComment={onPressComment}
        onSuccess={onSuccess}
      />

      {postData?.clubId > 0 &&
        postData?.matchId > 0 &&
        !isEmpty(matchSummary?.[postData?.postId]) && (
          <ScorecardSummaryComponent
            scoreCardSummary={matchSummary?.[postData?.postId]}
          />
        )}

      {postData?.pollId !== 0 && (
        <PollContent
          postData={postData}
          showVoting={showVoting}
          onPressPollOption={onPressPollOption}
        />
      )}

      {postData?.pollId !== 0 && (
        <HStack
          py={10}
          px={13}
          bg={newDesignColors.white}
          alignItems="center"
          justifyContent="space-between"
        >
          <Text variant="textSemiBoldMedium">{`${postData?.pollsData?.pollVotes} Votes`}</Text>
          {loggedInUserDetails?.userId === postData?.postUserId &&
            postData?.pollsData?.pollVotes > 0 &&
            postData?.pollsData?.status == 0 && (
              <Pressable onPress={toggleVoting}>
                <Text variant="mediumText12Primary">
                  {showVoting ? t("HIDE_VOTING") : t("SHOW_VOTING")}
                </Text>
              </Pressable>
            )}
        </HStack>
      )}

      {/* Content */}
      {postData?.pollId === 0 && <PostContent postData={postData} />}

      {/* Action Bar  */}
      {postData?.pollId === 0 && (
        <PostActionBar postData={postData} onPressComment={onPressComment} />
      )}
    </Pressable>
  );
};
