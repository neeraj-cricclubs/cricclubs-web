import {createStyle} from '@gluestack-style/react';
import {variants} from '../variants';

export const FormControlErrorText = createStyle({
  color: '$error700',
  _dark: {
    color: '$error400',
  },
  variants: {
    variant: {
      ...variants.text,
    },
  },
  defaultProps: variants.text.defaultText,
});
