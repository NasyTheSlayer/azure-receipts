import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseFilePipeBuilder,
  ParseUUIDPipe,
  Post,
  StreamableFile,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { CreateReceiptDto } from './create-receipt.dto.js';
import { type ReceiptResponse, ReceiptsService } from './receipts.service.js';

const MAX_PHOTO_SIZE = 5 * 1024 * 1024;

@Controller('receipts')
export class ReceiptsController {
  constructor(private readonly receiptsService: ReceiptsService) {}

  @Get()
  findAll(): Promise<ReceiptResponse[]> {
    return this.receiptsService.findAll();
  }

  @Post()
  @UseInterceptors(
    FileInterceptor('photo', { limits: { fileSize: MAX_PHOTO_SIZE } }),
  )
  create(
    @Body() dto: CreateReceiptDto,
    @UploadedFile(
      new ParseFilePipeBuilder()
        .addFileTypeValidator({
          fileType: /^image\/(jpeg|png|webp)$/,
          // The client can declare any type, so store the one detected from the content.
          overrideMimeType: true,
        })
        .build(),
    )
    photo: Express.Multer.File,
  ): Promise<ReceiptResponse> {
    return this.receiptsService.create(dto, {
      content: photo.buffer,
      type: photo.mimetype,
    });
  }

  @Get(':id/photo')
  async getPhoto(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<StreamableFile> {
    const photo = await this.receiptsService.getPhoto(id);
    return new StreamableFile(photo.content, {
      type: photo.type,
      length: photo.content.length,
    });
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  delete(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    return this.receiptsService.delete(id);
  }
}
