import { Text } from "@gluestack-ui/themed";
import { decode } from "html-entities";
import React from "react";
import { TextProps } from "react-native";
import { TextVariants } from "../../../config/variants";

interface HtmlEntitiesTextProps extends TextProps {
  text: string;
  variant?: TextVariants;
}

export const HtmlEntitiesText = ({
  text,
  variant = "mediumText12Black",
  ...rest
}: HtmlEntitiesTextProps) => {
  return (
    <Text variant={variant} {...rest}>
      {text ? decode(String(text) ?? "") : ""}
    </Text>
  );
};
