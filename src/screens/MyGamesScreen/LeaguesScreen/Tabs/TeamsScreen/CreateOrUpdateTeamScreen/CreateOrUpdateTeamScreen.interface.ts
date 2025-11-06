// export interface SeriesList {
//   seriesId: string;
//   seriesName: string;
//   seriesType: string;
//   canUpdate: number;
//   canDelete: number;
//   year: string;
//   logo: any;
//   startDate: string;
//   seriesStatus?: string;
//   winner: string;
//   runner: string;
//   isJointWinner: number;
//   divisions: Division[];
//   isVisible: number;
// }

// export interface Division {
//   seriesId: string;
//   name: string;
//   seriesType: string;
//   year: string;
//   startDate: string;
//   seriesStatus: string;
//   winner: string;
//   runner: string;
//   isJointWinner: number;
//   isVisible: number;
// }

export interface Data {
  seriesList: SeriesList[];
  latestSeries: LatestSeries;
}

export interface SeriesList {
  id: string;
  name: string;
  groups: Group[];
  divisionsList: DivisionsList[];
}

export interface Group {
  id: string;
  groupName: string;
}

export interface DivisionsList {
  id: string;
  name: string;
  groups: Group[];
}

export interface LatestSeries {
  id: string;
  name: string;
  groups: Group[];
  divisionsList: any[];
}

export interface TeamsData {
  divisions: any[];
  groups: Group[];
}

export interface Group {
  groupId: string;
  groupName: string;
  teams: Team[];
}

export interface Team {
  teamId: string;
  teamName: string;
  teamLogo: string;
  teamCode: string;
  teamDescription: string;
  captainName: string;
  captainId: string;
  viceCaptainName: string;
  viceCaptainId: string;
  squadSize: number;
  isLocked: number;
}
