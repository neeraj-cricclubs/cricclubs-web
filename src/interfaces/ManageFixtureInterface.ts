export interface Ground {
  groundId: number;
  name: string;
  shortName: string;
  address: string;
  information: string;
  mapLink: string;
  email: string;
  showGroundAvailability: number;
  sourceSite?: string;
  sourceId: number;
  imagePaths?: string[];
}
