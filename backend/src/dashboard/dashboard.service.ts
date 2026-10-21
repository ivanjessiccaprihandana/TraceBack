import { Injectable } from '@nestjs/common';
import { ReturnStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  async getSummary() {
    const now = new Date();
    const activeStatuses = [ReturnStatus.SUBMITTED, ReturnStatus.RECEIVED, ReturnStatus.INSPECTION, ReturnStatus.REPAIR, ReturnStatus.REPLACEMENT];
    const [needsAction, overdue, completedThisMonth, queue, recentActivities] = await this.prisma.$transaction([
      this.prisma.return.count({ where: { status: { in: activeStatuses } } }),
      this.prisma.return.count({ where: { dueAt: { lt: now }, status: { notIn: [ReturnStatus.COMPLETED, ReturnStatus.REJECTED] } } }),
      this.prisma.return.count({ where: { status: ReturnStatus.COMPLETED, updatedAt: { gte: new Date(now.getFullYear(), now.getMonth(), 1) } } }),
      this.prisma.return.findMany({ where: { status: { in: activeStatuses } }, include: { product: true, serialNumber: true }, orderBy: [{ dueAt: 'asc' }, { createdAt: 'asc' }], take: 6 }),
      this.prisma.returnActivity.findMany({ include: { user: { select: { name: true, role: true } }, return: { select: { id: true, code: true } } }, orderBy: { createdAt: 'desc' }, take: 7 }),
    ]);
    return { needsAction, overdue, completedThisMonth, queue, recentActivities };
  }
}
