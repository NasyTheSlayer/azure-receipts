import { BlobServiceClient, type ContainerClient } from '@azure/storage-blob';
import { Injectable, type OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class StorageService implements OnModuleInit {
  private readonly container: ContainerClient;

  constructor(configService: ConfigService) {
    this.container = BlobServiceClient.fromConnectionString(
      configService.getOrThrow<string>('AZURE_STORAGE_CONNECTION_STRING'),
    ).getContainerClient(
      configService.getOrThrow<string>('AZURE_STORAGE_CONTAINER'),
    );
  }

  async onModuleInit(): Promise<void> {
    await this.container.createIfNotExists();
  }

  async upload(
    name: string,
    content: Buffer,
    contentType: string,
  ): Promise<void> {
    await this.container.getBlockBlobClient(name).uploadData(content, {
      blobHTTPHeaders: { blobContentType: contentType },
    });
  }

  async download(name: string): Promise<Buffer> {
    return this.container.getBlobClient(name).downloadToBuffer();
  }

  async delete(name: string): Promise<void> {
    await this.container.getBlobClient(name).deleteIfExists();
  }
}
