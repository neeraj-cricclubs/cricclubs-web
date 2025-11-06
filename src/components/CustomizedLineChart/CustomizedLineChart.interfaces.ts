import {ReactNode} from 'react';
import {VictoryNativeLineProps} from 'victory-native';
import {ChartDataProps} from '../../interfaces/commonInterfaces';
import {AxisLabelsProps} from '../AxisLabels/AxisLabels.interfaces';

export interface CustomizedLineChart2Props
  extends VictoryNativeLineProps,
    AxisLabelsProps {
  renderLegend?: ReactNode;
  data: ChartDataProps[][];
}

export interface CustomizedLineChartProps
  extends VictoryNativeLineProps,
    AxisLabelsProps {
  renderLegend?: ReactNode;
  data: ChartDataProps[];
}
