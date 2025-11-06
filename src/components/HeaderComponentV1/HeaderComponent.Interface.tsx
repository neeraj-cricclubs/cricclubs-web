export interface HeaderComponentProps {
  title: string;
  title1?: string;
  title2?: string;
  showMore?: boolean;
  showInfo?: boolean;
  showReload?: boolean;
  enableShare?: boolean;
  onBackPress?: () => void;
  onPressMore?: () => void;
  onPressInfo?: () => void;
  onPressShare?: () => void;
  onPressRefresh?: () => void;
  disableOnlineButton?: boolean;
  headerRight?: React.ReactNode;
}
