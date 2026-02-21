import React, { useState, useMemo } from 'react';
import { IndianRupee, ShoppingBag, Calendar, Printer, Eye, Download, Upload, Filter, X } from 'lucide-react';
import { Order, OrderStatus } from '../types';
import * as XLSX from 'xlsx';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

interface StatsProps {
  orders: Order[];
  onReprint: (order: Order) => void;
  onView: (order: Order) => void;
  onImport: (newOrders: Order[]) => void;
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

export const Statistics: React.FC<StatsProps> = ({ orders, onReprint, onView, onImport }) => {
  const [activeTab, setActiveTab] = useState<'DASHBOARD' | 'HISTORY' | 'ANALYTICS'>('DASHBOARD');
  const [dateRange, setDateRange] = useState<{ start: string; end: string }>({
    start: new Date().toISOString().split('T')[0],
    end: new Date().toISOString().split('T')[0]
  });
  const [statusFilter, setStatusFilter] = useState<OrderStatus | 'ALL'>('ALL');
  const [importPreview, setImportPreview] = useState<Order[] | null>(null);

  // --- DERIVED DATA ---
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const todayOrders = useMemo(() => orders.filter(o => o.timestamp >= today.getTime() && o.status !== OrderStatus.CANCELLED), [orders, today]);
  const todayRevenue = todayOrders.reduce((acc, curr) => acc + curr.total, 0);

  const filteredHistory = useMemo(() => {
    const start = new Date(dateRange.start).setHours(0, 0, 0, 0);
    const end = new Date(dateRange.end).setHours(23, 59, 59, 999);

    return orders.filter(o => {
      const inDateRange = o.timestamp >= start && o.timestamp <= end;
      const inStatus = statusFilter === 'ALL' || o.status === statusFilter;
      return inDateRange && inStatus;
    }).sort((a, b) => b.timestamp - a.timestamp);
  }, [orders, dateRange, statusFilter]);

  // Analytics Data (Uses filtered history for flexibility, or just today if preferred? User said "Static in different page". 
  // Let's make Analytics reflect the filtered range to be powerful, or default to Today if they want separation.
  // "just sho today data in report page" -> Implies Analytics might be broader. Let's use `filteredHistory` for Analytics to allow exploring past data trends.)
  const analyticsData = filteredHistory;

  const hourlyData = useMemo(() => {
    // If range > 1 day, maybe show daily trend? For now, if single day show hourly, else show daily?
    // Let's stick to simple hourly aggregation of the *filtered* data for now, or just 0-23 bucket if single day.
    // To match "Today's" behavior but for any range:
    const data = new Array(24).fill(0).map((_, i) => ({ name: `${i}:00`, sales: 0 }));
    analyticsData.forEach(o => {
      const hour = new Date(o.timestamp).getHours();
      data[hour].sales += o.total;
    });
    return data;
  }, [analyticsData]);

  const topItems = useMemo(() => {
    const items: Record<string, number> = {};
    analyticsData.forEach(o => {
      o.items.forEach(i => {
        items[i.name] = (items[i.name] || 0) + i.quantity;
      });
    });
    return Object.entries(items)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 5);
  }, [analyticsData]);

  // --- HANDLERS ---
  const handleExportFiltered = () => {
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(filteredHistory.map(o => ({
      ...o,
      items: JSON.stringify(o.items),
      timestamp: new Date(o.timestamp).toISOString()
    })));
    XLSX.utils.book_append_sheet(wb, ws, "Orders");
    XLSX.writeFile(wb, `PosData_${dateRange.start}_to_${dateRange.end}.xlsx`);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (evt) => {
        const bstr = evt.target?.result;
        const wb = XLSX.read(bstr, { type: 'binary' });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const data = XLSX.utils.sheet_to_json(ws);

        const importedOrders = data.map((row: any) => ({
          ...row,
          items: JSON.parse(row.items),
          timestamp: new Date(row.timestamp).getTime()
        })) as Order[];

        // Filter out duplicates BEFORE showing modal
        const existingIds = new Set(orders.map(o => o.id));
        const newOrders = importedOrders.filter(o => !existingIds.has(o.id));

        if (newOrders.length === 0) {
          alert("No new data found. All orders in the file already exist.");
        } else {
          setImportPreview(newOrders);
        }
        e.target.value = '';
      };
      reader.readAsBinaryString(file);
    }
  };

  const confirmImport = () => {
    if (importPreview) {
      onImport(importPreview);
      setImportPreview(null);
    }
  };

  const StatCard = ({ title, value, icon: Icon, color }: any) => (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between">
      <div>
        <p className="text-gray-500 text-xs font-bold uppercase tracking-wider">{title}</p>
        <h3 className="text-2xl font-bold mt-1 text-gray-800">{value}</h3>
      </div>
      <div className={`p-3 rounded-xl ${color} text-white shadow-lg`}>
        <Icon size={20} />
      </div>
    </div>
  );

  return (
    <div className="flex flex-col h-full bg-gray-50 relative">
      {/* Import Confirmation Modal */}
      {importPreview && (
        <div className="absolute inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[80vh] flex flex-col">
            <div className="p-6 border-b flex justify-between items-center bg-gray-50 rounded-t-xl">
              <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                <Upload size={20} className="text-green-600" /> Confirm Import
              </h3>
              <button onClick={() => setImportPreview(null)} className="text-gray-400 hover:text-gray-600">
                <X size={24} />
              </button>
            </div>

            <div className="p-6 overflow-y-auto flex-1">
              <div className="bg-blue-50 text-blue-800 p-4 rounded-lg mb-6 text-sm">
                Found <strong>{importPreview.length}</strong> new orders to import. These orders are not currently in your system.
              </div>

              <h4 className="font-bold text-gray-700 mb-3 text-sm uppercase tracking-wider">New Orders Preview</h4>
              <div className="border rounded-lg overflow-hidden">
                <table className="w-full text-left text-sm">
                  <thead className="bg-gray-100 text-gray-600 font-bold">
                    <tr>
                      <th className="px-4 py-2">Date</th>
                      <th className="px-4 py-2">Order ID</th>
                      <th className="px-4 py-2">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {importPreview.slice(0, 10).map(o => (
                      <tr key={o.id}>
                        <td className="px-4 py-2 text-gray-600">{new Date(o.timestamp).toLocaleDateString()}</td>
                        <td className="px-4 py-2 font-mono">{o.displayId}</td>
                        <td className="px-4 py-2 font-bold">₹{o.total.toFixed(2)}</td>
                      </tr>
                    ))}
                    {importPreview.length > 10 && (
                      <tr>
                        <td colSpan={3} className="px-4 py-2 text-center text-gray-500 italic">
                          ...and {importPreview.length - 10} more
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="p-6 border-t bg-gray-50 rounded-b-xl flex justify-end gap-3">
              <button
                onClick={() => setImportPreview(null)}
                className="px-6 py-2 rounded-lg font-bold text-gray-600 hover:bg-gray-200 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={confirmImport}
                className="px-6 py-2 rounded-lg font-bold text-white bg-green-600 hover:bg-green-700 shadow-lg transition-colors flex items-center gap-2"
              >
                <Upload size={18} /> Import {importPreview.length} Orders
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header Tabs */}
      <div className="bg-white shadow-sm border-b px-6 py-4 flex items-center justify-between shrink-0">
        <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
          <Calendar className="text-red-600" /> Reports & Analytics
        </h1>
        <div className="flex bg-gray-100 p-1 rounded-lg">
          {(['DASHBOARD', 'HISTORY', 'ANALYTICS'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-md text-sm font-semibold transition-all ${activeTab === tab ? 'bg-white text-red-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'
                }`}
            >
              {tab.charAt(0) + tab.slice(1).toLowerCase()}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        {activeTab === 'DASHBOARD' && (
          <div className="space-y-6">
            {/* Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <StatCard title="Today's Revenue" value={`₹${todayRevenue.toFixed(2)}`} icon={IndianRupee} color="bg-green-600" />
              <StatCard title="Today's Orders" value={todayOrders.length} icon={ShoppingBag} color="bg-blue-600" />
              <StatCard title="Avg Order Value" value={`₹${todayOrders.length ? (todayRevenue / todayOrders.length).toFixed(0) : 0}`} icon={IndianRupee} color="bg-purple-600" />
              <StatCard title="Pending Orders" value={todayOrders.filter(o => o.status === OrderStatus.PENDING).length} icon={Printer} color="bg-orange-500" />
            </div>

            {/* Recent Orders Table (Today Only) */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="p-4 border-b bg-gray-50 flex justify-between items-center">
                <h3 className="font-bold text-gray-800">Recent Transactions (Today)</h3>
                <span className="text-xs bg-red-100 text-red-700 px-2 py-1 rounded font-bold">LIVE DATA</span>
              </div>
              <OrderTable orders={todayOrders} onView={onView} onReprint={onReprint} />
            </div>
          </div>
        )}

        {activeTab === 'HISTORY' && (
          <div className="space-y-4">
            {/* Toolbar */}
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <Filter size={18} className="text-gray-400" />
                  <span className="text-sm font-semibold text-gray-700">Filters:</span>
                </div>
                <input
                  type="date"
                  value={dateRange.start}
                  onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
                  className="p-2 border rounded-lg text-sm"
                />
                <span className="text-gray-400">to</span>
                <input
                  type="date"
                  value={dateRange.end}
                  onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
                  className="p-2 border rounded-lg text-sm"
                />
                <div className="w-px h-6 bg-gray-200 mx-2" />
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as any)}
                  className="p-2 border rounded-lg text-sm bg-white"
                >
                  <option value="ALL">All Status</option>
                  <option value={OrderStatus.COMPLETED}>Completed</option>
                  <option value={OrderStatus.CANCELLED}>Cancelled</option>
                </select>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleExportFiltered}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 font-semibold text-sm transition-colors"
                  title="Export currently filtered list"
                >
                  <Download size={16} /> Export List
                </button>
                <label className="flex items-center gap-2 px-4 py-2 bg-green-50 text-green-700 rounded-lg hover:bg-green-100 font-semibold text-sm transition-colors cursor-pointer">
                  <Upload size={16} /> Import Data
                  <input type="file" accept=".xlsx, .xls" className="hidden" onChange={handleImport} />
                </label>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="p-4 bg-gray-50 border-b flex justify-between items-center">
                <h3 className="font-bold text-gray-800">
                  Order History ({filteredHistory.length})
                </h3>
                <span className="text-xs text-gray-500">
                  Total Value: ₹{filteredHistory.reduce((acc, o) => acc + o.total, 0).toFixed(2)}
                </span>
              </div>
              <OrderTable orders={filteredHistory} onView={onView} onReprint={onReprint} />
            </div>
          </div>
        )}

        {activeTab === 'ANALYTICS' && (
          <div className="space-y-6">
            <div className="flex items-center gap-2 bg-yellow-50 p-4 rounded-lg border border-yellow-100 text-yellow-800 text-sm">
              <Filter size={16} />
              <span>Charts are showing data for <strong>{dateRange.start}</strong> to <strong>{dateRange.end}</strong> (controlled by History filters).</span>
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-80">
              <div className="lg:col-span-2 bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-col">
                <h3 className="font-bold text-gray-700 mb-4">Hourly Sales Trend</h3>
                <div className="flex-1">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={hourlyData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="name" fontSize={10} tickLine={false} axisLine={false} />
                      <YAxis fontSize={10} tickLine={false} axisLine={false} tickFormatter={(val) => `₹${val}`} />
                      <Tooltip
                        contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                        formatter={(val: number) => [`₹${val}`, 'Sales']}
                      />
                      <Bar dataKey="sales" fill="#DC2626" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-col">
                <h3 className="font-bold text-gray-700 mb-4">Top Items</h3>
                <div className="flex-1">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={topItems}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {topItems.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="mt-4 space-y-2">
                    {topItems.map((item, index) => (
                      <div key={item.name} className="flex justify-between text-xs">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                          <span className="text-gray-600 truncate max-w-[120px]">{item.name}</span>
                        </div>
                        <span className="font-bold">{item.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// Reusable Table Component
const OrderTable = ({ orders, onView, onReprint }: { orders: Order[], onView: Function, onReprint: Function }) => (
  <div className="overflow-x-auto">
    <table className="w-full text-left">
      <thead>
        <tr className="bg-gray-50 text-[10px] uppercase font-bold text-gray-400 tracking-widest border-b">
          <th className="px-6 py-4">Time</th>
          <th className="px-6 py-4">Order ID</th>
          <th className="px-6 py-4">Details</th>
          <th className="px-6 py-4">Total</th>
          <th className="px-6 py-4">Status</th>
          <th className="px-6 py-4 text-right">Actions</th>
        </tr>
      </thead>
      <tbody className="divide-y text-sm">
        {orders.map(o => (
          <tr key={o.id} className="hover:bg-gray-50">
            <td className="px-6 py-4 text-gray-500 font-mono">
              {new Date(o.timestamp).toLocaleDateString()} <br />
              {new Date(o.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </td>
            <td className="px-6 py-4 font-bold text-gray-800">#{o.displayId}</td>
            <td className="px-6 py-4">
              <div className="text-xs text-gray-600">
                {o.items.length} items • {o.tableNumber ? `Table ${o.tableNumber}` : 'Takeaway'}
              </div>
            </td>
            <td className="px-6 py-4 font-bold text-gray-900">₹{o.total.toFixed(2)}</td>
            <td className="px-6 py-4">
              <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${o.status === OrderStatus.READY ? 'bg-green-100 text-green-700 border-green-200' :
                o.status === OrderStatus.CANCELLED ? 'bg-red-100 text-red-700 border-red-200' :
                  'bg-yellow-100 text-yellow-700 border-yellow-200'
                }`}>
                {o.status}
              </span>
            </td>
            <td className="px-6 py-4 text-right space-x-2">
              <button onClick={() => onView(o)} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"><Eye size={16} /></button>
              <button onClick={() => onReprint(o)} className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg"><Printer size={16} /></button>
            </td>
          </tr>
        ))}
        {orders.length === 0 && (
          <tr>
            <td colSpan={6} className="px-6 py-12 text-center text-gray-400">No data available.</td>
          </tr>
        )}
      </tbody>
    </table>
  </div>
);