import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, ReturnStatus, Role, StockMovementType } from '@prisma/client';
import { AuthUser } from '../common/current-user.decorator';
import { PrismaService } from '../prisma/prisma.service';
import { CreateReturnDto } from './dto/create-return.dto';
import { UpdateStatusDto } from './dto/update-status.dto';
import { allowedTransitions, assertTransition } from './return-workflow';

const include = {
  product: true,
  serialNumber: true,
  createdBy: { select: { id: true, name: true, role: true } },
  photos: true,
  activities: { include: { user: { select: { name: true, role: true } } }, orderBy: { createdAt: 'desc' as const } },
};

@Injectable()
export class ReturnsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: { search?: string; status?: ReturnStatus; page?: number; limit?: number }) {
    const page = Math.max(1, Number(query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(query.limit) || 10));
    const where: Prisma.ReturnWhereInput = {
      status: query.status,
      ...(query.search ? { OR: [
        { code: { contains: query.search, mode: 'insensitive' } },
        { customerName: { contains: query.search, mode: 'insensitive' } },
        { product: { name: { contains: query.search, mode: 'insensitive' } } },
        { serialNumber: { serial: { contains: query.search, mode: 'insensitive' } } },
      ] } : {}),
    };
    const [data, total] = await this.prisma.$transaction([
      this.prisma.return.findMany({ where, include, orderBy: { updatedAt: 'desc' }, skip: (page - 1) * limit, take: limit }),
      this.prisma.return.count({ where }),
    ]);
    return { data, meta: { page, limit, total, totalPages: Math.ceil(total / limit) } };
  }

  async findOne(id: string, user: AuthUser) {
    const item = await this.prisma.return.findUnique({ where: { id }, include });
    if (!item) throw new NotFoundException('Retur tidak ditemukan');
    return { ...item, allowedTransitions: allowedTransitions(item.status, user.role as Role) };
  }

  async create(dto: CreateReturnDto, user: AuthUser) {
    const serial = await this.prisma.serialNumber.findUnique({ where: { id: dto.serialNumberId } });
    if (!serial || serial.productId !== dto.productId) throw new BadRequestException('Nomor seri tidak sesuai produk');
    const today = new Date();
    const start = new Date(today.getFullYear(), 0, 0);
    const day = Math.floor((today.getTime() - start.getTime()) / 86400000);
    const count = await this.prisma.return.count({ where: { createdAt: { gte: new Date(today.getFullYear(), today.getMonth(), today.getDate()) } } });
    const code = `RT-${today.getFullYear()}${String(day).padStart(3, '0')}-${String(count + 1).padStart(3, '0')}`;
    const dueAt = new Date(Date.now() + 5 * 86400000);
    return this.prisma.$transaction(async (tx) => tx.return.create({
      data: {
        code,
        customerName: dto.customerName,
        customerPhone: dto.customerPhone,
        reason: dto.reason,
        symptom: dto.symptom,
        dueAt,
        productId: dto.productId,
        serialNumberId: dto.serialNumberId,
        createdById: user.id,
        photos: { create: (dto.photoUrls ?? []).map((url, index) => ({ url, caption: `Foto bukti ${index + 1}` })) },
        activities: { create: { userId: user.id, action: 'Pengajuan retur dibuat', toStatus: ReturnStatus.SUBMITTED } },
      },
      include,
    }));
  }

  async addPhoto(id: string, file: Express.Multer.File, user: AuthUser) {
    const item = await this.prisma.return.findUnique({ where: { id } });
    if (!item) throw new NotFoundException('Retur tidak ditemukan');
    const url = `/uploads/${file.filename}`;
    return this.prisma.$transaction(async (tx) => {
      const photo = await tx.returnPhoto.create({ data: { returnId: id, url, caption: file.originalname } });
      await tx.returnActivity.create({ data: { returnId: id, userId: user.id, action: 'Foto bukti ditambahkan', note: file.originalname } });
      return photo;
    });
  }

  async updateStatus(id: string, dto: UpdateStatusDto, user: AuthUser) {
    const current = await this.prisma.return.findUnique({ where: { id }, include: { product: true } });
    if (!current) throw new NotFoundException('Retur tidak ditemukan');
    assertTransition(current.status, dto.status, user.role as Role);
    if (current.status === ReturnStatus.INSPECTION && !dto.note?.trim()) {
      throw new BadRequestException('Catatan hasil pemeriksaan wajib diisi');
    }

    return this.prisma.$transaction(async (tx) => {
      const update: Prisma.ReturnUpdateInput = { status: dto.status };
      if (current.status === ReturnStatus.INSPECTION) update.technicianNote = dto.note;
      if (dto.status === ReturnStatus.REPAIR || dto.status === ReturnStatus.REPLACEMENT || dto.status === ReturnStatus.REJECTED) update.resolutionNote = dto.note;

      let movement: { type: StockMovementType; quantity: number; note: string } | undefined;
      if (dto.status === ReturnStatus.RECEIVED) movement = { type: StockMovementType.RETURN_IN, quantity: 1, note: 'Unit retur masuk gudang' };
      if (dto.status === ReturnStatus.REPLACEMENT) movement = { type: StockMovementType.REPLACEMENT_OUT, quantity: -1, note: 'Unit pengganti dikeluarkan' };
      if (dto.status === ReturnStatus.COMPLETED && current.status === ReturnStatus.REPAIR) movement = { type: StockMovementType.REPAIR_RELEASE, quantity: -1, note: 'Unit hasil perbaikan diserahkan' };

      if (movement) {
        if (current.product.stock + movement.quantity < 0) throw new BadRequestException('Stok tidak cukup untuk penggantian');
        await tx.product.update({ where: { id: current.productId }, data: { stock: { increment: movement.quantity } } });
        await tx.stockMovement.create({ data: { ...movement, returnId: id, productId: current.productId, userId: user.id } });
      }

      await tx.returnActivity.create({ data: {
        returnId: id,
        userId: user.id,
        action: `Status diubah ke ${dto.status}`,
        note: dto.note,
        fromStatus: current.status,
        toStatus: dto.status,
      } });
      return tx.return.update({ where: { id }, data: update, include });
    });
  }
}
