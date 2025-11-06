import { CustomButtonProps } from "../CustomButton";

export interface SubmitButtonProps extends Omit<CustomButtonProps, "title"> {
  title?: string;
  onPress: () => void;
  type?: "normal" | "link";
}
