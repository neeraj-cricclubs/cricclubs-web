import {ReactNode} from 'react';

export interface RenderTabsProps {
  getHeight?: ({
    height,
    headerHeight,
  }: {
    height: number;
    headerHeight: number;
  }) => void;
  children: ReactNode;
  ref?: any;
}
