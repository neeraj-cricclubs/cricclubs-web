export interface PickerResponse {
  uri: string;
  name?: string;
  type?: string;
  size?: number;
}

export interface GalleryActionSheetProps {
  getImages?: (images: string[]) => void;
  includeBase64Prefix?: boolean;
  imagesType?: "binary" | "string";
  enableDocUpload?: boolean;
  getData?: (data: PickerResponse[]) => void;
}
