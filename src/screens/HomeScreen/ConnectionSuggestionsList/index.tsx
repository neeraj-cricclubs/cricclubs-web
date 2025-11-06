import { FlatList, VStack } from "@gluestack-ui/themed";
import { t } from "i18next";
import React from "react";
import { useSelector } from "react-redux";
import { ConditionalRender } from "../../../components/ConditionalRender";
import { FriendSuggestionCard } from "../../../components/FriendSuggestionCard";
import { LiveScoringSectionHeaderComponent } from "../../../components/LiveScoringSectionHeaderComponent";
import { ConnectionSuggestionsProps } from "../../../interfaces/SearchScreenInterface";
import { getHomeScreenConnectionSuggestions } from "../../../store/selector";
import { ConnectionSuggestionsListProps } from "./ConnectionSuggestions.interface";

export const ConnectionSuggestionsList = ({
  onPressFollow,
}: ConnectionSuggestionsListProps) => {
  const connectionSuggestions = useSelector(getHomeScreenConnectionSuggestions);

  return (
    <ConditionalRender
      condition={connectionSuggestions && connectionSuggestions?.length > 0}
      ifTrue={
        <VStack>
          <LiveScoringSectionHeaderComponent
            title={t("FRIEND_SUGGESTIONS")}
            hideViewMore
            isMoreClicked={false}
            showrightArrow={true}
            onPress={() => {}}
          />

          <FlatList
            mx={8}
            gap={10}
            data={connectionSuggestions}
            horizontal
            renderItem={({
              item,
              index,
            }: {
              item: ConnectionSuggestionsProps;
              index: number;
            }) => (
              <FriendSuggestionCard
                key={index}
                userId={item?.userId}
                lastName={item?.lastName}
                firstName={item?.firstName}
                followersCount={item?.followersCount}
                profilePicPath={item?.profilePicPath}
                onPressFollow={onPressFollow}
              />
            )}
          />
        </VStack>
      }
      ifFalse={<></>}
    />
  );
};
