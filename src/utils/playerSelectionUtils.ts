import _ from 'lodash';

type KeyValue = {[key: number]: string | number};

export type FormattedData = {id: number; value: string}[];

export const convertObjectToArray = (data: KeyValue): FormattedData => {
  if (_.isEmpty(data)) return [];
  return _.sortBy(
    Object.entries(data).map(([id, value]) => ({
      id: Number(id),
      value: String(value),
    })),
    'value',
  );
};

export const battingPositions = (
  maximumPlayers: number,
): Array<{id: number; label: string; value: number}> => {
  const positionsArray = [];

  for (let i = 1; i <= maximumPlayers; i++) {
    positionsArray.push({
      id: i,
      label: `${i}`,
      value: i,
    });
  }

  return positionsArray;
};
