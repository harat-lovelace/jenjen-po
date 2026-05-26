import { useState, useEffect } from 'react';
import { Link } from 'react-router';
import { useAuth } from './AuthContext';
import {
  Package, Calendar, Bell, Clock, CheckCircle2, Droplets, Wind,
  FoldVertical, Plus, X, ArrowRight, Search
} from 'lucide-react';

const STATUS_CONFIG: Record<string, { color: string; bg: string; icon: typeof Package; desc: string }> = {
  'Received': {
    color: 'text-blue-700', bg: 'bg-blue-50',
    icon: Package, desc: 'Your order has been received and is queued for processing.'
  },
  'Washing': {
    color: 'text-violet-700', bg: 'bg-violet-50',
    icon: Droplets, desc: 'Your laundry is currently being washed.'
  },
  'Drying': {
    color: 'text-amber-700', bg: 'bg-amber-50',
    icon: Wind, desc: 'Freshly washed and now drying.'
  },
  'Folding': {
    color: 'text-orange-700', bg: 'bg-orange-50',
    icon: FoldVertical, desc: 'Almost done — being folded and packed neatly.'
  },
  'Ready for Pickup': {
    color: 'text-green-700', bg: 'bg-green-50',
    icon: CheckCircle2, desc: 'Your laundry is ready! Come pick it up anytime.'
  },
};

const BOOKING_STATUS_CONFIG: Record<string, { color: string; bg: string; border: string; label: string }> = {
  pending: { color: 'text-amber-700', bg: 'bg-amber-50', border: 'border-amber-200', label: 'Pending' },
  accepted: { color: 'text-green-700', bg: 'bg-green-50', border: 'border-green-200', label: 'Confirmed' },
  rejected: { color: 'text-red-700', bg: 'bg-red-50', border: 'border-red-200', label: 'Rejected' },
};

export default function CustomerDashboard() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<any[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);

  useEffect(() => { loadCustomerData(); }, [user]);

  const loadCustomerData = () => {
    const allOrders = JSON.parse(localStorage.getItem('orders') || '[]');
    const allBookings = JSON.parse(localStorage.getItem('bookings') || '[]');
    const userOrders = allOrders.filter((o: any) => o.userId === user?.id);
    const userBookings = allBookings.filter((b: any) => b.userId === user?.id);
    setOrders(userOrders);
    setBookings(userBookings);
    setNotifications(userOrders.filter((o: any) => o.status === 'Ready for Pickup' && !o.notificationRead));
  };

  const dismissNotification = (orderId: string) => {
    const allOrders = JSON.parse(localStorage.getItem('orders') || '[]');
    localStorage.setItem('orders', JSON.stringify(
      allOrders.map((o: any) => o.id === orderId ? { ...o, notificationRead: true } : o)
    ));
    loadCustomerData();
  };

  const activeOrders = orders.filter(o => o.status !== 'Ready for Pickup');
  const readyOrders = orders.filter(o => o.status === 'Ready for Pickup');

  return (
    <div className="min-h-screen bg-background py-8 px-4">
      <div className="max-w-5xl mx-auto space-y-6">

        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-foreground">
              Hello, {user?.name?.split(' ')[0]}
            </h1>
            <p className="text-sm text-muted-foreground mt-0.5">
              {activeOrders.length > 0
                ? `${activeOrders.length} order${activeOrders.length > 1 ? 's' : ''} in progress`
                : 'No active orders'}
            </p>
          </div>
          <Link
            to="/order"
            className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2.5 rounded-xl text-sm font-medium hover:bg-blue-700 transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" />
            New order
          </Link>
        </div>

        {/* Notifications — shown only when relevant */}
        {notifications.map((order) => (
          <div
            key={order.id}
            className="flex items-start gap-3 bg-green-50 border border-green-200 rounded-2xl p-4"
          >
            <div className="bg-green-500 text-white p-2 rounded-lg shrink-0">
              <Bell className="w-4 h-4" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-green-900">Your laundry is ready!</p>
              <p className="text-sm text-green-700 mt-0.5">
                Order <span className="font-mono font-bold">{order.id}</span> is ready for pickup.
              </p>
            </div>
            <button
              onClick={() => dismissNotification(order.id)}
              className="text-green-600 hover:text-green-900 transition-colors shrink-0"
              aria-label="Dismiss"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ))}

        {/* Stats — minimal, only show non-trivial info */}
        {orders.length > 0 && (
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: 'Active', value: activeOrders.length, color: 'text-primary' },
              { label: 'Ready', value: readyOrders.length, color: 'text-green-600' },
              { label: 'Scheduled', value: bookings.length, color: 'text-violet-600' },
            ].map(({ label, value, color }) => (
              <div key={label} className="bg-card border border-border rounded-xl p-4 text-center">
                <p className={`text-2xl font-bold ${color}`}>{value}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{label}</p>
              </div>
            ))}
          </div>
        )}

        {/* Quick Actions Navigation Cards */}
        <div className="grid sm:grid-cols-3 gap-4 pt-2">
          <Link
            to="/order"
            className="bg-card border border-border rounded-2xl p-5 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 group flex flex-col justify-between h-44 shadow-sm"
          >
            <div className="bg-blue-50 text-blue-600 p-3 rounded-xl w-fit group-hover:bg-blue-600 group-hover:text-white transition-colors duration-300">
              <Plus className="w-5 h-5" />
            </div>
            <div>
              <p className="font-semibold text-foreground text-sm flex items-center gap-1.5">
                New Order
                <ArrowRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
              </p>
              <p className="text-xs text-muted-foreground mt-1 leading-relaxed">Place a new laundry request in seconds.</p>
            </div>
          </Link>

          <Link
            to="/schedule"
            className="bg-card border border-border rounded-2xl p-5 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 group flex flex-col justify-between h-44 shadow-sm"
          >
            <div className="bg-violet-50 text-violet-600 p-3 rounded-xl w-fit group-hover:bg-violet-600 group-hover:text-white transition-colors duration-300">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <p className="font-semibold text-foreground text-sm flex items-center gap-1.5">
                Book &amp; View Schedules
                <ArrowRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
              </p>
              <p className="text-xs text-muted-foreground mt-1 leading-relaxed">Schedule a pickup or drop-off time slot and view historical bookings.</p>
            </div>
          </Link>

          <Link
            to="/track"
            className="bg-card border border-border rounded-2xl p-5 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 group flex flex-col justify-between h-44 shadow-sm"
          >
            <div className="bg-amber-50 text-amber-600 p-3 rounded-xl w-fit group-hover:bg-amber-600 group-hover:text-white transition-colors duration-300">
              <Search className="w-5 h-5" />
            </div>
            <div>
              <p className="font-semibold text-foreground text-sm flex items-center gap-1.5">
                Track Order by Name
                <ArrowRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
              </p>
              <p className="text-xs text-muted-foreground mt-1 leading-relaxed">Check laundry progress by searching with your customer name.</p>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
