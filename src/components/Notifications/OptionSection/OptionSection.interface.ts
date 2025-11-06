interface OptionValueItem {
  label: string;
  value: string;
}

export interface OptionSectionProps {
  title: string;
  options: OptionValueItem[];
  selectedIndex?: number;
  onSelect: (index: number) => void;
}
