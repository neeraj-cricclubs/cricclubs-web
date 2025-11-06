import {createStyle} from '@gluestack-style/react';
import {variants} from '../variants';

export const ActionsheetItemText = createStyle({
  mx: '$2',
  props: {
    size: 'md',
  },
  color: '$textLight800',
  _dark: {
    color: '$textDark100',
  },
  variants: {
    variant: {
      ...variants.text,
    },
  },
  defaultProps: variants.text.defaultText,
});
