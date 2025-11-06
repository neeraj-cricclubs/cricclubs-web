import { View } from "@gluestack-ui/themed";
import React from "react";
import {
  VictoryChart,
  VictoryLine,
  VictoryScatter,
  VictoryTheme,
} from "victory-native";
import { chartColorsObj, width } from "../../utils/common";
import { AxisLabels } from "../AxisLabels";
import {
  CustomizedLineChart2Props,
  CustomizedLineChartProps,
} from "./CustomizedLineChart.interfaces";

export const CustomizedLineChart = ({
  yAxisLabel,
  xAxisLabel,
  xAxisLabelStyle,
  yAxisLabelStyle,
  renderLegend,
  data,
}: CustomizedLineChartProps) => {
  return (
    <View alignItems="center" pl={18} py={15}>
      <AxisLabels
        {...{ xAxisLabel, yAxisLabel, xAxisLabelStyle, yAxisLabelStyle }}
      />
      {renderLegend}
      <View width={"100%"}>
        <VictoryChart theme={VictoryTheme.material}>
          <VictoryLine
            data={data}
            interpolation={"natural"}
            style={{
              data: {
                stroke: chartColorsObj[0],
              },
            }}
          />

          <VictoryScatter data={data} size={3} />
        </VictoryChart>
      </View>
    </View>
  );
};

export const CustomizedLineChart2 = ({
  yAxisLabel,
  xAxisLabel,
  xAxisLabelStyle,
  yAxisLabelStyle,
  renderLegend,
  data,
  ...props
}: CustomizedLineChart2Props) => {
  const maxValue1 = data?.[0]?.length
    ? Math.max(...data[0].map((point) => point.y))
    : 0;
  const maxValue2 = data?.[1]?.length
    ? Math.max(...data[1].map((point) => point.y))
    : 0;

  return (
    <View alignItems="center" pl={30} py={15}>
      <AxisLabels
        {...{ xAxisLabel, yAxisLabel, xAxisLabelStyle, yAxisLabelStyle }}
      />
      {renderLegend}
      <VictoryChart
        theme={VictoryTheme.material}
        width={width - 10}
        maxDomain={{ y: (maxValue1 || maxValue2) + 5 }}
        minDomain={{ x: 0 }}
      >
        <VictoryLine
          data={data?.[0]}
          interpolation={"natural"}
          style={{
            data: {
              stroke: chartColorsObj[0],
            },
          }}
          minDomain={{ x: 1 }}
        />

        <VictoryScatter data={data[0]} size={3} />

        <VictoryLine
          data={data[1]}
          interpolation={"natural"}
          style={{
            data: {
              stroke: chartColorsObj[1],
            },
          }}
        />
        <VictoryScatter data={data[1]} size={3} />
      </VictoryChart>
    </View>
  );
};
