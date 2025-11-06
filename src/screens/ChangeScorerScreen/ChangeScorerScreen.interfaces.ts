export interface Scorer {
  userID: number;
  userName: string;
  password: string;
  fname: string;
  lname: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  countryCode: string;
  postalCode: string;
  isActive: number;
  playerID: number;
  umpireID: number;
  accessLevel: string;
  clubId: number;
  isCaptain: boolean;
  playerProfileSearch: string;
  roles: any[];
  seriesAdmin: any[];
  profileImagePath: string;
  noOfMatchesStreaming: number;
  mobileValidation: number;
  emailValidation: number;
  rolesMap: RolesMap;
  teamsAdmin: any[];
}

export interface RolesMap {
  '1': string;
  '2': string;
  '3': string;
  '4': string;
  '5': string;
  '6': string;
  '7': string;
  '8': string;
}
