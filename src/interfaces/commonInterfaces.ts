import { ViewStyle } from "react-native";

export interface ModalRefProps {
  openModal: () => void;
  closeModal: () => void;
}

export interface ButtonProps {
  title?: string;
  onPress: () => void;
  pressableStyle?: ViewStyle;
}

export type ExtraBallsTypes = "Wide" | "No-ball";

export enum CountExtraBallsType {
  Wide = "Wide",
  NoBall = "No-ball",
  Both = "Both",
  No = "No",
}

export type PlayerType = "batter" | "bowler";

export interface ChartDataProps {
  x: number;
  y: number;
}

export type Mode = "scoring" | "streaming";
