import { ModalComponentProps } from "../ModalComponent";

export interface ConfirmationModalProps
  extends Omit<ModalComponentProps, "children"> {
  description: string;
}
