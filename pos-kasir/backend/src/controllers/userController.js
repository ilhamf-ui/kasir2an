const bcrypt = require('bcryptjs');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const getAll = async (req, res, next) => {
  try {
    const users = await prisma.user.findMany({
      select: { id: true, username: true, name: true, role: true, active: true, createdAt: true },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ success: true, data: users });
  } catch (error) {
    next(error);
  }
};

const getById = async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: parseInt(req.params.id) },
      select: { id: true, username: true, name: true, role: true, active: true, createdAt: true },
    });
    if (!user) return res.status(404).json({ success: false, message: 'User tidak ditemukan' });
    res.json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
};

const create = async (req, res, next) => {
  try {
    const { username, password, name, role } = req.body;
    if (!username || !password || !name || !role) {
      return res.status(400).json({ success: false, message: 'Semua field wajib diisi' });
    }
    const hashed = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: { username, password: hashed, name, role },
      select: { id: true, username: true, name: true, role: true, active: true },
    });
    res.status(201).json({ success: true, message: 'User berhasil dibuat', data: user });
  } catch (error) {
    next(error);
  }
};

const update = async (req, res, next) => {
  try {
    const { username, name, role, active, password } = req.body;
    const data = { username, name, role, active };
    if (password) data.password = await bcrypt.hash(password, 10);

    const user = await prisma.user.update({
      where: { id: parseInt(req.params.id) },
      data,
      select: { id: true, username: true, name: true, role: true, active: true },
    });
    res.json({ success: true, message: 'User berhasil diupdate', data: user });
  } catch (error) {
    next(error);
  }
};

const remove = async (req, res, next) => {
  try {
    await prisma.user.update({
      where: { id: parseInt(req.params.id) },
      data: { active: false },
    });
    res.json({ success: true, message: 'User berhasil dinonaktifkan' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAll, getById, create, update, remove };
