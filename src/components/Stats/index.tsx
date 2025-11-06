import { HStack, Text } from "@gluestack-ui/themed";
import { default as React } from "react";
import { StatsProps } from "./Stats.interfaces";

export const Stats = ({ title, value, inBracketValue }: StatsProps) => {
  return (
    <HStack gap={3}>
      <Text variant="mediumText11DotColor">{title}</Text>
      <HStack>
        <Text variant="mediumText11">{value}</Text>
        <Text variant="mediumText11" fontWeight={300}>
          {inBracketValue ? `(${inBracketValue})` : ""}
        </Text>
      </HStack>
    </HStack>
  );
};
