import { View } from "@gluestack-ui/themed";
import React from "react";
import {
  VictoryAxis,
  VictoryBar,
  VictoryChart,
  VictoryGroup,
  VictoryLabel,
  VictoryTheme,
} from "victory-native";
import { chartColorsObj, width } from "../../utils/common";
import { AxisLabels } from "../AxisLabels";
import {
  CustomizedBarGraph2Props,
  CustomizedBarGraphProps,
} from "./CustomizedBarGraph.interfaces";

export const CustomizedBarGraph = ({
  xAxisLabel,
  yAxisLabel,
  xAxisLabelStyle,
  yAxisLabelStyle,
  renderLegend,
  bargraphViewStyle,
  data,
  horizontal = false,
  offset = 7,
  data1LabelComponent,
  data2LabelComponent,
  colorScale1,
  colorScale2,
  ...props
}: CustomizedBarGraphProps) => {
  return (
    <View
      alignItems="center"
      pl={18}
      py={15}
      style={bargraphViewStyle}
      flex={1}
    >
      <AxisLabels
        {...{ xAxisLabel, yAxisLabel, xAxisLabelStyle, yAxisLabelStyle }}
      />
      {renderLegend}
      <VictoryChart
        theme={VictoryTheme.material}
        horizontal={horizontal}
        domainPadding={{ x: 20 }}
      >
        <VictoryBar
          data={data ?? []}
          style={{
            data: {
              fill: (data) => {
                return data?.datum?.fill ?? chartColorsObj?.[0];
              },
            },
          }}
          animate={true}
          alignment="middle"
          cornerRadius={2}
          colorScale={colorScale2}
        />
      </VictoryChart>
    </View>
  );
};

const safeNumber = (value: any, fallback = 0) =>
  typeof value === "number" && !isNaN(value) ? value : fallback;

export const CustomizedBarGraph2 = ({
  xAxisLabel,
  yAxisLabel,
  xAxisLabelStyle,
  yAxisLabelStyle,
  renderLegend,
  bargraphViewStyle,
  data = [[], []],
  horizontal = false,
  offset = 7,
  data1LabelComponent,
  data2LabelComponent,
  colorScale1,
  colorScale2,
  angle = 0,
  hideXlabelInterval,
}: CustomizedBarGraph2Props) => {
  const team1Data = Array.isArray(data?.[0]) ? data[0] : [];
  const team2Data = Array.isArray(data?.[1]) ? data[1] : [];

  const domainFlag = team1Data.every((d) => d?.y === 0);

  return (
    <View
      alignItems="center"
      pl={18}
      pt={0}
      pb={angle ? 50 : 10}
      style={bargraphViewStyle}
    >
      <AxisLabels
        {...{ xAxisLabel, yAxisLabel, xAxisLabelStyle, yAxisLabelStyle }}
      />
      {renderLegend}
      <View>
        <VictoryChart
          theme={VictoryTheme.material}
          horizontal={horizontal}
          width={width - 10}
          domain={{ y: domainFlag ? [0, 1] : undefined }}
        >
          <VictoryAxis
            tickLabelComponent={<VictoryLabel />}
            axisLabelComponent={<VictoryLabel />}
            style={{
              axisLabel: { fontSize: 10 },
              tickLabels: {
                fontWeight: 500,
                fontSize: angle ? 7 : 10,
                padding: angle ? 5 : 15,
                angle: safeNumber(angle),
                verticalAnchor: "middle",
                textAnchor: angle ? "start" : "middle",
              },
            }}
            tickFormat={(tick, index) => {
              return hideXlabelInterval
                ? index % hideXlabelInterval === 0
                  ? tick
                  : ""
                : tick;
            }}
          />
          <VictoryAxis
            dependentAxis
            axisLabelComponent={<VictoryLabel />}
            style={{
              axisLabel: { fontWeight: 500, fontSize: 10 },
              tickLabels: { fontWeight: 500, fontSize: 10 },
            }}
          />
          <VictoryGroup offset={safeNumber(offset, 7)}>
            <VictoryBar
              barWidth={team1Data?.length < 5 ? 20 : undefined}
              data={team1Data.map((d) => ({
                ...d,
                y: safeNumber(d?.y),
              }))}
              style={{
                data: {
                  fill: (datum) => datum?.datum?.fill ?? chartColorsObj[0],
                },
              }}
              labelComponent={<VictoryLabel style={{ fontSize: 10 }} />}
              labels={({ datum }) => datum?.extra || ""}
              barRatio={1}
              // animate
              alignment="middle"
              cornerRadius={2}
              colorScale={colorScale1}
            />

            <VictoryBar
              data={team2Data.map((d) => ({
                ...d,
                y: safeNumber(d?.y),
              }))}
              style={{
                data: {
                  fill: (datum) => datum?.datum?.fill ?? chartColorsObj[1],
                },
              }}
              labelComponent={
                <VictoryLabel style={{ fontSize: 10 }} dx={0} dy={-20} />
              }
              labels={({ datum }) => datum?.extra || ""}
              // animate
              alignment="middle"
              cornerRadius={2}
              colorScale={colorScale2}
            />
          </VictoryGroup>
        </VictoryChart>
      </View>
    </View>
  );
};
