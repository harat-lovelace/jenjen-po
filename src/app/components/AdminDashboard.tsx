import { useState, useEffect } from 'react';
import { Link } from 'react-router';
import { Package, Clock, CheckCircle2, Calendar, Users, ArrowRight, AlertCircle } from 'lucide-react';

export default function AdminDashboard() {
  const [orders, setOrders] = useState<any[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);
  const [customers, setCustomers] = useState<any[]>([]);

  useEffect(() => { loadData(); }, []);

  const loadData = () => {
    setOrders(JSON.parse(localStorage.getItem('orders') || '[]'));
    setBookings(JSON.parse(localStorage.getItem('bookings') || '[]'));
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    setCustomers(users.filter((u: any) => u.role === 'customer'));
  };

  const totalOrders = orders.length;
  const inProgress = orders.filter(o => !['Ready for Pickup'].includes(o.status)).length;
  const readyForPickup = orders.filter(o => o.status === 'Ready for Pickup').length;
  const pendingBookings = bookings.filter(b => b.status === 'pending').length;

  const STATUS_COLOR: Record<string, string> = {
    'Received': 'bg-blue-50 text-blue-700',
    'Washing': 'bg-violet-50 text-violet-700',
    'Drying': 'bg-amber-50 text-amber-700',
    'Folding': 'bg-orange-50 text-orange-700',
    'Ready for Pickup': 'bg-green-50 text-green-700',
  };

  return (
    <div className="min-h-screen bg-background py-8 px-4">
      <div className="max-w-5xl mx-auto space-y-6">

        {/* Header */}
        <div>
          <h1 className="text-xl font-semibold text-foreground">Admin Overview</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Mr. Laba-Laba Laundry Services</p>
        </div>

        {/* Pending bookings alert — only shown when there are pending items */}
        {pendingBookings > 0 && (
          <Link
            to="/admin/schedule"
            className="flex items-center gap-3 bg-amber-50 border border-amber-200 rounded-2xl px-5 py-4 hover:bg-amber-100 transition-colors"
          >
            <AlertCircle className="w-5 h-5 text-amber-600 shrink-0" />
            <div className="flex-1">
              <p className="text-sm font-semibold text-amber-900">
                {pendingBookings} pending booking{pendingBookings > 1 ? 's' : ''} need your review
              </p>
              <p className="text-xs text-amber-700">Tap to manage schedules</p>
            </div>
            <ArrowRight className="w-4 h-4 text-amber-600 shrink-0" />
          </Link>
        )}

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: 'Total orders', value: totalOrders, icon: Package, color: 'text-primary', bg: 'bg-secondary' },
            { label: 'In progress', value: inProgress, icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50' },
            { label: 'Ready for pickup', value: readyForPickup, icon: CheckCircle2, color: 'text-green-600', bg: 'bg-green-50' },
            { label: 'Customers', value: customers.length, icon: Users, color: 'text-violet-600', bg: 'bg-violet-50' },
          ].map(({ label, value, icon: Icon, color, bg }) => (
            <div key={label} className="bg-card border border-border rounded-2xl p-4 shadow-sm">
              <div className={`inline-flex p-2 rounded-lg ${bg} mb-3`}>
                <Icon className={`w-4 h-4 ${color}`} />
              </div>
              <p className={`text-2xl font-bold ${color}`}>{value}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{label}</p>
            </div>
          ))}
        </div>

        {/* Quick actions */}
        <div className="grid md:grid-cols-2 gap-4">
          <Link
            to="/admin/orders"
            className="bg-card border border-border rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow group flex items-center gap-4"
          >
            <div className="bg-secondary text-primary p-3 rounded-xl group-hover:bg-primary group-hover:text-white transition-colors shrink-0">
              <Package className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-foreground">Manage Orders</p>
              <p className="text-xs text-muted-foreground mt-0.5">
                {totalOrders} total · {inProgress} active
              </p>
            </div>
            <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors shrink-0" />
          </Link>

          <Link
            to="/admin/schedule"
            className="bg-card border border-border rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow group flex items-center gap-4"
          >
            <div className="bg-violet-50 text-violet-600 p-3 rounded-xl group-hover:bg-violet-600 group-hover:text-white transition-colors shrink-0">
              <Calendar className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-foreground">Manage Schedules</p>
              <p className="text-xs text-muted-foreground mt-0.5">
                {bookings.length} total · {pendingBookings} pending
              </p>
            </div>
            <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors shrink-0" />
          </Link>
        </div>

        {/* Recent orders */}
        {orders.length > 0 && (
          <div className="bg-card border border-border rounded-2xl overflow-hidden shadow-sm">
            <div className="flex items-center justify-between px-6 py-4 border-b border-border">
              <h2 className="font-semibold text-foreground text-sm">Recent Orders</h2>
              <Link to="/admin/orders" className="text-xs text-primary hover:underline">
                View all
              </Link>
            </div>
            <div className="divide-y divide-border">
              {orders.slice(-5).reverse().map((order) => (
                <div key={order.id} className="px-6 py-3.5 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="font-mono text-sm font-semibold text-primary shrink-0">{order.id}</span>
                    <span className="text-sm text-foreground truncate">{order.customerName}</span>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-xs text-muted-foreground">{order.weight} kg</span>
                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${STATUS_COLOR[order.status] || 'bg-muted text-muted-foreground'}`}>
                      {order.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
