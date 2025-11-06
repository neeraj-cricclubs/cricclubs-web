export interface ActionsProps {
  id: number;
  title: string;
  action: () => void;
  type?: string;
}
