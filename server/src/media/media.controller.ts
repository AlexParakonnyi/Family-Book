import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  Query,
  Body,
  UploadedFiles,
  UseInterceptors,
} from "@nestjs/common";
import { FilesInterceptor } from "@nestjs/platform-express";
import { diskStorage } from "multer";
import { extname } from "path";
import { mkdirSync } from "fs";
import { MediaService } from "./media.service";

@Controller("api/media")
export class MediaController {
  constructor(private readonly mediaService: MediaService) {}

  @Get("browse")
  async browse(@Query("path") path: string = "") {
    return this.mediaService.browse(path);
  }

  @Get("recent")
  async getRecent(@Query("limit") limit: number = 20) {
    return this.mediaService.getRecent(limit);
  }

  @Post("upload")
  @UseInterceptors(
    FilesInterceptor("files", 20, {
      storage: diskStorage({
        destination: (req, file, cb) => {
          // Читаем из query — он доступен ДО парсинга multipart body
          const uploadPath = (req.query.path as string) || "";
          const dir = `./uploads/${uploadPath}`;
          mkdirSync(dir, { recursive: true });
          cb(null, dir);
        },
        filename: (req, file, cb) => {
          const uniqueSuffix =
            Date.now() + "-" + Math.round(Math.random() * 1e9);
          cb(null, `${uniqueSuffix}${extname(file.originalname)}`);
        },
      }),
    }),
  )
  async uploadFiles(
    @UploadedFiles() files: Express.Multer.File[],
    @Query("path") path: string = "",
  ) {
    return this.mediaService.processUploads(files, path);
  }

  @Post("move")
  async moveItem(
    @Body("sourcePath") sourcePath: string,
    @Body("destinationPath") destinationPath: string,
  ) {
    return this.mediaService.moveItem(sourcePath, destinationPath);
  }

  @Post("folder")
  async createFolder(@Body("path") path: string, @Body("name") name: string) {
    return this.mediaService.createFolder(path, name);
  }

  @Delete("item/:id")
  async deleteItem(@Param("id") id: string) {
    return this.mediaService.deleteItem(decodeURIComponent(id));
  }

  @Get("search")
  async search(@Query("query") query: string) {
    return this.mediaService.search(query);
  }
}
