import {CarouselData} from '../../components/CarouselModal/CarouselModal.interfaces';

export interface ImageDetailsProps {
  title: string;
  description: string;
}

export interface ImageDeleteConfirmationProps {
  open: boolean;
  data: number[];
}

export interface OpenCarouselProps {
  open: boolean;
  defaultIndex: number;
}

export interface RenderGalleryImagesProps {
  item: any;
  index: number;
  hideDetails: boolean;
}

export interface CarouselDataProps {
  data: CarouselData[];
  defaultIndex: number;
}
