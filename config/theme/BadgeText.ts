import {createStyle} from '@gluestack-style/react';
import {variants} from '../variants';

export const BadgeText = createStyle({
  textTransform: 'uppercase',
  variants: {
    variant: {
      ...variants.text,
    },
  },
  defaultProps: variants.text.defaultText,
});
