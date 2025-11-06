import {
  FlatList,
  HStack,
  Pressable,
  Text,
  View,
  VStack,
} from "@gluestack-ui/themed";
import React, { useCallback, useState } from "react";
import { useSelector } from "react-redux";
import { voteForPollThunk } from "../../../../api/thunks/HomeThunk";
import { getSkipLogin } from "../../../../store/selector";
import { setSessionExpired } from "../../../../store/slices/LoginSlice";
import { dispatch } from "../../../../store/store";
import { newDesignColors } from "../../../../styles/colors";
import { PollOption } from "../../HomeScreen.interface";
import { PollContentProps } from "./PollContent.interface";

export const PollContent = ({
  postData,
  showVoting,
  onPressPollOption,
}: PollContentProps) => {
  const isPollAttempted = postData?.pollsData?.status === 1 || showVoting;
  const skipLogin = useSelector(getSkipLogin);
  const [isDescExpanded, setIsDescExpanded] = useState(false);

  const onPressPollOptionHandler = async (data: PollOption) => {
    await dispatch(
      voteForPollThunk({ optionSelected: data?.id, pollId: data?.pollId })
    );
    onPressPollOption?.();
  };

  const renderPollOptions = useCallback(
    ({ item, index }: { item: any; index: number }) => {
      const pollOption = item as PollOption;
      const pollPercentage =
        postData?.pollsResponse?.[pollOption?.id]?.pollsPercentage;

      return (
        <Pressable
          borderWidth={1}
          borderRadius={8}
          my={7}
          h={35}
          borderColor={newDesignColors.borderColor}
          onPress={() => {
            if (skipLogin) {
              dispatch(setSessionExpired(true));
            } else {
              !isPollAttempted && onPressPollOptionHandler(pollOption);
            }
          }}
          position="relative"
          justifyContent="center"
          w={"100%"}
        >
          <HStack
            zIndex={100}
            px={10}
            alignItems="center"
            justifyContent="space-between"
          >
            <Text variant="boldText12Black">{pollOption?.pollOption}</Text>
            {isPollAttempted && (
              <Text variant="boldText12Black">{`${pollPercentage}%`}</Text>
            )}
          </HStack>
          {isPollAttempted && (
            <View
              bg={newDesignColors.primaryColor50Opacity}
              w={`${pollPercentage ?? 0}%`}
              h={33}
              borderRadius={8}
              position="absolute"
            ></View>
          )}
        </Pressable>
      );
    },
    [postData, showVoting]
  );

  return (
    <VStack px={13} pt={10} bg={newDesignColors.white}>
      <Text variant="cardText" pb={10}>
        {postData?.pollsData?.title}
      </Text>
      {postData?.pollsData?.pollDesc && (
        <VStack pb={10}>
          <Text
            variant="regularText12DotColor"
            numberOfLines={isDescExpanded ? undefined : 4}
          >
            {postData?.pollsData?.pollDesc}
          </Text>
          {postData?.pollsData?.pollDesc.length > 150 && (
            <Pressable
              onPress={() => setIsDescExpanded(!isDescExpanded)}
              mt={5}
            >
              <Text variant="semiBoldText11Primary">
                {isDescExpanded ? "Read less" : "Read more"}
              </Text>
            </Pressable>
          )}
        </VStack>
      )}
      <FlatList
        data={postData?.pollsData?.pollOptions ?? []}
        renderItem={renderPollOptions}
      />
    </VStack>
  );
};
