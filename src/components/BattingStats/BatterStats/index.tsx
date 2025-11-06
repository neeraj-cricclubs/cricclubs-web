import { HStack, Pressable, Text } from "@gluestack-ui/themed";
import React from "react";
import MoreEdit from "../../../../assets/svgs/mode_edit.svg";
import SwapIcon from "../../../../assets/svgs/swap_icon.svg";
import { CricketController } from "../../../controllers/CricketController";
import { colors } from "../../../styles/colors";
import {
  ACTION_LOGS,
  addActionsBeforeBallSave,
} from "../../../utils/actionsBeforeBallUtils";
import { scale } from "../../../utils/scale";
import { HtmlEntitiesText } from "../../HtmlEntitiesText";
import { batterHeaderDataWidth } from "./BatterStats.constants";
import { BatterStatsProps } from "./BatterStats.interfaces";
import { triggerForceUpdateForCreateBall } from "../../../utils/perf-improvement/forceUpdate/triggerForceUpdate";
import { useGlSelector } from "../../../utils/perf-improvement/gl-redux/gl-redux";
import { getLiveMatchDetails } from "../../../store/selector";

export const BatterStats = ({
  onClickEdit,
  batterDetails,
  style,
  showSwapIcon,
}: BatterStatsProps) => {
  const cricketController = new CricketController();
  const stats = [
    batterDetails?.runs,
    batterDetails?.balls,
    batterDetails?.["4s"],
    batterDetails?.["6s"],
    batterDetails?.sr ? batterDetails?.sr?.toFixed(2) : 0.0,
  ];

  const matchData = useGlSelector(getLiveMatchDetails);

  return (
    <HStack
      gap={6}
      alignItems="center"
      bg={colors.white}
      style={style}
      py={scale(7)}
      px={13}
    >
      {showSwapIcon && (
        <Pressable
          position="absolute"
          left={"43%"}
          bottom={-10}
          h={25}
          w={25}
          zIndex={9999}
          justifyContent="center"
          alignItems="center"
          onPress={() => {
            addActionsBeforeBallSave(ACTION_LOGS.SWAP_PLAYERS);
            cricketController.swapPlayers();
            triggerForceUpdateForCreateBall();
          }}
        >
          <SwapIcon />
        </Pressable>
      )}
      <HStack flex={1} alignItems="center" gap={6}>
        {/* <Text flexWrap="wrap" flex={0.7} variant="cardText1" numberOfLines={1}>
          {batterDetails?.name.trim() ?? ""}
        </Text> */}
        <HtmlEntitiesText
          numberOfLines={1}
          variant="cardText1"
          text={`(${matchData?.playersLatestJerseyNumbers?.[batterDetails?.id]}) ${batterDetails?.name.trim() ?? ""}`}
          style={{ flex: 0.7, flexWrap: "wrap" }}
        />
        <Pressable onPress={onClickEdit}>
          <MoreEdit />
        </Pressable>
      </HStack>

      <HStack flex={1} alignItems="center" flexShrink={1}>
        {stats?.map((item, index) => (
          <Text
            flex={batterHeaderDataWidth[index]}
            variant="mediumText10Black"
            key={`batter-stats-${index + 1}`}
          >
            {item}
          </Text>
        ))}
      </HStack>
    </HStack>
  );
};
