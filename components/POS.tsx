import React, { useState, useMemo, useRef } from 'react';
import { Search, Plus, Minus, Printer, Utensils, X } from 'lucide-react';
import { MenuItem, CartItem, Variant, Charge } from '../types';
import { THEME } from '../constants';

interface POSProps {
  menu: MenuItem[];
  categories: string[];
  charges: Charge[];
  onPlaceOrder: (items: CartItem[], customerDetails: { name: string; table: string }) => void;
}

export const POS: React.FC<POSProps> = ({ menu, categories, charges, onPlaceOrder }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [customerName, setCustomerName] = useState("");
  const [tableNumber, setTableNumber] = useState("");
  const [variantSelection, setVariantSelection] = useState<MenuItem | null>(null);
  const [editingCartItem, setEditingCartItem] = useState<{ index: number; item: CartItem } | null>(null);
  const [editReason, setEditReason] = useState("");
  const [editPrice, setEditPrice] = useState("");

  const filteredItems = useMemo(() => {
    let items = menu;
    if (selectedCategory !== "All") {
      items = items.filter(item => item.category === selectedCategory);
    }
    if (searchQuery) {
      items = items.filter(item => item.name.toLowerCase().includes(searchQuery.toLowerCase()));
    }
    return items;
  }, [selectedCategory, searchQuery, menu]);

  const addToCart = (item: MenuItem, variant?: Variant) => {
    setCart(prev => {
      const variantId = variant?.id || 'base';
      const existing = prev.find(i => i.id === item.id && (i.selectedVariant?.id || 'base') === variantId);

      if (existing) {
        return prev.map(i => (i.id === item.id && (i.selectedVariant?.id || 'base') === variantId)
          ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { ...item, quantity: 1, selectedVariant: variant }];
    });
    setVariantSelection(null);
  };

  const handleItemClick = (item: MenuItem) => {
    if (item.variants && item.variants.length > 0) {
      setVariantSelection(item);
    } else {
      addToCart(item);
    }
  };

  const updateQuantity = (itemId: string, variantId: string | undefined, delta: number) => {
    setCart(prev => prev.map(item => {
      const vId = item.selectedVariant?.id;
      if (item.id === itemId && vId === variantId) {
        return { ...item, quantity: Math.max(0, item.quantity + delta) };
      }
      return item;
    }).filter(item => item.quantity > 0));
  };

  const handleEditCartItem = (index: number, item: CartItem) => {
    setEditingCartItem({ index, item });
    setEditReason(item.selectedVariant?.name || "Custom Price");
    setEditPrice((item.selectedVariant?.price || item.price).toString());
  };

  const saveCartItemEdit = () => {
    if (!editingCartItem) return;

    const price = parseFloat(editPrice);
    if (isNaN(price)) return;

    setCart(prev => {
      const newCart = [...prev];
      const item = newCart[editingCartItem.index];

      // Create a custom variant for the override
      const customVariant: Variant = {
        id: `manual-${Date.now()}`,
        name: editReason || "Custom Price",
        price: price
      };

      newCart[editingCartItem.index] = { ...item, selectedVariant: customVariant };
      return newCart;
    });

    setEditingCartItem(null);
    setEditReason("");
    setEditPrice("");
  };

  const subtotal = cart.reduce((acc, item) => acc + ((item.selectedVariant?.price || item.price) * item.quantity), 0);

  const total = charges.reduce((acc, charge) => {
    if (charge.type === 'PERCENT') {
      return acc + (subtotal * (charge.value / 100));
    }
    return acc + charge.value;
  }, subtotal);

  const handlePlaceOrder = () => {
    if (cart.length === 0) return;
    onPlaceOrder(cart, { name: customerName, table: tableNumber });
    setCart([]);
    setCustomerName("");
    setTableNumber("");
  };

  return (
    <div className="flex h-screen overflow-hidden bg-gray-100">
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        <div className="bg-white p-4 shadow-sm flex items-center justify-between z-10 shrink-0">
          <h1 className="text-2xl font-bold" style={{ color: THEME.primary }}>The 5th Palate</h1>
          <div className="relative w-96">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Search items..."
              className="w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 bg-gray-50"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        <div className="bg-white border-b overflow-x-auto whitespace-nowrap px-4 py-3 shadow-sm shrink-0">
          <div className="flex space-x-2">
            <button
              onClick={() => setSelectedCategory("All")}
              className={`px-6 py-2 rounded-full text-sm font-semibold transition-all ${selectedCategory === "All" ? 'bg-red-600 text-white' : 'bg-gray-100 text-gray-600'
                }`}
            >
              All Items
            </button>
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-6 py-2 rounded-full text-sm font-semibold transition-all ${selectedCategory === cat ? 'bg-red-600 text-white' : 'bg-gray-100 text-gray-600'
                  }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {filteredItems.map(item => (
              <div
                key={item.id}
                onClick={() => handleItemClick(item)}
                className="bg-white p-4 rounded-xl shadow-sm hover:shadow-md transition-all cursor-pointer border border-transparent hover:border-red-200 group h-32 flex flex-col justify-between"
              >
                <div>
                  <div className="flex justify-between items-start">
                    <div className={`w-3 h-3 rounded-full ${item.type === 'VEG' ? 'bg-green-500' : item.type === 'EGG' ? 'bg-yellow-500' : 'bg-red-500'}`}></div>
                    <span className="text-xs font-semibold text-gray-400">₹{item.price}</span>
                  </div>
                  <h3 className="font-bold text-gray-800 mt-2 leading-tight group-hover:text-red-600 line-clamp-2">{item.name}</h3>
                </div>
                <div className="text-[10px] text-gray-400 mt-2 uppercase tracking-wide">{item.category}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="w-96 bg-white shadow-xl flex flex-col h-full border-l shrink-0">
        <div className="p-5 border-b bg-gray-50">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
              <Utensils size={20} className="text-red-600" /> Current Order
            </h2>
            <span className="text-xs font-mono text-gray-400">ID: {Date.now().toString().slice(-6)}</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text" placeholder="Table No" className="p-2 text-sm border rounded"
              value={tableNumber} onChange={(e) => setTableNumber(e.target.value)}
            />
            <input
              type="text" placeholder="Customer Name" className="p-2 text-sm border rounded"
              value={customerName} onChange={(e) => setCustomerName(e.target.value)}
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-gray-300">
              <Utensils size={40} className="mb-2" />
              <p className="text-sm">Empty Cart</p>
            </div>
          ) : (
            <div className="space-y-4">
              {cart.map((item, idx) => (
                <div key={`${item.id}-${item.selectedVariant?.id || 'base'}`} className="flex justify-between items-center">
                  <div className="flex-1 cursor-pointer hover:text-red-600 transition-colors" onClick={() => handleEditCartItem(idx, item)}>
                    <p className="font-medium text-gray-800 text-sm">
                      {item.name} {item.selectedVariant && <span className="text-red-500 text-xs">({item.selectedVariant.name})</span>}
                    </p>
                    <p className="text-xs text-gray-400">₹{item.selectedVariant?.price || item.price} x {item.quantity}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => updateQuantity(item.id, item.selectedVariant?.id, -1)} className="w-6 h-6 rounded bg-gray-100 flex items-center justify-center hover:bg-gray-200"><Minus size={14} /></button>
                    <span className="w-4 text-center text-sm">{item.quantity}</span>
                    <button onClick={() => updateQuantity(item.id, item.selectedVariant?.id, 1)} className="w-6 h-6 rounded bg-gray-100 flex items-center justify-center hover:bg-gray-200"><Plus size={14} /></button>
                    <div className="w-16 text-right font-medium text-sm text-gray-800">₹{(item.selectedVariant?.price || item.price) * item.quantity}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="p-5 border-t bg-gray-50">
          <div className="flex justify-between mb-4 text-xl font-bold text-gray-900">
            <span>Total Amount</span>
            <div className="text-right">
              <span className="block text-2xl">₹{total.toFixed(2)}</span>
              <span className="text-xs font-normal text-gray-500 block">Subtotal: ₹{subtotal.toFixed(2)}</span>
            </div>
          </div>
          <button
            onClick={handlePlaceOrder}
            disabled={cart.length === 0}
            className={`w-full py-4 rounded-xl flex items-center justify-center gap-2 font-bold text-white shadow-lg transform active:scale-95 transition-all ${cart.length === 0 ? 'bg-gray-300 cursor-not-allowed' : 'bg-red-600 hover:bg-red-700'
              }`}
          >
            <Printer size={20} /> Place Order & Print
          </button>
        </div>
      </div>

      {variantSelection && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden">
            <div className="p-4 border-b flex justify-between items-center bg-gray-50">
              <h2 className="font-bold">{variantSelection.name}</h2>
              <button onClick={() => setVariantSelection(null)}><X size={20} /></button>
            </div>
            <div className="p-4 space-y-2">
              <p className="text-xs text-gray-500 mb-2">Select Option:</p>
              {variantSelection.variants?.map(v => (
                <button
                  key={v.id}
                  onClick={() => addToCart(variantSelection, v)}
                  className="w-full p-4 border rounded-xl flex justify-between items-center hover:bg-red-50 hover:border-red-500 transition-colors font-semibold"
                >
                  <span>{v.name}</span>
                  <span className="text-red-600">₹{v.price}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
      {editingCartItem && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden">
            <div className="p-4 border-b flex justify-between items-center bg-gray-50">
              <h2 className="font-bold">Edit Item: {editingCartItem.item.name}</h2>
              <button onClick={() => setEditingCartItem(null)}><X size={20} /></button>
            </div>
            <div className="p-4 space-y-4">
              <div className="space-y-1">
                <label className="text-sm font-semibold text-gray-600">New Price (₹)</label>
                <input
                  type="number"
                  className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-red-500 outline-none"
                  value={editPrice}
                  onChange={e => setEditPrice(e.target.value)}
                  autoFocus
                />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-semibold text-gray-600">Reason / Variant Name</label>
                <input
                  type="text"
                  className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-red-500 outline-none"
                  value={editReason}
                  onChange={e => setEditReason(e.target.value)}
                  placeholder="e.g. Discount, Special Request"
                />
              </div>
              <button
                onClick={saveCartItemEdit}
                className="w-full bg-red-600 text-white py-3 rounded-xl font-bold hover:bg-red-700 transition-colors"
              >
                Update Price
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};