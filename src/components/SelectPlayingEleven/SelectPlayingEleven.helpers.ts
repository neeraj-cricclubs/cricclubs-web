import _ from "lodash";
import { FormattedData } from "../../utils/playerSelectionUtils";
import {
  ASCENDING_BY_NAMES,
  ASCENDING_BY_NUMBERS,
  DESCENDING_BY_NAMES,
  DESCENDING_BY_NUMBERS,
} from "../../utils/strings";
import { StringOrNumber } from "../../interfaces/ScoringInterface";

export const sortOptions = (playingEleven: StringOrNumber[]) => {
  return [
    ASCENDING_BY_NAMES,
    DESCENDING_BY_NAMES,
    ...(playingEleven.length > 0
      ? [ASCENDING_BY_NUMBERS, DESCENDING_BY_NUMBERS]
      : []),
  ];
};

export const sortData = ({
  data,
  sort,
  battingPosition,
  selectedPlayers,
}: {
  data: FormattedData;
  sort: string;
  battingPosition: { [key: number]: StringOrNumber };
  selectedPlayers: StringOrNumber[];
}) => {
  if (sort === ASCENDING_BY_NAMES) {
    return _.orderBy(data, ["value"], ["asc"]);
  } else if (sort === DESCENDING_BY_NAMES) {
    return _.orderBy(data, ["value"], ["desc"]);
  } else if (sort === ASCENDING_BY_NUMBERS) {
    return _.orderBy(
      data,
      [
        // First sort by selection status (selected players first)
        (item) => !selectedPlayers.includes(item.id),
        // Then sort by batting position
        (item) => battingPosition[item.id] || Number.MAX_SAFE_INTEGER,
      ],
      ["asc", "asc"]
    );
  } else if (sort === DESCENDING_BY_NUMBERS) {
    return _.orderBy(
      data,
      [
        // First sort by selection status (selected players first)
        (item) => !selectedPlayers.includes(item.id),
        // Then sort by batting position (descending)
        (item) => battingPosition[item.id] || Number.MIN_SAFE_INTEGER,
      ],
      ["asc", "desc"]
    );
  }
  return data;
};
