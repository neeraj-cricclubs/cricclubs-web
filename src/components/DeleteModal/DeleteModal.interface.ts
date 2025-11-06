import {ModalComponentProps} from '../ModalComponent';

export interface DeleteModalProps
  extends Omit<ModalComponentProps, 'children'> {
  description: string;
}
