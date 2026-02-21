
import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { POS } from './components/POS';
import { Kitchen } from './components/Kitchen';
import { Statistics } from './components/Statistics';
import { MenuAdmin } from './components/MenuAdmin';
import { Receipt } from './components/Receipt';
import { ViewState, CartItem, Order, OrderStatus, MenuItem, Charge } from './types';
import { MENU_ITEMS, CATEGORIES as DEFAULT_CATEGORIES } from './constants';
import { DataService } from './data-service';
import { X, Printer } from 'lucide-react';

const App: React.FC = () => {
  const [currentView, setView] = useState<ViewState>('POS');
  const [orders, setOrders] = useState<Order[]>([]);
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [charges, setCharges] = useState<Charge[]>([]);
  const [orderToPrint, setOrderToPrint] = useState<Order | null>(null);
  const [previewOrder, setPreviewOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Initialize data from local system files
  useEffect(() => {
    const initData = async () => {
      const loadedOrders = await DataService.loadOrders();
      setOrders(loadedOrders);

      const loadedMenu = await DataService.loadMenu();
      if (loadedMenu) {
        setMenu(loadedMenu);
      } else {
        setMenu(MENU_ITEMS);
      }

      const loadedCategories = await DataService.loadCategories();
      if (loadedCategories) {
        setCategories(loadedCategories);
      } else {
        setCategories(DEFAULT_CATEGORIES);
      }

      const loadedCharges = await DataService.loadCharges();
      if (loadedCharges) {
        setCharges(loadedCharges);
      }
      setIsLoading(false);
    };
    initData();
  }, []);

  // Sync data to files whenever changed
  useEffect(() => {
    if (!isLoading) {
      DataService.saveOrders(orders);
    }
  }, [orders, isLoading]);

  useEffect(() => {
    if (!isLoading) {
      DataService.saveMenu(menu);
    }
  }, [menu, isLoading]);

  useEffect(() => {
    if (!isLoading) {
      DataService.saveCategories(categories);
    }
  }, [categories, isLoading]);

  useEffect(() => {
    if (!isLoading) {
      DataService.saveCharges(charges);
    }
  }, [charges, isLoading]);

  const handlePlaceOrder = (items: CartItem[], customerDetails: { name: string; table: string }) => {
    const displayId = (orders.length + 101).toString();
    const subtotal = items.reduce((acc, item) => acc + ((item.selectedVariant?.price || item.price) * item.quantity), 0);

    // Calculate total including charges
    const total = charges.reduce((acc, charge) => {
      if (charge.type === 'PERCENT') {
        return acc + (subtotal * (charge.value / 100));
      }
      return acc + charge.value;
    }, subtotal);

    const newOrder: Order = {
      id: `${Date.now()}`,
      displayId,
      items,
      subtotal,
      chargesSnapshot: charges,
      total,
      status: OrderStatus.PENDING,
      timestamp: Date.now(),
      customerName: customerDetails.name,
      tableNumber: customerDetails.table
    };

    setOrders(prev => [...prev, newOrder]);
    handleReprint(newOrder);
  };

  const handleReprint = (order: Order) => {
    setOrderToPrint(order);
    setTimeout(() => {
      if (window.electronAPI) {
        window.print();
      } else {
        window.print();
      }
    }, 150);
  };

  const handleImportOrders = (newOrders: Order[]) => {
    setOrders(prev => {
      // Merge unique orders by ID
      const existingIds = new Set(prev.map(o => o.id));
      const uniqueNewOrders = newOrders.filter(o => !existingIds.has(o.id));
      return [...prev, ...uniqueNewOrders];
    });
    alert('Import successful! Orders merged.');
  };

  const updateOrderStatus = (orderId: string, status: OrderStatus) => {
    setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status } : o));
  };

  if (isLoading) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-gray-900 text-white">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-red-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="font-bold tracking-widest uppercase text-xs">Initializing Software...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen w-full bg-gray-100 font-sans text-gray-900 overflow-hidden">
      <Sidebar currentView={currentView} setView={setView} />

      <main className="flex-1 h-screen overflow-hidden">
        {currentView === 'POS' && <POS menu={menu} categories={categories} charges={charges} onPlaceOrder={handlePlaceOrder} />}
        {currentView === 'KITCHEN' && <Kitchen orders={orders} updateStatus={updateOrderStatus} />}
        {currentView === 'STATS' && (
          <Statistics
            orders={orders}
            onReprint={handleReprint}
            onView={setPreviewOrder}
            onImport={handleImportOrders}
          />
        )}
        {currentView === 'MENU_ADMIN' && <MenuAdmin menu={menu} setMenu={setMenu} categories={categories} setCategories={setCategories} charges={charges} setCharges={setCharges} />}
      </main>

      <Receipt order={orderToPrint} />

      {previewOrder && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[100] p-4 no-print">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-4 border-b flex justify-between items-center bg-gray-50">
              <h2 className="font-bold text-gray-800">Receipt Preview</h2>
              <button onClick={() => setPreviewOrder(null)} className="p-1 hover:bg-gray-200 rounded-full transition-colors">
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 bg-white">
              <div className="mx-auto w-[80mm] border border-gray-200 p-4 shadow-sm bg-white text-black font-mono">
                <div className="flex flex-col items-center mb-4 border-b border-black pb-2 border-dashed text-center">
                  <h1 className="text-xl font-bold uppercase tracking-wider">The 5th Palate</h1>
                  <p className="text-xs">Taste of Himalayas</p>
                </div>

                <div className="flex justify-between text-[10px] mb-1 font-bold">
                  <span>ORDER ID: #{previewOrder.displayId}</span>
                  <span>{new Date(previewOrder.timestamp).toLocaleDateString()}</span>
                </div>
                <div className="flex justify-between text-[10px] mb-2 border-b border-black pb-2 border-dashed">
                  <span>Table: {previewOrder.tableNumber || 'N/A'}</span>
                  <span>Time: {new Date(previewOrder.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                </div>

                <table className="w-full text-[10px] mb-4">
                  <thead>
                    <tr className="border-b border-black border-dashed text-left">
                      <th className="py-1">Item</th>
                      <th className="py-1 text-right">Qty</th>
                      <th className="py-1 text-right">Amt</th>
                    </tr>
                  </thead>
                  <tbody>
                    {previewOrder.items.map((item, idx) => (
                      <tr key={idx}>
                        <td className="py-1 pr-2">
                          {item.name}
                          {item.selectedVariant && <span className="block italic text-[8px]">({item.selectedVariant.name})</span>}
                        </td>
                        <td className="py-1 text-right">{item.quantity}</td>
                        <td className="py-1 text-right">
                          {((item.selectedVariant?.price || item.price) * item.quantity).toFixed(2)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                <div className="border-t border-black border-dashed pt-2">
                  <div className="flex justify-between font-bold text-sm">
                    <span>TOTAL</span>
                    <span>₹{previewOrder.total.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-4 border-t bg-gray-50 flex gap-2">
              <button
                onClick={() => handleReprint(previewOrder)}
                className="flex-1 bg-red-600 text-white py-2 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-red-700 shadow-lg transition-all"
              >
                <Printer size={18} /> Print Receipt
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
