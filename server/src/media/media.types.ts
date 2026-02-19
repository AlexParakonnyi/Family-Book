export interface MediaItem {
  id: string;
  name: string;
  path: string;
  type: 'image' | 'video';
  size: number;
  createdAt: Date;
  thumbnail?: string;
  url: string;
}

export interface Folder {
  id: string;
  name: string;
  path: string;
  parentId?: string;
  thumbnails: string[];
  itemCount: number;
}

export interface MediaResponse {
  folders: Folder[];
  items: MediaItem[];
  currentPath: string;
}
