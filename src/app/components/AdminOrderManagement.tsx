import { useState, useEffect } from 'react';
import { Plus, Search, ArrowRight, HelpCircle, Trash2, XCircle } from 'lucide-react';

const InfoTip = ({ text }: { text: string }) => (
  <span className="group relative inline-flex items-center ml-1">
    <HelpCircle className="h-3.5 w-3.5 text-muted-foreground cursor-help" />
    <span className="invisible group-hover:visible absolute bottom-5 left-1/2 -translate-x-1/2 z-50 w-56 rounded-xl bg-foreground px-3 py-2 text-xs leading-relaxed text-background shadow-xl text-center">
      {text}
      <span className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-foreground" />
    </span>
  </span>
);

const STATUS_ORDER = ['Received', 'Washing', 'Drying', 'Folding', 'Ready for Pickup'];

const STATUS_COLOR: Record<string, string> = {
  'Received': 'bg-blue-50 text-blue-700',
  'Washing': 'bg-violet-50 text-violet-700',
  'Drying': 'bg-amber-50 text-amber-700',
  'Folding': 'bg-orange-50 text-orange-700',
  'Ready for Pickup': 'bg-green-50 text-green-700',
};

const NEXT_STATUS: Record<string, string | null> = {
  'Received': 'Washing',
  'Washing': 'Drying',
  'Drying': 'Folding',
  'Folding': 'Ready for Pickup',
  'Ready for Pickup': null,
};

export default function AdminOrderManagement() {
  const [orders, setOrders] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showCreateOrder, setShowCreateOrder] = useState(false);
  const [newOrder, setNewOrder] = useState({
    customerName: '',
    contactNumber: '',
    laundryType: 'wash-fold',
    weight: '',
    specialInstructions: '',
  });

  useEffect(() => { loadOrders(); }, []);

  const loadOrders = () => {
    setOrders(JSON.parse(localStorage.getItem('orders') || '[]'));
  };

  const generateOrderId = () => {
    const orderCount = parseInt(localStorage.getItem('orderCount') || '0') + 1;
    localStorage.setItem('orderCount', orderCount.toString());
    return `LDY-${orderCount.toString().padStart(4, '0')}`;
  };

  const handleCreateOrder = (e: React.FormEvent) => {
    e.preventDefault();
    const newOrderId = generateOrderId();
    const orders = JSON.parse(localStorage.getItem('orders') || '[]');
    orders.push({
      id: newOrderId,
      ...newOrder,
      userId: 'admin-created',
      status: 'Received',
      createdAt: new Date().toISOString(),
      estimatedPickup: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toLocaleDateString(),
      notificationRead: false,
    });
    localStorage.setItem('orders', JSON.stringify(orders));
    setNewOrder({ customerName: '', contactNumber: '', laundryType: 'wash-fold', weight: '', specialInstructions: '' });
    setShowCreateOrder(false);
    loadOrders();
  };

  const updateOrderStatus = (orderId: string, newStatus: string) => {
    const updatedOrders = orders.map(order =>
      order.id === orderId ? { ...order, status: newStatus } : order
    );
    localStorage.setItem('orders', JSON.stringify(updatedOrders));
    setOrders(updatedOrders);
  };

  const advanceStatus = (orderId: string, currentStatus: string) => {
    const next = NEXT_STATUS[currentStatus];
    if (next) updateOrderStatus(orderId, next);
  };

  const handleDeleteOrder = (orderId: string) => {
    if (window.confirm(`Are you sure you want to permanently delete completed order ${orderId}?`)) {
      const allOrders = JSON.parse(localStorage.getItem('orders') || '[]');
      const updatedOrders = allOrders.filter((o: any) => o.id !== orderId);
      localStorage.setItem('orders', JSON.stringify(updatedOrders));
      setOrders(updatedOrders);
    }
  };

  const handleCancelOrder = (orderId: string) => {
    if (window.confirm(`Are you sure you want to cancel order ${orderId}? This will remove it from the system.`)) {
      const allOrders = JSON.parse(localStorage.getItem('orders') || '[]');
      const updatedOrders = allOrders.filter((o: any) => o.id !== orderId);
      localStorage.setItem('orders', JSON.stringify(updatedOrders));
      setOrders(updatedOrders);
    }
  };

  const filteredOrders = orders.filter(order =>
    order.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    order.customerName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-background py-8 px-4">
      <div className="max-w-6xl mx-auto space-y-5">

        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold text-foreground">Order Management</h1>
            <p className="text-sm text-muted-foreground mt-0.5">
              {orders.length} order{orders.length !== 1 ? 's' : ''} total
            </p>
          </div>
          <button
            onClick={() => setShowCreateOrder(true)}
            className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2.5 rounded-xl text-sm font-medium hover:bg-blue-700 transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" />
            Create order
          </button>
        </div>

        {/* Search */}
        <div className="relative max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
          <input
            type="text"
            placeholder="Search by ID or customer..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-card border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition-colors"
          />
        </div>

        {/* Orders table */}
        <div className="bg-card border border-border rounded-2xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/50">
                  <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                    Order ID
                    <InfoTip text="IDs are formatted as LDY-XXXX and are auto-generated when an order is created." />
                  </th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Customer</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide hidden md:table-cell">Service</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide hidden md:table-cell">Weight</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Status</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                    Advance
                    <InfoTip text="Click '→ Next' to move the order to the next stage. Or use the dropdown to set any status." />
                  </th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Actions</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide hidden lg:table-cell">Est. Pickup</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="text-center py-14 text-sm text-muted-foreground">
                      {searchTerm ? 'No orders match your search.' : 'No orders yet.'}
                    </td>
                  </tr>
                ) : (
                  filteredOrders.map((order) => {
                    const next = NEXT_STATUS[order.status];
                    return (
                      <tr key={order.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                        <td className="px-5 py-3.5">
                          <span className="font-mono font-semibold text-primary">{order.id}</span>
                        </td>
                        <td className="px-5 py-3.5">
                          <p className="font-medium text-foreground">{order.customerName}</p>
                          <p className="text-xs text-muted-foreground">{order.contactNumber}</p>
                        </td>
                        <td className="px-5 py-3.5 hidden md:table-cell text-foreground capitalize">
                          {order.laundryType.replace('-', ' ')}
                        </td>
                        <td className="px-5 py-3.5 hidden md:table-cell text-foreground">
                          {order.weight} kg
                        </td>
                        <td className="px-5 py-3.5">
                          <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${STATUS_COLOR[order.status] || 'bg-muted text-muted-foreground'}`}>
                            {order.status}
                          </span>
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-2">
                            {/* One-click advance — efficiency shortcut */}
                            {next && (
                              <button
                                onClick={() => advanceStatus(order.id, order.status)}
                                title={`Advance to ${next}`}
                                className="inline-flex items-center gap-1 px-3 py-1.5 bg-primary text-primary-foreground text-xs rounded-lg hover:bg-blue-700 transition-colors font-medium shrink-0"
                              >
                                <ArrowRight className="w-3 h-3" />
                                {next}
                              </button>
                            )}
                            {/* Dropdown for setting any status */}
                            <select
                              value={order.status}
                              onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                              className="px-2.5 py-1.5 bg-input-background border border-border rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-primary/40 text-foreground"
                              title="Set any status"
                            >
                              {STATUS_ORDER.map(s => (
                                <option key={s} value={s}>{s}</option>
                              ))}
                            </select>
                          </div>
                        </td>
                        <td className="px-5 py-3.5">
                          {order.status === 'Ready for Pickup' ? (
                            <button
                              onClick={() => handleDeleteOrder(order.id)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-red-50 text-red-600 hover:bg-red-600 hover:text-white rounded-lg text-xs font-semibold transition-colors shrink-0"
                              title="Delete completed order"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              Delete
                            </button>
                          ) : (
                            <button
                              onClick={() => handleCancelOrder(order.id)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-50 text-amber-700 hover:bg-amber-600 hover:text-white rounded-lg text-xs font-semibold transition-colors shrink-0"
                              title="Cancel active order"
                            >
                              <XCircle className="w-3.5 h-3.5" />
                              Cancel
                            </button>
                          )}
                        </td>
                        <td className="px-5 py-3.5 hidden lg:table-cell text-muted-foreground text-xs">
                          {order.estimatedPickup}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Create Order Modal */}
      {showCreateOrder && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="bg-card rounded-2xl border border-border p-7 max-w-md w-full shadow-2xl max-h-[90vh] overflow-y-auto">
            <h2 className="text-lg font-semibold text-foreground mb-5">Create Order</h2>
            <form onSubmit={handleCreateOrder} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5">Customer name</label>
                <input
                  type="text"
                  required
                  autoFocus
                  value={newOrder.customerName}
                  onChange={(e) => setNewOrder({ ...newOrder, customerName: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-input-background border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5">Contact number</label>
                <input
                  type="tel"
                  required
                  value={newOrder.contactNumber}
                  onChange={(e) => setNewOrder({ ...newOrder, contactNumber: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-input-background border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5">Service type</label>
                <select
                  value={newOrder.laundryType}
                  onChange={(e) => setNewOrder({ ...newOrder, laundryType: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-input-background border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                >
                  <option value="wash-fold">Wash & Fold</option>
                  <option value="dry-clean">Dry Clean</option>
                  <option value="express">Express Service</option>
                  <option value="delicate">Delicate Items</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5">Weight (kg)</label>
                <input
                  type="number"
                  required
                  min="0.5"
                  step="0.5"
                  value={newOrder.weight}
                  onChange={(e) => setNewOrder({ ...newOrder, weight: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-input-background border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                  placeholder="e.g. 4.5"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5">
                  Special instructions <span className="text-muted-foreground font-normal">(optional)</span>
                </label>
                <textarea
                  rows={2}
                  value={newOrder.specialInstructions}
                  onChange={(e) => setNewOrder({ ...newOrder, specialInstructions: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-input-background border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 resize-none"
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  className="flex-1 bg-primary text-primary-foreground py-2.5 rounded-xl text-sm font-medium hover:bg-blue-700 transition-colors"
                >
                  Create order
                </button>
                <button
                  type="button"
                  onClick={() => setShowCreateOrder(false)}
                  className="flex-1 bg-muted text-foreground py-2.5 rounded-xl text-sm font-medium hover:bg-slate-200 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
