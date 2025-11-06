import {createStyle} from '@gluestack-style/react';
import {variants} from '../variants';

export const AccordionTitleText = createStyle({
  flex: 1,
  textAlign: 'left',
  variants: {
    variant: {
      ...variants.text,
    },
  },
  defaultProps: variants.text.defaultText,
});
