import {TextVariants} from '../../../config/variants';
import {CustomButtonProps} from '../CustomButton';

export interface CancelButtonProps extends Omit<CustomButtonProps, 'title'> {
  title?: string;
  onPress: () => void;
  textVariant?: TextVariants;
}
