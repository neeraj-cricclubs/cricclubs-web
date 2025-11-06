import { HStack, View } from "@gluestack-ui/themed";
import React from "react";
import { EmptyDataComponent } from "../../../components/EmptyDataComponent";
import { Stats } from "../../../components/Stats";
import { getFilterHeaders } from "./EmptyChartDataComponent.helpers";
import { useTranslation } from "react-i18next";

export const EmptyChartDataComponent = ({ filter }: { filter?: string }) => {
  const { t } = useTranslation();

  const data = filter?.split("&")?.map((item) => {
    const [key, value] = item.split("=");
    return { key, value };
  });

  return (
    <View p={20}>
      <HStack justifyContent="center" pb={10} gap={10}>
        {getFilterHeaders(data ?? [])?.map((item) => (
          <Stats title={`${item?.key}:`} value={item?.value} />
        ))}
      </HStack>
      <EmptyDataComponent title={t("CHART_NO_DATA")} />
    </View>
  );
};
