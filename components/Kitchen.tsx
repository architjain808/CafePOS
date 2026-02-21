import React from 'react';
import { Clock, CheckCircle, ChefHat } from 'lucide-react';
import { Order, OrderStatus } from '../types';

interface KitchenProps {
  orders: Order[];
  updateStatus: (orderId: string, status: OrderStatus) => void;
}

const OrderCard: React.FC<{ order: Order; updateStatus: (id: string, s: OrderStatus) => void }> = ({ order, updateStatus }) => {
  const isReady = order.status === OrderStatus.READY || order.status === OrderStatus.COMPLETED;

  return (
    <div className={`bg-white rounded-xl shadow-sm border p-4 flex flex-col justify-between h-full transition-opacity ${isReady ? 'opacity-60 border-green-200 bg-green-50/10' : ''}`}>
      <div>
        <div className="flex justify-between items-start mb-3">
          <div>
            <span className="font-bold text-xl text-gray-800">#{order.displayId}</span>
            <div className="text-xs text-gray-500 flex items-center gap-1">
               <Clock size={12} /> {new Date(order.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
            </div>
            {order.tableNumber && <div className="text-xs font-bold bg-gray-800 text-white inline-block px-2 py-1 rounded mt-2">Table {order.tableNumber}</div>}
          </div>
          <span className={`px-2 py-1 rounded text-[10px] font-black uppercase tracking-widest border ${isReady ? 'bg-green-100 text-green-700 border-green-300' : 'bg-yellow-100 text-yellow-700 border-yellow-300'}`}>
            {order.status}
          </span>
        </div>
        
        <div className="space-y-2 mb-4">
          {order.items.map((item, idx) => (
            <div key={idx} className="flex justify-between items-start text-sm border-b border-dashed border-gray-100 pb-1">
              <span className="font-bold text-gray-800 mr-2">{item.quantity} x</span>
              <div className="flex-1">
                <p className="font-medium text-gray-700 leading-tight">{item.name}</p>
                {item.selectedVariant && <p className="text-[10px] text-red-500 font-bold">VARIANT: {item.selectedVariant.name}</p>}
              </div>
            </div>
          ))}
        </div>
      </div>

      {!isReady ? (
        <button
          onClick={() => updateStatus(order.id, OrderStatus.READY)}
          className="w-full py-3 bg-red-600 text-white rounded-xl hover:bg-red-700 transition-colors font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-red-100"
        >
          <CheckCircle size={18} /> Mark Prepared
        </button>
      ) : (
        <div className="flex items-center justify-center text-green-600 font-bold text-xs gap-1 py-2">
          <CheckCircle size={14} /> Ready for pickup
        </div>
      )}
    </div>
  );
};

export const Kitchen: React.FC<KitchenProps> = ({ orders, updateStatus }) => {
  const thirtyMinutesAgo = Date.now() - (30 * 60 * 1000);
  
  const activeAndRecentOrders = orders.filter(o => {
    if (o.status === OrderStatus.PENDING) return true;
    if (o.status === OrderStatus.READY || o.status === OrderStatus.COMPLETED) {
      return o.timestamp > thirtyMinutesAgo;
    }
    return false;
  }).sort((a,b) => b.timestamp - a.timestamp);
  
  return (
    <div className="h-full p-6 overflow-y-auto bg-gray-50">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold flex items-center gap-2 text-gray-800">
          <ChefHat className="text-red-600" />
          Kitchen Display (KDS)
        </h1>
        <p className="text-xs text-gray-500 italic">Showing active & prepared orders from last 30 mins</p>
      </div>
      
      {activeAndRecentOrders.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-64 text-gray-300 bg-white rounded-2xl border border-dashed">
          <ChefHat size={48} className="mb-2 opacity-20" />
          <p>Kitchen is clear!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {activeAndRecentOrders.map(order => (
            <OrderCard key={order.id} order={order} updateStatus={updateStatus} />
          ))}
        </div>
      )}
    </div>
  );
};