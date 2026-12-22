import { NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { StorageService } from '../storage/storage.service.js';
import { Receipt } from './receipt.entity.js';
import { ReceiptsService } from './receipts.service.js';

const receiptsRepository = {
  create: vi.fn((receipt: Partial<Receipt>) => receipt),
  save: vi.fn(),
  findOneBy: vi.fn(),
  delete: vi.fn(),
};
const storageService = {
  upload: vi.fn(),
  download: vi.fn(),
  delete: vi.fn(),
};

describe('ReceiptsService', () => {
  let service: ReceiptsService;

  beforeEach(async () => {
    vi.clearAllMocks();
    const module = await Test.createTestingModule({
      providers: [
        ReceiptsService,
        { provide: getRepositoryToken(Receipt), useValue: receiptsRepository },
        { provide: StorageService, useValue: storageService },
      ],
    }).compile();
    service = module.get(ReceiptsService);
  });

  it('removes the uploaded photo when the database save fails', async () => {
    receiptsRepository.save.mockRejectedValueOnce(new Error('db is down'));

    await expect(
      service.create(
        { title: 'Lunch', amountInCents: 12550 },
        { content: Buffer.from('photo'), type: 'image/png' },
      ),
    ).rejects.toThrow('db is down');

    const uploadedName: unknown = storageService.upload.mock.calls[0]?.[0];
    expect(uploadedName).toEqual(expect.any(String));
    expect(storageService.delete).toHaveBeenCalledWith(uploadedName);
  });

  it('throws 404 and deletes nothing when the receipt does not exist', async () => {
    receiptsRepository.findOneBy.mockResolvedValueOnce(null);

    await expect(service.delete('missing-id')).rejects.toThrow(
      NotFoundException,
    );
    expect(receiptsRepository.delete).not.toHaveBeenCalled();
    expect(storageService.delete).not.toHaveBeenCalled();
  });
});
