import {BallDetails} from '../../../../interfaces/ScoringInterface';
import {VoidFunction} from '../../../ModalWithRadioButton';
import {Value} from '../BallTypesPanel.interfaces';

export interface ExtrasBallTypesComponentProps {
  data: Value[];
  callback?: (data: BallDetails) => void;
  onClose?: VoidFunction;
}
