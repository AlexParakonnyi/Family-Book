import { Injectable } from "@nestjs/common";
import * as fs from "fs/promises";
import * as path from "path";
import { MediaItem, Folder, MediaResponse } from "./media.types";

@Injectable()
export class MediaService {
  private readonly uploadsDir = "./uploads";

  async browse(folderPath: string = ""): Promise<MediaResponse> {
    const fullPath = path.join(this.uploadsDir, folderPath);

    try {
      await fs.access(fullPath);
    } catch {
      await fs.mkdir(fullPath, { recursive: true });
    }

    const entries = await fs.readdir(fullPath, { withFileTypes: true });

    const folders: Folder[] = [];
    const items: MediaItem[] = [];

    for (const entry of entries) {
      const entryPath = path.join(folderPath, entry.name);

      if (entry.isDirectory()) {
        const { urls, count } = await this.getFolderThumbnails(entryPath);
        folders.push({
          id: entryPath,
          name: entry.name,
          path: entryPath,
          thumbnails: urls,
          itemCount: count,
        });
      } else if (this.isMediaFile(entry.name)) {
        const stats = await fs.stat(path.join(fullPath, entry.name));
        const type = this.getMediaType(entry.name);

        items.push({
          id: entryPath,
          name: entry.name,
          path: entryPath,
          type,
          size: stats.size,
          createdAt: stats.birthtime,
          url: `/uploads/${entryPath}`,
          thumbnail: type === "image" ? `/uploads/${entryPath}` : undefined,
        });
      }
    }

    return {
      folders,
      items: items.sort(
        (a, b) => b.createdAt.getTime() - a.createdAt.getTime(),
      ),
      currentPath: folderPath,
    };
  }

  async getRecent(limit: number = 20): Promise<MediaItem[]> {
    const allItems = await this.getAllMediaItems();
    return allItems
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(0, limit);
  }

  async processUploads(files: Express.Multer.File[], folderPath: string) {
    return {
      success: true,
      uploaded: files.length,
      files: files.map((f) => ({
        name: f.filename,
        path: path.join(folderPath, f.filename),
      })),
    };
  }

  async createFolder(folderPath: string, name: string) {
    const newPath = path.join(this.uploadsDir, folderPath, name);
    await fs.mkdir(newPath, { recursive: true });
    return { success: true, path: path.join(folderPath, name) };
  }

  async moveItem(sourcePath: string, destinationPath: string) {
    const sourceFullPath = path.join(this.uploadsDir, sourcePath);
    const fileName = path.basename(sourcePath);
    const destFullPath = path.join(this.uploadsDir, destinationPath, fileName);

    // Проверяем существование исходного файла
    try {
      await fs.access(sourceFullPath);
    } catch {
      throw new Error("Source file does not exist");
    }

    // Создаем папку назначения если не существует
    await fs.mkdir(path.dirname(destFullPath), { recursive: true });

    // Перемещаем файл
    await fs.rename(sourceFullPath, destFullPath);

    return {
      success: true,
      newPath: path.join(destinationPath, fileName),
    };
  }

  async deleteItem(itemPath: string) {
    const fullPath = path.join(this.uploadsDir, itemPath);
    const stats = await fs.stat(fullPath);

    if (stats.isDirectory()) {
      await fs.rm(fullPath, { recursive: true });
    } else {
      await fs.unlink(fullPath);
    }

    return { success: true };
  }

  async search(query: string): Promise<MediaItem[]> {
    const allItems = await this.getAllMediaItems();
    const lowerQuery = query.toLowerCase();

    return allItems.filter((item) =>
      item.name.toLowerCase().includes(lowerQuery),
    );
  }

  private async getAllMediaItems(dir: string = ""): Promise<MediaItem[]> {
    const fullPath = path.join(this.uploadsDir, dir);
    const entries = await fs.readdir(fullPath, { withFileTypes: true });
    const items: MediaItem[] = [];

    for (const entry of entries) {
      const entryPath = path.join(dir, entry.name);

      if (entry.isDirectory()) {
        const subItems = await this.getAllMediaItems(entryPath);
        items.push(...subItems);
      } else if (this.isMediaFile(entry.name)) {
        const stats = await fs.stat(path.join(fullPath, entry.name));
        const type = this.getMediaType(entry.name);

        items.push({
          id: entryPath,
          name: entry.name,
          path: entryPath,
          type,
          size: stats.size,
          createdAt: stats.birthtime,
          url: `/uploads/${entryPath}`,
          thumbnail: type === "image" ? `/uploads/${entryPath}` : undefined,
        });
      }
    }

    return items;
  }

  private async getFolderThumbnails(
    folderPath: string,
  ): Promise<{ urls: string[]; count: number }> {
    const items = await this.getAllMediaItems(folderPath);
    // Сначала фото, потом видео — чтобы сетка выглядела разнообразно
    const images = items
      .filter((item) => item.type === "image")
      .map((item) => item.url);
    const videos = items
      .filter((item) => item.type === "video")
      .map((item) => item.url);
    const all = [...images, ...videos];
    return { urls: all.slice(0, 4), count: items.length };
  }

  private isMediaFile(filename: string): boolean {
    const ext = path.extname(filename).toLowerCase();
    const mediaExtensions = [
      ".jpg",
      ".jpeg",
      ".png",
      ".gif",
      ".webp",
      ".bmp",
      ".mp4",
      ".webm",
      ".mov",
      ".avi",
      ".mkv",
    ];
    return mediaExtensions.includes(ext);
  }

  private getMediaType(filename: string): "image" | "video" {
    const ext = path.extname(filename).toLowerCase();
    const imageExtensions = [".jpg", ".jpeg", ".png", ".gif", ".webp", ".bmp"];
    return imageExtensions.includes(ext) ? "image" : "video";
  }
}
