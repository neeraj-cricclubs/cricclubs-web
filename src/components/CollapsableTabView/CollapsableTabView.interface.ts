import { ReactNode } from "react";

export interface CollapsableTabViewData {
  label: string;
  component: ReactNode;
  enableRefresh?: boolean;
  render?: ReactNode;
  ref?: any;
}

export interface CollapsableTabViewProps {
  data: CollapsableTabViewData[];
  Header: () => React.JSX.Element;
  initialTab: string;
  onRefreshCallback?: () => Promise<void>;
}
