import {BallDetails, BallObject} from '../../../interfaces/ScoringInterface';
import {BottomSheetProps} from '../../BottomSheet/BottomSheet.interfaces';
import {BallTypesProps} from '../ScoringPanel.interfaces';

export interface RenderItemProps {
  item: BallTypesProps;
  index: number;
  columns?: number;
  disableBorderBottom?: boolean;
}

export interface Value {
  id: string | number;
  value: string | number;
  disabled?: boolean;
  ballType: string;
  runs: number;
  isFour: boolean;
  isSix: boolean;
}

export interface NoBall {
  'Off the Bat': Value[];
  Bye: Value[];
  'Leg Bye': Value[];
}

export interface Extra {
  title: string;
  value: Value[];
  type?: keyof NoBall;
}

export interface ExtrasBottomSheetProps extends BottomSheetProps {
  callback?: (data: BallDetails) => void;
}

export interface MatchData {
  currentOver: number;
  ignoreExtrasLastOvers: number;
  totalOvers: number;
}

export interface OpenBoundaryPopupProps {
  show: boolean;
  data?: BallObject;
}
