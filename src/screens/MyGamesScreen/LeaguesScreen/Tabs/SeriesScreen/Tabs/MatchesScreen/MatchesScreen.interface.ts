export interface MatchesScreenProps {
  seriesId: number;
  onChangeTab?: (key: string) => void;
  onPressCard?: (data: any) => void;
  selectedTab?: string;
}
