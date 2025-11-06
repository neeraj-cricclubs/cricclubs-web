import {
  Box,
  FlatList,
  HStack,
  Pressable,
  Text,
  VStack,
} from "@gluestack-ui/themed";
import { unwrapResult } from "@reduxjs/toolkit";
import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { UserProfile } from "..";
import { voteForPollThunk } from "../../../../api/thunks/HomeThunk";
import { getSkipLogin } from "../../../../store/selector";
import { setSessionExpired } from "../../../../store/slices/LoginSlice";
import { dispatch } from "../../../../store/store";
import { newDesignColors } from "../../../../styles/colors";
import { PollOption, PostData } from "../PostPollDetailsScreen.interface";

interface PollComponentProps {
  name: string;
  data: PostData;
  logoPath: string;
}

export const PollComponent: React.FC<PollComponentProps> = ({
  data,
  name,
  logoPath,
}) => {
  const skipLogin = useSelector(getSkipLogin);

  // Local state for poll data to update UI immediately
  const [localPollData, setLocalPollData] = useState(data);

  // Sync local state when prop data changes
  useEffect(() => {
    setLocalPollData(data);
  }, [data]);

  const title = localPollData?.pollsData?.title || localPollData?.title || "";
  const totalVotes = localPollData?.pollsData?.pollVotes || 0;

  const onPressPollOptionHandler = async (pollOption: PollOption) => {
    try {
      const result = await dispatch(
        voteForPollThunk({
          optionSelected: pollOption?.id,
          pollId: pollOption?.pollId,
        })
      );
      const unwrappedResult = unwrapResult(result);

      // Update local state immediately with new poll data
      setLocalPollData((prev) => ({
        ...prev,
        pollsData: {
          ...prev.pollsData!,
          status: 1, // Mark as attempted
          pollVotes: (prev.pollsData?.pollVotes || 0) + 1,
        },
        pollsResponse: unwrappedResult.data,
      }));
    } catch (error) {
      console.error("Error voting for poll:", error);
    }
  };

  const renderItem = ({ item, index }: { item: PollOption; index: number }) => {
    const pollPercentage =
      localPollData?.pollsResponse?.[item?.id]?.pollsPercentage;
    const isPollAttempted = localPollData?.pollsData?.status === 1;

    return (
      <Pressable
        py={16}
        h={48}
        w={"100%"}
        key={index}
        borderRadius={6}
        position="relative"
        bg={newDesignColors.white}
        onPress={() => {
          if (skipLogin) {
            dispatch(setSessionExpired(true));
          } else {
            !isPollAttempted && onPressPollOptionHandler(item);
          }
        }}
      >
        <HStack
          px={16}
          zIndex={100}
          alignItems="center"
          justifyContent="space-between"
        >
          <Text variant="boldText12Black">{item?.pollOption}</Text>
          {isPollAttempted && (
            <Text variant="boldText12Black">{`${pollPercentage}%`}</Text>
          )}
        </HStack>
        {isPollAttempted && (
          <Box
            bg={
              newDesignColors.primaryColor50Opacity || "rgba(0, 123, 255, 0.5)"
            }
            w={`${pollPercentage ?? 0}%`}
            h={48}
            borderRadius={6}
            position="absolute"
          />
        )}
      </Pressable>
    );
  };

  const keyExtractor = (item: PollOption) => item.id.toString();

  return (
    <VStack mt={49} bg={newDesignColors.black}>
      {/* Poll Options */}
      <VStack mx={35}>
        <FlatList
          data={localPollData?.pollsData?.pollOptions ?? []}
          renderItem={renderItem}
          keyExtractor={keyExtractor}
          ItemSeparatorComponent={() => <Box h={10} />}
        />
      </VStack>

      {/* Vote Count and Undo */}
      <HStack
        mx={35}
        my={31}
        justifyContent="space-between"
        alignItems="center"
      >
        <Text variant="mediumText11White">
          {totalVotes} Vote{totalVotes !== 1 ? "s" : ""}
        </Text>
        {/* {localPollData?.pollsData?.status === 1 && (
          <Pressable

          //   onPress={handleUndoVote}         //   TODO
          >
            <Text variant="mediumText11White">Undo Poll</Text>
          </Pressable>
        )} */}
      </HStack>

      <VStack mx={11} gap={17}>
        <UserProfile logoPath={logoPath} name={name} />

        <Text variant="mediumText11White">{title}</Text>
      </VStack>
    </VStack>
  );
};
