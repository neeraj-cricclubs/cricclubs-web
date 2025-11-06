import {newDesignColors} from '../../../../styles/colors';

export const formColorHandler = (value: string) => {
  if (value === 'W') return newDesignColors.lightGreen;
  else if (value === 'L') return newDesignColors.deleteButtonColor;
  else return newDesignColors.brightGold;
};
