import {createStyle} from '@gluestack-style/react';
import {variants} from '../variants';

export const Input = createStyle({
  borderWidth: 1,
  borderColor: '$backgroundLight300',
  borderRadius: '$sm',
  flexDirection: 'row',
  overflow: 'hidden',
  alignContent: 'center',
  // fontFamily: '$primary_regular',

  ':hover': {
    borderColor: '$borderLight400',
  },

  ':focus': {
    borderColor: '$primary700',
    ':hover': {
      borderColor: '$primary700',
    },
  },

  ':disabled': {
    opacity: 0.4,
    ':hover': {
      borderColor: '$backgroundLight300',
    },
  },

  _input: {
    py: 'auto',
    px: '$3',
    overflow: 'hidden',
  },

  _icon: {
    color: '$textLight400',
  },

  _dark: {
    borderColor: '$borderDark700',
    ':hover': {
      borderColor: '$borderDark400',
    },
    ':focus': {
      borderColor: '$primary400',
      ':hover': {
        borderColor: '$primary400',
      },
    },
    ':disabled': {
      ':hover': {
        borderColor: '$borderDark700',
      },
    },
  },

  variants: {
    size: {
      xl: {
        h: '$12',
        _input: {
          props: {
            size: 'xl',
          },
        },
        _icon: {
          props: {
            size: 'xl',
          },
        },
      },
      lg: {
        h: '$11',
        _input: {
          props: {
            size: 'lg',
          },
        },
        _icon: {
          props: {
            size: 'lg',
          },
        },
      },
      md: {
        h: '$10',
        _input: {
          props: {
            size: 'md',
          },
        },
        _icon: {
          props: {
            size: 'sm',
          },
        },
      },
      sm: {
        h: '$9',
        _input: {
          props: {
            size: 'sm',
          },
        },
        _icon: {
          props: {
            size: 'xs',
          },
        },
      },
    },
    variant: {
      ...variants.input,
    },
  },

  defaultProps: {
    size: '$md',
  },
});
