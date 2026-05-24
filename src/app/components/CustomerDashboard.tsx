import { useState, useEffect } from 'react';
import { Link } from 'react-router';
import { useAuth } from './AuthContext';
import {
  Package, Calendar, Bell, Clock, CheckCircle2, Droplets, Wind,
  FoldVertical, Plus, X, ArrowRight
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

        {/* Orders */}
        <div className="bg-card border border-border rounded-2xl overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-border">
            <h2 className="font-semibold text-foreground">My Orders</h2>
            <Link to="/track" className="text-xs text-primary hover:underline flex items-center gap-1">
              Track <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          {orders.length === 0 ? (
            <div className="text-center py-14 px-6">
              <Package className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
              <p className="text-sm text-muted-foreground mb-4">No orders yet.</p>
              <Link
                to="/order"
                className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-5 py-2.5 rounded-xl text-sm font-medium hover:bg-blue-700 transition-colors"
              >
                Place your first order
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {orders.map((order) => {
                const cfg = STATUS_CONFIG[order.status] || STATUS_CONFIG['Received'];
                const StatusIcon = cfg.icon;
                return (
                  <div key={order.id} className="px-6 py-4 hover:bg-muted/30 transition-colors">
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-mono text-sm font-semibold text-primary">{order.id}</span>
                          <span className="text-xs text-muted-foreground">
                            · {new Date(order.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <div className="flex items-center gap-3 text-sm text-muted-foreground">
                          <span className="capitalize">{order.laundryType.replace('-', ' ')}</span>
                          <span>·</span>
                          <span>{order.weight} kg</span>
                          <span>·</span>
                          <span>Est. {order.estimatedPickup}</span>
                        </div>
                      </div>
                      {/* Status badge with description on hover */}
                      <div className="group relative shrink-0">
                        <span
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium cursor-default ${cfg.bg} ${cfg.color}`}
                        >
                          <StatusIcon className="w-3.5 h-3.5" />
                          {order.status}
                        </span>
                        {/* Contextual status description — shown on hover */}
                        <div className="invisible group-hover:visible absolute right-0 top-8 z-10 w-56 bg-foreground text-background text-xs rounded-xl p-2.5 shadow-xl leading-relaxed">
                          {cfg.desc}
                          <div className="absolute bottom-full right-4 border-4 border-transparent border-b-foreground" />
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Scheduled Pickups */}
        <div className="bg-card border border-border rounded-2xl overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-border">
            <h2 className="font-semibold text-foreground">Scheduled Pickups</h2>
            <Link to="/schedule" className="text-xs text-primary hover:underline flex items-center gap-1">
              Schedule <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          {bookings.length === 0 ? (
            <div className="text-center py-12 px-6">
              <Calendar className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
              <p className="text-sm text-muted-foreground mb-4">No scheduled pickups.</p>
              <Link
                to="/schedule"
                className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-5 py-2.5 rounded-xl text-sm font-medium hover:bg-blue-700 transition-colors"
              >
                Book a slot
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {bookings.map((booking, i) => {
                const st = booking.status || 'pending';
                const stCfg = BOOKING_STATUS_CONFIG[st] || BOOKING_STATUS_CONFIG.pending;
                return (
                  <div key={i} className="px-6 py-4 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className={`p-2 rounded-lg shrink-0 ${stCfg.bg}`}>
                        <Calendar className={`w-4 h-4 ${stCfg.color}`} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-foreground">
                          {new Date(booking.date).toLocaleDateString('en-US', {
                            weekday: 'short', month: 'short', day: 'numeric'
                          })}
                        </p>
                        <p className="text-xs text-muted-foreground capitalize">
                          {booking.serviceType}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="flex items-center gap-1 text-sm font-medium text-foreground">
                        <Clock className="w-3.5 h-3.5 text-muted-foreground" />
                        {booking.time}
                      </span>
                      <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${stCfg.bg} ${stCfg.color}`}>
                        {stCfg.label}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
