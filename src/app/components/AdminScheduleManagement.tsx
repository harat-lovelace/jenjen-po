import { useState, useEffect } from 'react';
import { Calendar, Clock, Search, Users } from 'lucide-react';

const STATUS_CFG: Record<string, { bg: string; border: string; color: string; label: string }> = {
  pending: { bg: 'bg-background', border: 'border-border', color: 'text-amber-600', label: 'Pending' },
  accepted: { bg: 'bg-green-50', border: 'border-green-200', color: 'text-green-700', label: 'Confirmed' },
  rejected: { bg: 'bg-red-50', border: 'border-red-200', color: 'text-red-700', label: 'Rejected' },
};

export default function AdminScheduleManagement() {
  const [bookings, setBookings] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterDate, setFilterDate] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'accepted' | 'rejected'>('all');

  useEffect(() => { loadBookings(); }, []);

  const loadBookings = () => {
    setBookings(JSON.parse(localStorage.getItem('bookings') || '[]'));
  };

  const updateBookingStatus = (index: number, status: 'accepted' | 'rejected') => {
    const updatedBookings = [...bookings];
    updatedBookings[index] = { ...updatedBookings[index], status };
    localStorage.setItem('bookings', JSON.stringify(updatedBookings));
    loadBookings();
  };

  const filteredBookings = bookings.filter(booking => {
    const matchesSearch =
      !searchTerm ||
      booking.userName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      booking.userEmail?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDate = !filterDate || booking.date === filterDate;
    const matchesStatus = filterStatus === 'all' || (booking.status || 'pending') === filterStatus;
    return matchesSearch && matchesDate && matchesStatus;
  });

  const groupedByDate = filteredBookings.reduce((acc, booking) => {
    if (!acc[booking.date]) acc[booking.date] = [];
    acc[booking.date].push(booking);
    return acc;
  }, {} as Record<string, any[]>);

  const sortedDates = Object.keys(groupedByDate).sort();
  const pendingCount = bookings.filter(b => (b.status || 'pending') === 'pending').length;

  return (
    <div className="min-h-screen bg-background py-8 px-4">
      <div className="max-w-5xl mx-auto space-y-5">

        {/* Header */}
        <div>
          <h1 className="text-xl font-semibold text-foreground">Schedule Management</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {bookings.length} booking{bookings.length !== 1 ? 's' : ''} total
            {pendingCount > 0 && (
              <span className="ml-2 inline-flex items-center px-2 py-0.5 bg-amber-100 text-amber-700 text-xs rounded-full font-medium">
                {pendingCount} pending
              </span>
            )}
          </p>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-48">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
            <input
              type="text"
              placeholder="Search by customer..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-card border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition-colors"
            />
          </div>
          <div className="relative">
            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
            <input
              type="date"
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
              className="pl-10 pr-4 py-2.5 bg-card border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition-colors"
            />
          </div>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as any)}
            className="px-3.5 py-2.5 bg-card border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 text-foreground"
          >
            <option value="all">All statuses</option>
            <option value="pending">Pending</option>
            <option value="accepted">Confirmed</option>
            <option value="rejected">Rejected</option>
          </select>
          {(filterDate || filterStatus !== 'all' || searchTerm) && (
            <button
              onClick={() => { setFilterDate(''); setFilterStatus('all'); setSearchTerm(''); }}
              className="px-3.5 py-2.5 bg-muted text-foreground rounded-xl text-sm hover:bg-slate-200 transition-colors"
            >
              Clear
            </button>
          )}
        </div>

        {/* Summary stats */}
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: 'Total', value: bookings.length, color: 'text-primary' },
            { label: 'Pickup', value: bookings.filter(b => b.serviceType === 'pickup').length, color: 'text-violet-600' },
            { label: 'Drop-off', value: bookings.filter(b => b.serviceType === 'dropoff').length, color: 'text-green-600' },
          ].map(({ label, value, color }) => (
            <div key={label} className="bg-card border border-border rounded-xl p-3.5 text-center shadow-sm">
              <p className={`text-xl font-bold ${color}`}>{value}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{label}</p>
            </div>
          ))}
        </div>

        {/* Schedule by date */}
        {sortedDates.length === 0 ? (
          <div className="bg-card border border-border rounded-2xl p-14 text-center shadow-sm">
            <Calendar className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
            <p className="text-sm text-muted-foreground">No bookings match your filters.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {sortedDates.map((date) => {
              const dayBookings = groupedByDate[date];
              const dayPending = dayBookings.filter(b => (b.status || 'pending') === 'pending').length;
              return (
                <div key={date} className="bg-card border border-border rounded-2xl overflow-hidden shadow-sm">
                  <div className="flex items-center justify-between px-5 py-3.5 bg-muted/40 border-b border-border">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-primary shrink-0" />
                      <span className="text-sm font-semibold text-foreground">
                        {new Date(date + 'T00:00:00').toLocaleDateString('en-US', {
                          weekday: 'long', month: 'long', day: 'numeric', year: 'numeric',
                        })}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Users className="w-3.5 h-3.5" />
                      {dayBookings.length} booking{dayBookings.length !== 1 ? 's' : ''}
                      {dayPending > 0 && (
                        <span className="ml-1 px-2 py-0.5 bg-amber-100 text-amber-700 rounded-full font-medium">
                          {dayPending} pending
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="divide-y divide-border">
                    {dayBookings
                      .sort((a, b) => a.time.localeCompare(b.time))
                      .map((booking, localIdx) => {
                        const bookingIndex = bookings.findIndex(b =>
                          b.date === booking.date &&
                          b.time === booking.time &&
                          b.userName === booking.userName &&
                          b.userEmail === booking.userEmail
                        );
                        const status = booking.status || 'pending';
                        const cfg = STATUS_CFG[status] || STATUS_CFG.pending;

                        return (
                          <div
                            key={localIdx}
                            className={`px-5 py-4 flex items-center justify-between gap-4 ${cfg.bg} transition-colors`}
                          >
                            {/* Left: customer info */}
                            <div className="flex items-center gap-3 min-w-0">
                              <div className={`px-2.5 py-1.5 rounded-lg bg-card border ${cfg.border} shrink-0`}>
                                <p className="font-bold text-sm text-foreground font-mono">{booking.time}</p>
                              </div>
                              <div className="min-w-0">
                                <p className="text-sm font-medium text-foreground truncate">
                                  {booking.userName || 'Guest'}
                                </p>
                                <p className="text-xs text-muted-foreground truncate">
                                  {booking.userEmail || 'No email'} · <span className="capitalize">{booking.serviceType}</span>
                                </p>
                              </div>
                            </div>

                            {/* Right: status + actions */}
                            <div className="flex items-center gap-2 shrink-0">
                              {status === 'pending' ? (
                                <>
                                  <button
                                    onClick={() => updateBookingStatus(bookingIndex, 'accepted')}
                                    className="px-3.5 py-1.5 bg-green-600 text-white rounded-lg text-xs font-medium hover:bg-green-700 transition-colors"
                                  >
                                    Accept
                                  </button>
                                  <button
                                    onClick={() => updateBookingStatus(bookingIndex, 'rejected')}
                                    className="px-3.5 py-1.5 bg-red-600 text-white rounded-lg text-xs font-medium hover:bg-red-700 transition-colors"
                                  >
                                    Reject
                                  </button>
                                </>
                              ) : (
                                <span className={`px-3 py-1.5 rounded-lg text-xs font-medium border ${cfg.bg} ${cfg.border} ${cfg.color}`}>
                                  {cfg.label}
                                </span>
                              )}
                            </div>
                          </div>
                        );
                      })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
