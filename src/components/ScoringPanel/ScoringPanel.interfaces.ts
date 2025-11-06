import {ReactNode} from 'react';

interface BallObjectProps {
  ballType: string;
  runs: number;
  isFour: boolean;
  isSix: boolean;
}

export interface BallTypesProps {
  label: string;
  subLabel?: string;
  ballObject?: BallObjectProps;
  onPress?: () => void;
  render?: ReactNode;
}

export interface BottomTabsProps {
  label: string;
  image: string;
  onPress: () => void;
}
