import { HStack, VStack } from "@gluestack-ui/themed";
import { useNavigation } from "@react-navigation/native";
import { t } from "i18next";
import React from "react";
import { useSelector } from "react-redux";
import { ConnectionCard } from "../../../../../../../../../../components/ConnectionCard";
import { LiveScoringSectionHeaderComponent } from "../../../../../../../../../../components/LiveScoringSectionHeaderComponent";
import { Connection } from "../../../../../../../../../../interfaces/UserProfileInterface";
import { getPlayerConnections } from "../../../../../../../../../../store/selector";

export const MyConnections = () => {
  const connectionsList = useSelector(getPlayerConnections);

  const navigation = useNavigation();

  return (
    <VStack mb={10}>
      <LiveScoringSectionHeaderComponent
        title={t("MY_CONNECTIONS")}
        isMoreClicked={false}
        showrightArrow={true}
        onPress={() => {
          navigation.navigate("ConnectionsScreen");
        }}
      />

      <HStack mx={13} gap={10} flex={1}>
        {connectionsList
          ?.slice(0, 3)
          ?.map((item: Connection, index: number) => (
            <ConnectionCard
              key={index}
              icon={item?.profileImagePath}
              name={`${item?.firstName} ${item?.lastName}`}
            />
          ))}
      </HStack>
    </VStack>
  );
};
