import {createStyle} from '@gluestack-style/react';
import {variants} from '../variants';

export const ButtonText = createStyle({
  color: '$textLight0',
  _web: {
    userSelect: 'none',
  },
  variants: {
    variant: {
      ...variants.text,
    },
  },
  // fontFamily: '$primary_semi_bold',
});
