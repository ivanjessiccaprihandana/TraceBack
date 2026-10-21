import { PrismaClient, ReturnStatus, Role, StockMovementType } from '@prisma/client';
import { hash } from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  await prisma.stockMovement.deleteMany();
  await prisma.returnActivity.deleteMany();
  await prisma.returnPhoto.deleteMany();
  await prisma.return.deleteMany();
  await prisma.serialNumber.deleteMany();
  await prisma.product.deleteMany();
  await prisma.user.deleteMany();

  const password = await hash('demo123', 10);
  const [cs, warehouse, technician, admin] = await Promise.all([
    prisma.user.create({ data: { name: 'Dina Maharani', email: 'cs@traceback.id', password, role: Role.CS } }),
    prisma.user.create({ data: { name: 'Bagus Santoso', email: 'gudang@traceback.id', password, role: Role.WAREHOUSE } }),
    prisma.user.create({ data: { name: 'Raka Pradipta', email: 'teknisi@traceback.id', password, role: Role.TECHNICIAN } }),
    prisma.user.create({ data: { name: 'Nadia Putri', email: 'admin@traceback.id', password, role: Role.ADMIN } }),
  ]);

  const laptop = await prisma.product.create({
    data: { sku: 'NB-AX14-I5', name: 'Axiom ProBook 14', category: 'Laptop', stock: 7,
      serialNumbers: { create: [
        { serial: 'AX14-2401-00872', soldAt: new Date('2026-08-18') },
        { serial: 'AX14-2401-00913', soldAt: new Date('2026-08-22') },
        { serial: 'AX14-2401-01105', soldAt: new Date('2026-09-02') },
      ] } }, include: { serialNumbers: true },
  });
  const headset = await prisma.product.create({
    data: { sku: 'AU-SN70-BK', name: 'Sonata N70 Headset', category: 'Audio', stock: 14,
      serialNumbers: { create: [
        { serial: 'SN70-26-10982', soldAt: new Date('2026-09-11') },
        { serial: 'SN70-26-11046', soldAt: new Date('2026-09-18') },
      ] } }, include: { serialNumbers: true },
  });
  const monitor = await prisma.product.create({
    data: { sku: 'MN-VX27-QHD', name: 'Viewaxis 27 QHD', category: 'Monitor', stock: 5,
      serialNumbers: { create: [
        { serial: 'VX27-2606-4421', soldAt: new Date('2026-08-04') },
        { serial: 'VX27-2606-4498', soldAt: new Date('2026-08-16') },
      ] } }, include: { serialNumbers: true },
  });
  const keyboard = await prisma.product.create({
    data: { sku: 'KB-MK80-GR', name: 'MechaKey 80', category: 'Aksesori', stock: 22,
      serialNumbers: { create: [{ serial: 'MK80-2609-7731', soldAt: new Date('2026-09-27') }] } }, include: { serialNumbers: true },
  });

  const evidence = '/uploads/evidence/laptop-hinge.png';
  const samples = [
    { code: 'RT-2026294-001', customerName: 'Andini Larasati', customerPhone: '+6281214807712', product: laptop, serial: laptop.serialNumbers[0], reason: 'Kerusakan fisik', symptom: 'Engsel kiri patah saat layar dibuka. Unit masih menyala normal.', status: ReturnStatus.RECEIVED, due: -1, actor: warehouse, photo: evidence },
    { code: 'RT-2026294-002', customerName: 'PT Sumber Arta', customerPhone: '+622150911820', product: monitor, serial: monitor.serialNumbers[0], reason: 'Layar bermasalah', symptom: 'Garis vertikal hijau muncul setelah pemakaian sekitar 20 menit.', status: ReturnStatus.INSPECTION, due: 1, actor: technician, photo: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=1200&q=80' },
    { code: 'RT-2026293-004', customerName: 'Bimo Wicaksono', customerPhone: '+628178220145', product: headset, serial: headset.serialNumbers[0], reason: 'Audio tidak normal', symptom: 'Kanal kanan mati dan mikrofon terdengar putus-putus.', status: ReturnStatus.REPLACEMENT, due: 0, actor: technician, photo: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1200&q=80' },
    { code: 'RT-2026292-003', customerName: 'Kirana Ayu', customerPhone: '+6285693300481', product: keyboard, serial: keyboard.serialNumbers[0], reason: 'Tombol tidak responsif', symptom: 'Tombol spasi dan enter sesekali tidak terdeteksi.', status: ReturnStatus.SUBMITTED, due: 3, actor: cs, photo: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=1200&q=80' },
    { code: 'RT-2026290-006', customerName: 'CV Ruang Karya', customerPhone: '+622186520147', product: laptop, serial: laptop.serialNumbers[1], reason: 'Tidak dapat mengisi daya', symptom: 'Indikator pengisian berkedip dan baterai tidak bertambah.', status: ReturnStatus.REPAIR, due: -2, actor: technician, photo: evidence },
    { code: 'RT-2026289-002', customerName: 'Yusuf Ramadhan', customerPhone: '+6281298723360', product: headset, serial: headset.serialNumbers[1], reason: 'Klaim tidak sesuai', symptom: 'Bantalan telinga terkelupas setelah terkena cairan.', status: ReturnStatus.REJECTED, due: 2, actor: technician, photo: 'https://images.unsplash.com/photo-1484704849700-f032a568e944?auto=format&fit=crop&w=1200&q=80' },
  ];

  for (const [index, sample] of samples.entries()) {
    const createdAt = new Date(Date.now() - (index + 1) * 86400000);
    const route: ReturnStatus[] = [ReturnStatus.SUBMITTED];
    if (sample.status !== ReturnStatus.SUBMITTED) route.push(ReturnStatus.RECEIVED);
    if (sample.status !== ReturnStatus.SUBMITTED && sample.status !== ReturnStatus.RECEIVED) route.push(ReturnStatus.INSPECTION);
    if (sample.status === ReturnStatus.REPAIR || sample.status === ReturnStatus.REPLACEMENT || sample.status === ReturnStatus.REJECTED || sample.status === ReturnStatus.COMPLETED) route.push(sample.status);
    const actorFor = (step: ReturnStatus) => step === ReturnStatus.RECEIVED ? warehouse : step === ReturnStatus.SUBMITTED ? cs : technician;
    const item = await prisma.return.create({
      data: {
        code: sample.code, customerName: sample.customerName, customerPhone: sample.customerPhone,
        reason: sample.reason, symptom: sample.symptom, status: sample.status,
        dueAt: new Date(Date.now() + sample.due * 86400000), createdAt,
        productId: sample.product.id, serialNumberId: sample.serial.id, createdById: cs.id,
        technicianNote: [ReturnStatus.INSPECTION, ReturnStatus.REPAIR, ReturnStatus.REPLACEMENT, ReturnStatus.REJECTED].includes(sample.status) ? 'Pemeriksaan fisik dan uji fungsi awal telah dilakukan.' : null,
        resolutionNote: sample.status === ReturnStatus.REPLACEMENT ? 'Penggantian unit disetujui karena kerusakan komponen utama.' : sample.status === ReturnStatus.REJECTED ? 'Ditemukan indikasi kerusakan akibat cairan di luar cakupan garansi.' : null,
        photos: { create: [{ url: sample.photo, caption: 'Foto kondisi unit saat diterima' }] },
        activities: { create: route.map((step, stepIndex) => ({
          userId: actorFor(step).id,
          action: stepIndex === 0 ? 'Pengajuan retur dibuat' : `Status diperbarui ke ${step}`,
          fromStatus: stepIndex === 0 ? undefined : route[stepIndex - 1],
          toStatus: step,
          createdAt: new Date(createdAt.getTime() + stepIndex * 3600000),
        })) },
      },
    });
    if (sample.status !== ReturnStatus.SUBMITTED) {
      await prisma.stockMovement.create({ data: { type: StockMovementType.RETURN_IN, quantity: 1, note: 'Unit retur masuk gudang', productId: sample.product.id, returnId: item.id, userId: warehouse.id } });
    }
    if (sample.status === ReturnStatus.REPLACEMENT) {
      await prisma.stockMovement.create({ data: { type: StockMovementType.REPLACEMENT_OUT, quantity: -1, note: 'Unit pengganti dikeluarkan', productId: sample.product.id, returnId: item.id, userId: warehouse.id } });
    }
  }

  console.log('Seed selesai. Akun demo: cs, gudang, teknisi, admin @traceback.id / demo123');
}

main().catch((error) => { console.error(error); process.exit(1); }).finally(() => prisma.$disconnect());
