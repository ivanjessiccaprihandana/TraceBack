import { IsArray, IsInt, IsNotEmpty, IsString, Min } from 'class-validator';

export class CreateProductDto {
  @IsString() @IsNotEmpty() sku!: string;
  @IsString() @IsNotEmpty() name!: string;
  @IsString() @IsNotEmpty() category!: string;
  @IsInt() @Min(0) stock!: number;
  @IsArray() @IsString({ each: true }) serialNumbers!: string[];
}
