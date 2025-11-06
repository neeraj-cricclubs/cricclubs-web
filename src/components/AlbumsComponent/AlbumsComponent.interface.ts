import { AlbumsDataResponse } from "../../interfaces/LeaguesInterface";

export interface AlbumsComponentProps {
  clubId?: number;
  teamId?: number;
  emptyDataString?: string;
}

export interface RenderAlbumsProps {
  item: AlbumsDataResponse;
  index: number;
}
