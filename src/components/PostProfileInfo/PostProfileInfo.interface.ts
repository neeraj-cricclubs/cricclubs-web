export type Option = {
  id: string;
  title: string;
  value: string;
};

export interface ButtonProps {
  title: string;
  value: string;
  isSelected: boolean;
  onPress: (value: string) => void;
  id: string;
}

export interface PostProfileInfoProps {
  getData: ({ selectedAudience }: { selectedAudience: string }) => void;
  initialValue?: string;
  hidePoll?: boolean;
}
