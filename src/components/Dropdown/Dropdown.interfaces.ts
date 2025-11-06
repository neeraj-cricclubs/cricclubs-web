import {ReactNode} from 'react';

export interface DropdownDataProps {
  key: string;
  value: string;
  action?: () => void;
  disable?: boolean;
  subLabel?: string;
  render?: ReactNode;
}

export interface DropdownProps {
  data?: DropdownDataProps[];
  title: string;
  render?: ReactNode;
  defaultOpen?: boolean;
  selectedItem?: any;
  prefix?: ReactNode;
  suffix?: ReactNode;
}
