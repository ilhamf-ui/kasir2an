const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const getAll = async (req, res, next) => {
  try {
    const { category, active, search } = req.query;
    const where = {};
    if (category) where.categoryId = parseInt(category);
    if (active !== undefined) where.active = active === 'true';
    if (search) where.name = { contains: search };

    const products = await prisma.product.findMany({
      where,
      include: { category: true },
      orderBy: { name: 'asc' },
    });
    res.json({ success: true, data: products });
  } catch (error) {
    next(error);
  }
};

const getById = async (req, res, next) => {
  try {
    const product = await prisma.product.findUnique({
      where: { id: parseInt(req.params.id) },
      include: { category: true },
    });
    if (!product) return res.status(404).json({ success: false, message: 'Produk tidak ditemukan' });
    res.json({ success: true, data: product });
  } catch (error) {
    next(error);
  }
};

const create = async (req, res, next) => {
  try {
    const { categoryId, name, priceM, priceL } = req.body;
    if (!categoryId || !name || priceM === undefined || priceL === undefined) {
      return res.status(400).json({ success: false, message: 'Semua field wajib diisi' });
    }
    const product = await prisma.product.create({
      data: {
        categoryId: parseInt(categoryId),
        name,
        priceM: parseInt(priceM),
        priceL: parseInt(priceL),
        active: true,
      },
      include: { category: true },
    });
    res.status(201).json({ success: true, message: 'Produk berhasil ditambahkan', data: product });
  } catch (error) {
    next(error);
  }
};

const update = async (req, res, next) => {
  try {
    const { categoryId, name, priceM, priceL, active } = req.body;
    const data = {};
    if (categoryId !== undefined) data.categoryId = parseInt(categoryId);
    if (name !== undefined) data.name = name;
    if (priceM !== undefined) data.priceM = parseInt(priceM);
    if (priceL !== undefined) data.priceL = parseInt(priceL);
    if (active !== undefined) data.active = active;

    const product = await prisma.product.update({
      where: { id: parseInt(req.params.id) },
      data,
      include: { category: true },
    });
    res.json({ success: true, message: 'Produk berhasil diupdate', data: product });
  } catch (error) {
    next(error);
  }
};

const remove = async (req, res, next) => {
  try {
    await prisma.product.update({
      where: { id: parseInt(req.params.id) },
      data: { active: false },
    });
    res.json({ success: true, message: 'Produk berhasil dinonaktifkan' });
  } catch (error) {
    next(error);
  }
};

const hardDelete = async (req, res, next) => {
  try {
    await prisma.product.delete({ where: { id: parseInt(req.params.id) } });
    res.json({ success: true, message: 'Produk berhasil dihapus' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAll, getById, create, update, remove, hardDelete };
