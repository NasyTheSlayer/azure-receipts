import { randomUUID } from 'node:crypto';
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { StorageService } from '../storage/storage.service.js';
import type { CreateReceiptDto } from './create-receipt.dto.js';
import { Receipt } from './receipt.entity.js';

export interface ReceiptResponse {
  id: string;
  title: string;
  amountInCents: number;
  createdAt: string;
}

export interface Photo {
  content: Buffer;
  type: string;
}

const toReceiptResponse = (receipt: Receipt): ReceiptResponse => ({
  id: receipt.id,
  title: receipt.title,
  amountInCents: receipt.amountInCents,
  createdAt: receipt.createdAt.toISOString(),
});

@Injectable()
export class ReceiptsService {
  constructor(
    @InjectRepository(Receipt)
    private readonly receiptsRepository: Repository<Receipt>,
    private readonly storageService: StorageService,
  ) {}

  async findAll(): Promise<ReceiptResponse[]> {
    const receipts = await this.receiptsRepository.find({
      order: { createdAt: 'DESC' },
    });
    return receipts.map(toReceiptResponse);
  }

  async create(dto: CreateReceiptDto, photo: Photo): Promise<ReceiptResponse> {
    const photoName = randomUUID();
    await this.storageService.upload(photoName, photo.content, photo.type);

    try {
      const receipt = await this.receiptsRepository.save(
        this.receiptsRepository.create({
          title: dto.title,
          amountInCents: dto.amountInCents,
          photoName,
          photoType: photo.type,
        }),
      );
      return toReceiptResponse(receipt);
    } catch (error) {
      // Without the database row nothing would ever reference this photo.
      await this.storageService.delete(photoName);
      throw error;
    }
  }

  async getPhoto(id: string): Promise<Photo> {
    const receipt = await this.findOneOrFail(id);
    return {
      content: await this.storageService.download(receipt.photoName),
      type: receipt.photoType,
    };
  }

  async delete(id: string): Promise<void> {
    const receipt = await this.findOneOrFail(id);
    await this.receiptsRepository.delete(receipt.id);
    await this.storageService.delete(receipt.photoName);
  }

  private async findOneOrFail(id: string): Promise<Receipt> {
    const receipt = await this.receiptsRepository.findOneBy({ id });
    if (!receipt) throw new NotFoundException('Receipt not found');
    return receipt;
  }
}
