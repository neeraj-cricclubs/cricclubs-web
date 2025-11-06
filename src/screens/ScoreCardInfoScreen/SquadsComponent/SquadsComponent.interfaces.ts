import {Player} from '../../../interfaces/ScoreCardInterface';

interface CommonProps {
  side?: 'left' | 'right';
  dataLength?: number;
}

export interface TeamDataProps extends CommonProps {
  players: Player[];
  team: '1' | '2';
}

export interface RenderPlayerProps extends CommonProps {
  item: Player;
  index: number;
}
