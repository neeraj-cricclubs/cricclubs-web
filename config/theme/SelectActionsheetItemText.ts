import {createStyle} from '@gluestack-style/react';
import {variants} from '../variants';

export const SelectActionsheetItemText = createStyle({
  mx: '$2',
  fontSize: '$md',
  fontFamily: '$body',
  fontWeight: '$normal',
  lineHeight: '$md',
  color: '$textLight700',
  _dark: {
    color: '$textDark200',
  },
  variants: {
    variant: {
      ...variants.text,
    },
  },
  defaultProps: variants.text.defaultText,
});
