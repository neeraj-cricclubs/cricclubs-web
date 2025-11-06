export interface CarouselData {
  id: string;
  imagePath?: string;
  videoUrl?: string;
}

export interface CarouselModalProps {
  data: CarouselData[];
  defaultIndex?: number;
  showCarouselDots?: boolean;
}

export interface RenderGalleryImagesProps {
  item: CarouselData;
  index: number;
}
