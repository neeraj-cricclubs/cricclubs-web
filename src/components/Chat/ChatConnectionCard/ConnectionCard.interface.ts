import {Connection} from '../../../interfaces/UserProfileInterface';

export interface ChatConnectionCardProps {
  item: Connection;
  showCheckBox?: boolean;
  isConnectionSelected?: boolean;
  onPressCallback: (item: Connection) => void;
}
