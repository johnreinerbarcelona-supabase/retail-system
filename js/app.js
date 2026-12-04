// Replace ROP.getAlerts with a pure calculation so rendering never triggers spurious DB writes
const ROP = {
  calculate(avgDailyDemand, leadTimeDays, safetyStock) {
    return (Number(avgDailyDemand || 0) * Number(leadTimeDays || 0)) + Number(safetyStock || 0);
  },
  getAlerts() {
    const inventory = DB.get('inventory');
    const products = DB.get('products');
    const suppliers = DB.get('suppliers');
    const alerts = [];

    inventory.forEach(inv => {
      const product = products.find(p => Number(p.id) === Number(inv.product_id));
      if (!product || product.status !== 'active') return;
      const supplier = suppliers.find(s => Number(s.id) === Number(product.supplier_id));
      const leadTime = supplier ? Number(supplier.lead_time_days) : 5;
      const rop = Number(inv.reorder_point) || this.calculate(product.avg_daily_demand, leadTime, inv.safety_stock);
      if (Number(inv.quantity_in_stock) <= rop) {
        alerts.push({
          product,
          inventory: inv,
          rop,
          supplier,
          leadTime,
          severity: Number(inv.quantity_in_stock) === 0
            ? 'critical'
            : (Number(inv.quantity_in_stock) <= Number(inv.safety_stock) ? 'high' : 'medium')
        });
      }
    });
    return alerts;
  }
};
