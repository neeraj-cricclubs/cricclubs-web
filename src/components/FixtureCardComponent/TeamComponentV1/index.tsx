import { HStack, Image, Text } from "@gluestack-ui/themed";
import React from "react";
import { getProfileImageUrl } from "../../../utils/common";
import { HtmlEntitiesText } from "../../HtmlEntitiesText";
import { Avatar } from "../../Avatar";

interface TeamComponentV1Props {
  logo: string;

  teamName: string;
  inningsNumber?: number;
  showTeam2Details?: boolean;
  inning1Details?: { score: string; overs: string };
  inning2Details?: { score: string; overs: string };
}

export const TeamComponentV1 = ({
  logo,
  teamName,
  inningsNumber,
  inning1Details,
  inning2Details,
  showTeam2Details,
}: TeamComponentV1Props) => {
  return (
    <HStack flex={1} alignItems="center" justifyContent="space-between">
      <HStack alignItems="center" flex={1} mr={5}>
        <Avatar logoFilePath={logo} size={30} title={teamName} fontSize={13} />
        <HtmlEntitiesText
          style={{ marginLeft: 10, flex: 1 }}
          text={teamName}
          variant="mediumText12Black"
          numberOfLines={1}
        />
      </HStack>

      <HStack gap={6} alignItems="center" justifyContent="flex-end">
        <HStack gap={6} alignItems="center">
          <Text variant="cardText">{inning1Details?.score}</Text>
          <Text variant="mediumText10Grey">{inning1Details?.overs}</Text>
        </HStack>

        {showTeam2Details && (
          <>
            <Text> {`&`} </Text>
            <HStack gap={6} alignItems="center">
              <Text variant="cardText">{inning2Details?.score}</Text>
              <Text variant="mediumText10Grey">{inning2Details?.overs}</Text>
            </HStack>
          </>
        )}
      </HStack>
    </HStack>
  );
};
