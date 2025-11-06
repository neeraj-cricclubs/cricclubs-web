import {createStyle} from '@gluestack-style/react';
import {variants} from '../variants';

export const AccordionContentText = createStyle({
  variants: {
    variant: {
      ...variants.text,
    },
  },
  defaultProps: variants.text.defaultText,
});
