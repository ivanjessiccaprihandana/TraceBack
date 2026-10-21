import { ArrayMaxSize, IsArray, IsNotEmpty, IsOptional, IsPhoneNumber, IsString } from 'class-validator';

export class CreateReturnDto {
  @IsString() @IsNotEmpty() customerName!: string;
  @IsPhoneNumber('ID', { message: 'Nomor telepon tidak valid' }) customerPhone!: string;
  @IsString() @IsNotEmpty() productId!: string;
  @IsString() @IsNotEmpty() serialNumberId!: string;
  @IsString() @IsNotEmpty() reason!: string;
  @IsString() @IsNotEmpty() symptom!: string;
  @IsOptional() @IsArray() @ArrayMaxSize(5) @IsString({ each: true }) photoUrls?: string[];
}
