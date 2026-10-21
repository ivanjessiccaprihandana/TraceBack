import { BadRequestException, ForbiddenException } from '@nestjs/common';
import { ReturnStatus, Role } from '@prisma/client';

export const transitions: Record<ReturnStatus, ReturnStatus[]> = {
  SUBMITTED: [ReturnStatus.RECEIVED],
  RECEIVED: [ReturnStatus.INSPECTION],
  INSPECTION: [ReturnStatus.REPAIR, ReturnStatus.REPLACEMENT, ReturnStatus.REJECTED],
  REPAIR: [ReturnStatus.COMPLETED],
  REPLACEMENT: [ReturnStatus.COMPLETED],
  REJECTED: [ReturnStatus.COMPLETED],
  COMPLETED: [],
};

const roleRules: Partial<Record<Role, Partial<Record<ReturnStatus, ReturnStatus[]>>>> = {
  WAREHOUSE: {
    SUBMITTED: [ReturnStatus.RECEIVED],
    REPAIR: [ReturnStatus.COMPLETED],
    REPLACEMENT: [ReturnStatus.COMPLETED],
    REJECTED: [ReturnStatus.COMPLETED],
  },
  TECHNICIAN: {
    RECEIVED: [ReturnStatus.INSPECTION],
    INSPECTION: [ReturnStatus.REPAIR, ReturnStatus.REPLACEMENT, ReturnStatus.REJECTED],
  },
};

export function assertTransition(from: ReturnStatus, to: ReturnStatus, role: Role) {
  if (!transitions[from].includes(to)) {
    throw new BadRequestException(`Transisi ${from} ke ${to} tidak valid`);
  }
  if (role === Role.ADMIN) return;
  if (!roleRules[role]?.[from]?.includes(to)) {
    throw new ForbiddenException('Peran Anda tidak berwenang melakukan aksi ini');
  }
}

export function allowedTransitions(status: ReturnStatus, role: Role) {
  if (role === Role.ADMIN) return transitions[status];
  return roleRules[role]?.[status] ?? [];
}
