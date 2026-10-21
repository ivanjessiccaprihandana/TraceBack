import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateProductDto } from './dto/create-product.dto';

@Injectable()
export class ProductsService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(search?: string) {
    return this.prisma.product.findMany({
      where: search ? { OR: [
        { name: { contains: search, mode: 'insensitive' } },
        { sku: { contains: search, mode: 'insensitive' } },
        { serialNumbers: { some: { serial: { contains: search, mode: 'insensitive' } } } },
      ] } : undefined,
      include: { serialNumbers: { orderBy: { serial: 'asc' } } },
      orderBy: { name: 'asc' },
    });
  }

  create(dto: CreateProductDto) {
    return this.prisma.product.create({
      data: {
        sku: dto.sku,
        name: dto.name,
        category: dto.category,
        stock: dto.stock,
        serialNumbers: { create: dto.serialNumbers.map((serial) => ({ serial })) },
      },
      include: { serialNumbers: true },
    });
  }
}
