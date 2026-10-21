import { BadRequestException, ForbiddenException } from '@nestjs/common';
import { ReturnStatus, Role } from '@prisma/client';
import { assertTransition } from './return-workflow';

describe('return workflow', () => {
  it('gudang menerima pengajuan', () => {
    expect(() => assertTransition(ReturnStatus.SUBMITTED, ReturnStatus.RECEIVED, Role.WAREHOUSE)).not.toThrow();
  });

  it('CS tidak boleh menerima barang', () => {
    expect(() => assertTransition(ReturnStatus.SUBMITTED, ReturnStatus.RECEIVED, Role.CS)).toThrow(ForbiddenException);
  });

  it('teknisi dapat menentukan penggantian setelah pemeriksaan', () => {
    expect(() => assertTransition(ReturnStatus.INSPECTION, ReturnStatus.REPLACEMENT, Role.TECHNICIAN)).not.toThrow();
  });

  it('menolak lompatan status meski oleh admin', () => {
    expect(() => assertTransition(ReturnStatus.SUBMITTED, ReturnStatus.COMPLETED, Role.ADMIN)).toThrow(BadRequestException);
  });
});
