import { Card, Image } from "@gluestack-ui/themed";
import React from "react";
import { getProfileImageUrl } from "../../utils/common";
import { HtmlEntitiesText } from "../HtmlEntitiesText";

interface ConnectionCardProps {
  icon: string;
  name: string;
}

export const ConnectionCard = ({ icon, name }: ConnectionCardProps) => {
  return (
    <Card p={10} gap={5} flex={1} alignItems="center">
      <Image
        w={45}
        h={45}
        alt=""
        borderRadius={45}
        source={{ uri: getProfileImageUrl(icon) }}
      />
      <HtmlEntitiesText text={name} variant="mediumText10Grey" />
    </Card>
  );
};
