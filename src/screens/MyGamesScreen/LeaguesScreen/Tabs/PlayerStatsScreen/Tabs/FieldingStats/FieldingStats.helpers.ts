import {FieldingStats} from '../../../../../../../interfaces/LeaguesInterface';
import {Category} from './FieldingStats.interfaces';

export const getDataByCategory = (
  stats: FieldingStats,
  category: Category,
): any => {
  if (category === 'Catches') {
    return stats?.catches;
  } else if (category === 'Wicket Keeper') return stats?.wkcatches;
  else if (category === 'Best Fielder') return stats?.direct;
  return stats?.total;
};
