import {createStyle} from '@gluestack-style/react';
import {variants} from '../variants';

export const LinkText = createStyle({
  textDecorationLine: 'underline',
  color: '$info700',
  _dark: {
    color: '$info300',
  },
  variants: {
    variant: {
      ...variants.text,
    },
  },
  defaultProps: variants.text.defaultText,
});
