import {ModalComponentProps} from '../ModalComponent';

export interface InfoModalProps extends Omit<ModalComponentProps, 'children'> {
  description?: string;
}
