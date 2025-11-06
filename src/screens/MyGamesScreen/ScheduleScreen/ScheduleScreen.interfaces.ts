import {MySchedulesDataProps} from '../../../store/slices/mySchedulesSlice';

export interface ScheduleScreenProps {}

export interface RenderSchedulesProps {
  item: MySchedulesDataProps;
  index: number;
}

export interface ScheduleStatsProps {
  imageType: 'avaliable' | 'not_available' | 'not_sure';
  value: number;
}
