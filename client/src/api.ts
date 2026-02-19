import axios from "axios";
import { MediaResponse, MediaItem } from "./types";

const API_URL = "http://localhost:3000/api";

export const api = {
  browse: async (path: string = ""): Promise<MediaResponse> => {
    const response = await axios.get(`${API_URL}/media/browse`, {
      params: { path },
    });
    return response.data;
  },

  getRecent: async (limit: number = 20): Promise<MediaItem[]> => {
    const response = await axios.get(`${API_URL}/media/recent`, {
      params: { limit },
    });
    return response.data;
  },

  upload: async (files: FileList, path: string = "") => {
    const formData = new FormData();
    Array.from(files).forEach((file) => {
      formData.append("files", file);
    });

    const response = await axios.post(
      `${API_URL}/media/upload?path=${encodeURIComponent(path)}`,
      formData,
      { headers: { "Content-Type": "multipart/form-data" } },
    );
    return response.data;
  },

  createFolder: async (path: string, name: string) => {
    const response = await axios.post(`${API_URL}/media/folder`, {
      path,
      name,
    });
    return response.data;
  },

  moveItem: async (sourcePath: string, destinationPath: string) => {
    const response = await axios.post(`${API_URL}/media/move`, {
      sourcePath,
      destinationPath,
    });
    return response.data;
  },

  deleteItem: async (id: string) => {
    const response = await axios.delete(
      `${API_URL}/media/item/${encodeURIComponent(id)}`,
    );
    return response.data;
  },

  search: async (query: string): Promise<MediaItem[]> => {
    const response = await axios.get(`${API_URL}/media/search`, {
      params: { query },
    });
    return response.data;
  },
};
