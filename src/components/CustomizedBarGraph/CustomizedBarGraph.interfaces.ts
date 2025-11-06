import { ReactNode } from "react";
import { ViewStyle } from "react-native";
import { ChartDataProps } from "../../interfaces/commonInterfaces";
import { ChartAxisDataProps } from "../../screens/AnalyticsScreen/AnalyticsScreen.interfaces";
import { AxisLabelsProps } from "../AxisLabels/AxisLabels.interfaces";

export interface CustomizedBarGraphProps extends AxisLabelsProps {
  renderLegend?: ReactNode;
  bargraphViewStyle?: ViewStyle;
  data: ChartDataProps[];
  horizontal?: boolean;
  offset?: number;
  data1LabelComponent?: ReactNode;
  data2LabelComponent?: ReactNode;
  colorScale1?: string[];
  colorScale2?: string[];
}

export interface CustomizedBarGraph2Props extends AxisLabelsProps {
  renderLegend?: ReactNode;
  bargraphViewStyle?: ViewStyle;
  data: ChartAxisDataProps[][];
  horizontal?: boolean;
  offset?: number;
  data1LabelComponent?: ReactNode;
  data2LabelComponent?: ReactNode;
  colorScale1?: string[];
  colorScale2?: string[];
  angle?: number;
  hideXlabelInterval?: number;
}
