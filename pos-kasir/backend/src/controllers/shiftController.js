const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const openShift = async (req, res, next) => {
  try {
    const { modalAwal } = req.body;
    const userId = req.user.id;

    // Check if user already has open shift
    const existingShift = await prisma.shift.findFirst({
      where: { userId, waktuTutup: null },
    });

    if (existingShift) {
      return res.status(400).json({
        success: false,
        message: 'Anda sudah memiliki shift yang sedang berjalan',
        data: existingShift,
      });
    }

    const shift = await prisma.shift.create({
      data: {
        userId,
        modalAwal: parseInt(modalAwal) || 0,
      },
      include: { user: { select: { id: true, name: true, username: true } } },
    });

    res.status(201).json({ success: true, message: 'Shift berhasil dibuka', data: shift });
  } catch (error) {
    next(error);
  }
};

const closeShift = async (req, res, next) => {
  try {
    const { shiftId, totalCash, totalQris, totalTransfer, selisihKas, notes } = req.body;

    const shift = await prisma.shift.findFirst({
      where: { id: parseInt(shiftId), userId: req.user.id, waktuTutup: null },
    });

    if (!shift) {
      return res.status(404).json({ success: false, message: 'Shift aktif tidak ditemukan' });
    }

    const updated = await prisma.shift.update({
      where: { id: shift.id },
      data: {
        totalCash: parseInt(totalCash) || 0,
        totalQris: parseInt(totalQris) || 0,
        totalTransfer: parseInt(totalTransfer) || 0,
        selisihKas: parseInt(selisihKas) || 0,
        waktuTutup: new Date(),
        notes,
      },
      include: {
        user: { select: { id: true, name: true, username: true } },
        transactions: true,
      },
    });

    res.json({ success: true, message: 'Shift berhasil ditutup', data: updated });
  } catch (error) {
    next(error);
  }
};

const getActiveShift = async (req, res, next) => {
  try {
    const shift = await prisma.shift.findFirst({
      where: { userId: req.user.id, waktuTutup: null },
      include: {
        user: { select: { id: true, name: true, username: true } },
        _count: { select: { transactions: true } },
      },
    });
    res.json({ success: true, data: shift });
  } catch (error) {
    next(error);
  }
};

const getAll = async (req, res, next) => {
  try {
    const { startDate, endDate, userId, page = 1, limit = 20 } = req.query;
    const where = {};
    if (userId) where.userId = parseInt(userId);
    if (startDate || endDate) {
      where.waktuBuka = {};
      if (startDate) where.waktuBuka.gte = new Date(startDate);
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        where.waktuBuka.lte = end;
      }
    }

    const [shifts, total] = await Promise.all([
      prisma.shift.findMany({
        where,
        include: {
          user: { select: { id: true, name: true, username: true } },
          _count: { select: { transactions: true } },
        },
        orderBy: { waktuBuka: 'desc' },
        skip: (parseInt(page) - 1) * parseInt(limit),
        take: parseInt(limit),
      }),
      prisma.shift.count({ where }),
    ]);

    res.json({
      success: true,
      data: shifts,
      pagination: { total, page: parseInt(page), limit: parseInt(limit), totalPages: Math.ceil(total / parseInt(limit)) },
    });
  } catch (error) {
    next(error);
  }
};

const getById = async (req, res, next) => {
  try {
    const shift = await prisma.shift.findUnique({
      where: { id: parseInt(req.params.id) },
      include: {
        user: { select: { id: true, name: true, username: true } },
        transactions: {
          include: { items: { include: { product: true } }, user: { select: { id: true, name: true } } },
          orderBy: { createdAt: 'desc' },
        },
      },
    });
    if (!shift) return res.status(404).json({ success: false, message: 'Shift tidak ditemukan' });
    res.json({ success: true, data: shift });
  } catch (error) {
    next(error);
  }
};

module.exports = { openShift, closeShift, getActiveShift, getAll, getById };
