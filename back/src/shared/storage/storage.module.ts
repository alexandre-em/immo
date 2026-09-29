import { Module } from '@nestjs/common';
import { FILE_STORAGE } from './file-storage.port';
import { S3FileStorage } from './s3-file-storage';

@Module({
  providers: [{ provide: FILE_STORAGE, useClass: S3FileStorage }],
  exports: [FILE_STORAGE],
})
export class StorageModule {}
