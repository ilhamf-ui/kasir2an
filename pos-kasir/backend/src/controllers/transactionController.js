const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const create = async (req, res, next) => {
  try {
    const { shiftId, items, paymentMethod, diskon = 0, pajak = 0, bayar = 0 } = req.body;
    const userId = req.user.id;

    if (!items || items.length === 0) {
      return res.status(400).json({ success: false, message: 'Keranjang belanja kosong' });
    }

    // Validate shift
    const shift = await prisma.shift.findFirst({
      where: { id: parseInt(shiftId), userId, waktuTutup: null },
    });

    if (!shift) {
      return res.status(400).json({ success: false, message: 'Shift aktif tidak ditemukan' });
    }

    // Calculate totals
    let subtotal = 0;
    const transactionItems = [];

    for (const item of items) {
      const product = await prisma.product.findUnique({ where: { id: parseInt(item.productId) } });
      if (!product || !product.active) {
        return res.status(400).json({ success: false, message: `Produk ${item.productId} tidak tersedia` });
      }
      const price = item.size === 'M' ? product.priceM : product.priceL;
      const itemSubtotal = price * parseInt(item.qty);
      subtotal += itemSubtotal;
      transactionItems.push({
        productId: product.id,
        productName: product.name,
        size: item.size,
        qty: parseInt(item.qty),
        price,
        subtotal: itemSubtotal,
      });
    }

    const pajakAmount = Math.round(subtotal * (parseInt(pajak) / 100));
    const total = subtotal - parseInt(diskon) + pajakAmount;
    const kembalian = paymentMethod === 'CASH' ? parseInt(bayar) - total : 0;

    const transaction = await prisma.transaction.create({
      data: {
        userId,
        shiftId: parseInt(shiftId),
        subtotal,
        diskon: parseInt(diskon),
        pajak: pajakAmount,
        total,
        paymentMethod,
        bayar: parseInt(bayar),
        kembalian,
        items: { create: transactionItems },
      },
      include: {
        items: { include: { product: { select: { name: true, category: true } } } },
        user: { select: { id: true, name: true } },
      },
    });

    res.status(201).json({ success: true, message: 'Transaksi berhasil', data: transaction });
  } catch (error) {
    next(error);
  }
};

const getAll = async (req, res, next) => {
  try {
    const { startDate, endDate, shiftId, page = 1, limit = 20 } = req.query;
    const where = {};
    if (shiftId) where.shiftId = parseInt(shiftId);
    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt.gte = new Date(startDate);
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        where.createdAt.lte = end;
      }
    }

    const [transactions, total] = await Promise.all([
      prisma.transaction.findMany({
        where,
        include: {
          items: { include: { product: true } },
          user: { select: { id: true, name: true, username: true } },
          shift: { select: { id: true, waktuBuka: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip: (parseInt(page) - 1) * parseInt(limit),
        take: parseInt(limit),
      }),
      prisma.transaction.count({ where }),
    ]);

    res.json({
      success: true,
      data: transactions,
      pagination: { total, page: parseInt(page), limit: parseInt(limit), totalPages: Math.ceil(total / parseInt(limit)) },
    });
  } catch (error) {
    next(error);
  }
};

const getById = async (req, res, next) => {
  try {
    const transaction = await prisma.transaction.findUnique({
      where: { id: parseInt(req.params.id) },
      include: {
        items: { include: { product: { include: { category: true } } } },
        user: { select: { id: true, name: true, username: true } },
        shift: true,
      },
    });
    if (!transaction) return res.status(404).json({ success: false, message: 'Transaksi tidak ditemukan' });
    res.json({ success: true, data: transaction });
  } catch (error) {
    next(error);
  }
};

const cancel = async (req, res, next) => {
  try {
    const { reason } = req.body;
    const transactionId = parseInt(req.params.id);

    if (!reason) {
      return res.status(400).json({ success: false, message: 'Alasan pembatalan wajib diisi' });
    }

    const transaction = await prisma.transaction.findUnique({
      where: { id: transactionId },
      include: { items: true },
    });

    if (!transaction) return res.status(404).json({ success: false, message: 'Transaksi tidak ditemukan' });
    if (transaction.status === 'CANCELLED') {
      return res.status(400).json({ success: false, message: 'Transaksi sudah dibatalkan' });
    }

    // Update transaction status
    const updated = await prisma.transaction.update({
      where: { id: transactionId },
      data: { status: 'CANCELLED' },
    });

    // Save audit log
    await prisma.auditLog.create({
      data: {
        userId: req.user.id,
        action: 'CANCEL_TRANSACTION',
        oldData: transaction,
        newData: updated,
        reason,
      },
    });

    res.json({ success: true, message: 'Transaksi berhasil dibatalkan', data: updated });
  } catch (error) {
    next(error);
  }
};

module.exports = { create, getAll, getById, cancel };
