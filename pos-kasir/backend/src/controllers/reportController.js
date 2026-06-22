const { PrismaClient } = require('@prisma/client');
const XLSX = require('xlsx');
const prisma = new PrismaClient();

const buildDateRange = (startDate, endDate) => {
  const range = {};
  if (startDate) range.gte = new Date(startDate);
  if (endDate) {
    const end = new Date(endDate);
    end.setHours(23, 59, 59, 999);
    range.lte = end;
  }
  return range;
};

const getDaily = async (req, res, next) => {
  try {
    const { date, startDate, endDate } = req.query;

    // If single date provided
    const start = date ? new Date(date) : startDate ? new Date(startDate) : new Date();
    const end   = date ? new Date(date) : endDate   ? new Date(endDate)   : new Date();

    if (date) {
      start.setHours(0, 0, 0, 0);
      end.setHours(23, 59, 59, 999);
    } else {
      start.setHours(0, 0, 0, 0);
      end.setHours(23, 59, 59, 999);
    }

    const where = {
      createdAt: { gte: start, lte: end },
      status: 'COMPLETED',
    };

    const [transactions, totalCount] = await Promise.all([
      prisma.transaction.findMany({
        where,
        include: {
          items: { include: { product: { include: { category: true } } } },
          user: { select: { id: true, name: true } },
        },
        orderBy: { createdAt: 'asc' },
      }),
      prisma.transaction.count({ where }),
    ]);

    // Aggregate
    const totalOmset     = transactions.reduce((sum, t) => sum + t.total, 0);
    const totalCash      = transactions.filter(t => t.paymentMethod === 'CASH').reduce((sum, t) => sum + t.total, 0);
    const totalQris      = transactions.filter(t => t.paymentMethod === 'QRIS').reduce((sum, t) => sum + t.total, 0);
    const totalTransfer  = transactions.filter(t => t.paymentMethod === 'TRANSFER').reduce((sum, t) => sum + t.total, 0);

    // Top products
    const productMap = {};
    transactions.forEach(t => {
      t.items.forEach(item => {
        const key = `${item.productId}-${item.size}`;
        if (!productMap[key]) {
          productMap[key] = {
            productId: item.productId,
            productName: item.productName,
            size: item.size,
            totalQty: 0,
            totalRevenue: 0,
          };
        }
        productMap[key].totalQty      += item.qty;
        productMap[key].totalRevenue  += item.subtotal;
      });
    });

    const topProducts = Object.values(productMap)
      .sort((a, b) => b.totalQty - a.totalQty)
      .slice(0, 10);

    res.json({
      success: true,
      data: {
        period: { start, end },
        totalTransactions: totalCount,
        totalOmset,
        totalCash,
        totalQris,
        totalTransfer,
        topProducts,
        transactions,
      },
    });
  } catch (error) {
    next(error);
  }
};

const getMonthly = async (req, res, next) => {
  try {
    const { month, year } = req.query;
    const now = new Date();
    const m = parseInt(month) || now.getMonth() + 1;
    const y = parseInt(year)  || now.getFullYear();

    const start = new Date(y, m - 1, 1);
    const end   = new Date(y, m, 0, 23, 59, 59, 999);

    const where = { createdAt: { gte: start, lte: end }, status: 'COMPLETED' };

    const transactions = await prisma.transaction.findMany({
      where,
      include: {
        items: { include: { product: { include: { category: true } } } },
        user: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: 'asc' },
    });

    // Daily aggregation for chart
    const dailyMap = {};
    transactions.forEach(t => {
      const day = t.createdAt.toISOString().split('T')[0];
      if (!dailyMap[day]) dailyMap[day] = { date: day, total: 0, count: 0 };
      dailyMap[day].total += t.total;
      dailyMap[day].count += 1;
    });

    // Hour aggregation (busy hours)
    const hourMap = {};
    transactions.forEach(t => {
      const hour = t.createdAt.getHours();
      if (!hourMap[hour]) hourMap[hour] = { hour, count: 0, total: 0 };
      hourMap[hour].count += 1;
      hourMap[hour].total += t.total;
    });

    // Payment method breakdown
    const paymentBreakdown = {
      CASH:     transactions.filter(t => t.paymentMethod === 'CASH').reduce((s, t) => s + t.total, 0),
      QRIS:     transactions.filter(t => t.paymentMethod === 'QRIS').reduce((s, t) => s + t.total, 0),
      TRANSFER: transactions.filter(t => t.paymentMethod === 'TRANSFER').reduce((s, t) => s + t.total, 0),
    };

    // Top products
    const productMap = {};
    transactions.forEach(t => {
      t.items.forEach(item => {
        if (!productMap[item.productId]) {
          productMap[item.productId] = { productId: item.productId, productName: item.productName, totalQty: 0, totalRevenue: 0 };
        }
        productMap[item.productId].totalQty     += item.qty;
        productMap[item.productId].totalRevenue += item.subtotal;
      });
    });
    const topProducts = Object.values(productMap).sort((a, b) => b.totalQty - a.totalQty).slice(0, 10);

    res.json({
      success: true,
      data: {
        period: { month: m, year: y, start, end },
        totalTransactions: transactions.length,
        totalOmset: transactions.reduce((s, t) => s + t.total, 0),
        dailyChart: Object.values(dailyMap).sort((a, b) => a.date.localeCompare(b.date)),
        hourChart: Object.values(hourMap).sort((a, b) => a.hour - b.hour),
        paymentBreakdown,
        topProducts,
      },
    });
  } catch (error) {
    next(error);
  }
};

const getDashboard = async (req, res, next) => {
  try {
    const now   = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    const [todayTx, monthTx, last30Days, paymentBreakdown] = await Promise.all([
      prisma.transaction.findMany({
        where: { createdAt: { gte: today }, status: 'COMPLETED' },
        select: { total: true },
      }),
      prisma.transaction.findMany({
        where: { createdAt: { gte: monthStart }, status: 'COMPLETED' },
        select: { total: true },
      }),
      // Last 30 days chart
      prisma.transaction.findMany({
        where: {
          createdAt: { gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) },
          status: 'COMPLETED',
        },
        select: { total: true, createdAt: true, paymentMethod: true },
        orderBy: { createdAt: 'asc' },
      }),
      // Payment breakdown this month
      prisma.transaction.groupBy({
        by: ['paymentMethod'],
        where: { createdAt: { gte: monthStart }, status: 'COMPLETED' },
        _sum: { total: true },
        _count: true,
      }),
    ]);

    // Top 10 products
    const productItems = await prisma.transactionItem.findMany({
      where: { transaction: { createdAt: { gte: monthStart }, status: 'COMPLETED' } },
      select: { productName: true, qty: true, subtotal: true },
    });
    const productMap = {};
    productItems.forEach(item => {
      if (!productMap[item.productName]) productMap[item.productName] = { name: item.productName, qty: 0, revenue: 0 };
      productMap[item.productName].qty += item.qty;
      productMap[item.productName].revenue += item.subtotal;
    });
    const top10 = Object.values(productMap).sort((a, b) => b.qty - a.qty).slice(0, 10);

    // 30-day chart
    const chartMap = {};
    last30Days.forEach(t => {
      const day = t.createdAt.toISOString().split('T')[0];
      if (!chartMap[day]) chartMap[day] = { date: day, total: 0, count: 0 };
      chartMap[day].total += t.total;
      chartMap[day].count += 1;
    });

    res.json({
      success: true,
      data: {
        omsetHariIni:   todayTx.reduce((s, t) => s + t.total, 0),
        omsetBulanIni:  monthTx.reduce((s, t) => s + t.total, 0),
        totalTransaksiHariIni:  todayTx.length,
        totalTransaksiBulanIni: monthTx.length,
        chart30Days:    Object.values(chartMap).sort((a, b) => a.date.localeCompare(b.date)),
        paymentBreakdown,
        top10Products:  top10,
      },
    });
  } catch (error) {
    next(error);
  }
};

const exportDaily = async (req, res, next) => {
  try {
    const { date } = req.query;
    const start = date ? new Date(date) : new Date();
    start.setHours(0, 0, 0, 0);
    const end = date ? new Date(date) : new Date();
    end.setHours(23, 59, 59, 999);

    const transactions = await prisma.transaction.findMany({
      where: { createdAt: { gte: start, lte: end }, status: 'COMPLETED' },
      include: { items: true, user: { select: { name: true } } },
      orderBy: { createdAt: 'asc' },
    });

    const rows = [];
    transactions.forEach(t => {
      t.items.forEach(item => {
        rows.push({
          'No. Transaksi': t.id,
          'Tanggal': t.createdAt.toLocaleString('id-ID'),
          'Kasir': t.user.name,
          'Produk': item.productName,
          'Ukuran': item.size,
          'Qty': item.qty,
          'Harga': item.price,
          'Subtotal': item.subtotal,
          'Total': t.total,
          'Metode Bayar': t.paymentMethod,
          'Status': t.status,
        });
      });
    });

    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Laporan Harian');
    const buffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });

    res.setHeader('Content-Disposition', `attachment; filename=laporan-harian-${date || 'hari-ini'}.xlsx`);
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.send(buffer);
  } catch (error) {
    next(error);
  }
};

module.exports = { getDaily, getMonthly, getDashboard, exportDaily };
