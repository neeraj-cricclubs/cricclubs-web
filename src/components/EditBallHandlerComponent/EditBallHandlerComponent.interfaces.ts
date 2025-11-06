import {ReactNode} from 'react';
import {BallObject, IdValue} from '../../interfaces/ScoringInterface';

export interface HorizontalSectionProps {
  section1: ReactNode;
  section2?: ReactNode;
  showDivider?: boolean;
}

export interface EditBallHandlerComponentProps {
  showOutMethod?: boolean;
  getBallData?: (data: BallObject) => void;
  selectedInnings?: IdValue;
  selectedOver?: IdValue;
  defaultBallData?: BallObject;
}
