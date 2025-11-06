import {createStyle} from '@gluestack-style/react';
import {variants} from '../variants';

export const FormControlLabelText = createStyle({
  fontWeight: '$medium',
  color: '$textLight900',
  _dark: {
    color: '$textDark50',
  },
  variants: {
    variant: {
      ...variants.text,
    },
  },
  defaultProps: variants.text.defaultText,
});
