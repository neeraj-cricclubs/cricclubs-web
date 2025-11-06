import { HStack, Pressable, Text } from "@gluestack-ui/themed";
import React from "react";
import { useSelector } from "react-redux";
import MoreEdit from "../../../../assets/svgs/mode_edit.svg";
import { getLiveMatchDetails } from "../../../store/selector";
import { colors } from "../../../styles/colors";
import { calculateBallsInOver } from "../../../utils/cricketUtils";
import { scale } from "../../../utils/scale";
import { HtmlEntitiesText } from "../../HtmlEntitiesText";
import { bowlingHeaderDataWidth } from "../BowlingStats.constants";
import { BowlerStatsProps } from "./BowlerStats.interfaces";
import { useGlSelector } from "../../../utils/perf-improvement/gl-redux/gl-redux";

export const BowlerStats = ({
  onClickEdit,
  bowlerDetails,
  style,
}: BowlerStatsProps) => {
  const matchData = useGlSelector(getLiveMatchDetails);

  const stats = [
    matchData?.seriesType == "100b"
      ? bowlerDetails?.balls
      : calculateBallsInOver(bowlerDetails?.balls ?? 0),
    bowlerDetails?.maiden,
    bowlerDetails?.runs,
    bowlerDetails?.wickets,
    bowlerDetails?.economy,
  ];

  return (
    <HStack
      px={13}
      py={scale(5)}
      gap={6}
      alignItems="center"
      bg={colors.white}
      style={style}
    >
      <HStack flex={1} alignItems="center" gap={6}>
        {/* <Text variant="cardText1" flex={0.7} numberOfLines={1}>
          {bowlerDetails?.name.trim()}
        </Text> */}
        <HtmlEntitiesText
          numberOfLines={1}
          variant="cardText1"
          text={`(${matchData?.playersLatestJerseyNumbers?.[bowlerDetails?.id]}) ${bowlerDetails?.name.trim() ?? ""}`}
          style={{ flex: 0.7, flexWrap: "wrap" }}
        />
        <Pressable onPress={onClickEdit}>
          <MoreEdit />
        </Pressable>
      </HStack>
      <HStack flex={1} alignItems="center">
        {stats?.map((item, index) => (
          <Text
            flex={bowlingHeaderDataWidth[index]}
            variant="mediumText10Black"
            key={`bowler-stats-${index + 1}`}
          >
            {item}
          </Text>
        ))}
      </HStack>
    </HStack>
  );
};
