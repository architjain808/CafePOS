import React, { useState } from 'react';
import { Plus, Edit2, Trash2, Save, X } from 'lucide-react';
import { MenuItem, Variant, Charge } from '../types';
import { CATEGORIES, THEME } from '../constants';

interface MenuAdminProps {
  menu: MenuItem[];
  setMenu: (menu: MenuItem[]) => void;
  categories: string[];
  setCategories: (categories: string[]) => void;
  charges: Charge[];
  setCharges: (charges: Charge[]) => void;
}

export const MenuAdmin: React.FC<MenuAdminProps> = ({ menu, setMenu, categories, setCategories, charges, setCharges }) => {
  const [editingItem, setEditingItem] = useState<Partial<MenuItem> | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [newCategory, setNewCategory] = useState("");
  const [showCategoryMgr, setShowCategoryMgr] = useState(false);
  const [newCharge, setNewCharge] = useState<Partial<Charge>>({ name: '', type: 'PERCENT', value: 0 });
  const [showChargeMgr, setShowChargeMgr] = useState(false);

  const handleSave = () => {
    if (!editingItem?.name || !editingItem?.category) return;

    if (isAdding) {
      const newItem = { ...editingItem, id: Date.now().toString() } as MenuItem;
      setMenu([...menu, newItem]);
    } else {
      setMenu(menu.map(m => m.id === editingItem.id ? editingItem as MenuItem : m));
    }
    setEditingItem(null);
    setIsAdding(false);
  };

  const deleteItem = (id: string) => {
    if (confirm('Delete this item?')) {
      setMenu(menu.filter(m => m.id !== id));
    }
  };

  const addVariant = () => {
    const variants = editingItem?.variants || [];
    setEditingItem({
      ...editingItem,
      variants: [...variants, { id: Date.now().toString(), name: '', price: 0 }]
    });
  };

  const removeVariant = (vid: string) => {
    setEditingItem({
      ...editingItem,
      variants: editingItem?.variants?.filter(v => v.id !== vid)
    });
  };

  const addCategory = () => {
    if (newCategory && !categories.includes(newCategory)) {
      setCategories([...categories, newCategory]);
      setNewCategory("");
    }
  };

  const deleteCategory = (cat: string) => {
    if (confirm(`Delete category "${cat}"? Items in this category will need update.`)) {
      setCategories(categories.filter(c => c !== cat));
    }
  };

  const addCharge = () => {
    if (newCharge.name && newCharge.value) {
      setCharges([...charges, { ...newCharge, id: Date.now().toString() } as Charge]);
      setNewCharge({ name: '', type: 'PERCENT', value: 0 });
    }
  };

  const deleteCharge = (id: string) => {
    if (confirm('Delete this charge?')) {
      setCharges(charges.filter(c => c.id !== id));
    }
  };

  return (
    <div className="h-full p-6 overflow-y-auto bg-gray-50">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Menu Management</h1>
        <button
          onClick={() => { setEditingItem({ name: '', price: 0, category: categories[0], type: 'VEG' }); setIsAdding(true); }}
          className="bg-red-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-red-700 transition-colors"
        >
          <Plus size={20} /> Add New Item
        </button>
      </div>

      <div className="mb-6 bg-white p-4 rounded-xl shadow-sm border border-gray-100">
        <div className="flex justify-between items-center cursor-pointer" onClick={() => setShowCategoryMgr(!showCategoryMgr)}>
          <h2 className="font-bold text-gray-700">Category Management {showCategoryMgr ? '▼' : '▶'}</h2>
        </div>

        {showCategoryMgr && (
          <div className="mt-4 pt-4 border-t">
            <div className="flex gap-2 mb-4">
              <input
                type="text"
                placeholder="New Category Name"
                className="p-2 border rounded-lg"
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
              />
              <button onClick={addCategory} className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700">Add</button>
            </div>
            <div className="flex flex-wrap gap-2">
              {categories.map(cat => (
                <div key={cat} className="flex items-center gap-2 bg-gray-100 px-3 py-1 rounded-full text-sm">
                  <span>{cat}</span>
                  <button onClick={() => deleteCategory(cat)} className="text-gray-500 hover:text-red-500"><X size={14} /></button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="mb-6 bg-white p-4 rounded-xl shadow-sm border border-gray-100">
        <div className="flex justify-between items-center cursor-pointer" onClick={() => setShowChargeMgr(!showChargeMgr)}>
          <h2 className="font-bold text-gray-700">Tax & Charges Management {showChargeMgr ? '▼' : '▶'}</h2>
        </div>

        {showChargeMgr && (
          <div className="mt-4 pt-4 border-t">
            <div className="flex gap-2 mb-4">
              <input
                type="text"
                placeholder="Charge Name (e.g. GST)"
                className="flex-1 p-2 border rounded-lg"
                value={newCharge.name}
                onChange={(e) => setNewCharge({ ...newCharge, name: e.target.value })}
              />
              <select
                className="p-2 border rounded-lg"
                value={newCharge.type}
                onChange={(e) => setNewCharge({ ...newCharge, type: e.target.value as any })}
              >
                <option value="PERCENT">Percentage (%)</option>
                <option value="FIXED">Fixed Amount (₹)</option>
              </select>
              <input
                type="number"
                placeholder="Value"
                className="w-24 p-2 border rounded-lg"
                value={newCharge.value}
                onChange={(e) => setNewCharge({ ...newCharge, value: parseFloat(e.target.value) })}
              />
              <button onClick={addCharge} className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700">Add</button>
            </div>
            <div className="space-y-2">
              {charges.map(charge => (
                <div key={charge.id} className="flex items-center justify-between bg-gray-100 px-4 py-2 rounded-lg text-sm">
                  <span className="font-medium">{charge.name}</span>
                  <div className="flex items-center gap-4">
                    <span className="text-gray-600">{charge.value}{charge.type === 'PERCENT' ? '%' : '₹'}</span>
                    <button onClick={() => deleteCharge(charge.id)} className="text-gray-500 hover:text-red-500"><Trash2 size={16} /></button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="px-6 py-4 font-semibold text-gray-600">Item Name</th>
              <th className="px-6 py-4 font-semibold text-gray-600">Category</th>
              <th className="px-6 py-4 font-semibold text-gray-600">Type</th>
              <th className="px-6 py-4 font-semibold text-gray-600">Base Price</th>
              <th className="px-6 py-4 font-semibold text-gray-600">Variants</th>
              <th className="px-6 py-4 font-semibold text-gray-600 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {menu.map(item => (
              <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-6 py-4 font-medium text-gray-800">{item.name}</td>
                <td className="px-6 py-4 text-gray-600">{item.category}</td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${item.type === 'VEG' ? 'bg-green-100 text-green-700' :
                    item.type === 'EGG' ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'
                    }`}>
                    {item.type}
                  </span>
                </td>
                <td className="px-6 py-4 text-gray-800">₹{item.price}</td>
                <td className="px-6 py-4 text-xs text-gray-500">
                  {item.variants?.length ? item.variants.map(v => `${v.name} (₹${v.price})`).join(', ') : 'None'}
                </td>
                <td className="px-6 py-4 text-right space-x-2">
                  <button onClick={() => setEditingItem(item)} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"><Edit2 size={16} /></button>
                  <button onClick={() => deleteItem(item.id)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg"><Trash2 size={16} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editingItem && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden max-h-[90vh] flex flex-col">
            <div className="p-6 border-b flex justify-between items-center bg-gray-50">
              <h2 className="text-xl font-bold">{isAdding ? 'Add New Item' : 'Edit Item'}</h2>
              <button onClick={() => setEditingItem(null)} className="text-gray-400 hover:text-gray-600"><X size={24} /></button>
            </div>

            <div className="p-6 space-y-4 overflow-y-auto">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-sm font-semibold text-gray-600">Item Name</label>
                  <input
                    className="w-full p-2 border rounded-lg"
                    value={editingItem.name}
                    onChange={e => setEditingItem({ ...editingItem, name: e.target.value })}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-semibold text-gray-600">Category</label>
                  <select
                    className="w-full p-2 border rounded-lg"
                    value={editingItem.category}
                    onChange={e => setEditingItem({ ...editingItem, category: e.target.value })}
                  >
                    {categories.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-sm font-semibold text-gray-600">Base Price (₹)</label>
                  <input
                    type="number"
                    className="w-full p-2 border rounded-lg"
                    value={editingItem.price}
                    onChange={e => setEditingItem({ ...editingItem, price: parseFloat(e.target.value) })}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-semibold text-gray-600">Type</label>
                  <select
                    className="w-full p-2 border rounded-lg"
                    value={editingItem.type}
                    onChange={e => setEditingItem({ ...editingItem, type: e.target.value as any })}
                  >
                    <option value="VEG">VEG</option>
                    <option value="NON-VEG">NON-VEG</option>
                    <option value="EGG">EGG</option>
                  </select>
                </div>
              </div>

              <div className="border-t pt-4">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="font-bold text-gray-700">Variants (e.g. Half, Full, Dry, Gravy)</h3>
                  <button onClick={addVariant} className="text-sm text-red-600 font-bold hover:underline">+ Add Variant</button>
                </div>
                <div className="space-y-3">
                  {editingItem.variants?.map((v, idx) => (
                    <div key={v.id} className="flex gap-2 items-center">
                      <input
                        placeholder="Variant Name (Half)"
                        className="flex-1 p-2 border rounded-lg text-sm"
                        value={v.name}
                        onChange={e => {
                          const newVariants = [...(editingItem.variants || [])];
                          newVariants[idx].name = e.target.value;
                          setEditingItem({ ...editingItem, variants: newVariants });
                        }}
                      />
                      <input
                        type="number"
                        placeholder="Price"
                        className="w-24 p-2 border rounded-lg text-sm"
                        value={v.price}
                        onChange={e => {
                          const newVariants = [...(editingItem.variants || [])];
                          newVariants[idx].price = parseFloat(e.target.value);
                          setEditingItem({ ...editingItem, variants: newVariants });
                        }}
                      />
                      <button onClick={() => removeVariant(v.id)} className="p-2 text-gray-400 hover:text-red-500"><Trash2 size={16} /></button>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-6 border-t bg-gray-50 flex justify-end gap-3">
              <button onClick={() => setEditingItem(null)} className="px-6 py-2 border rounded-lg font-medium hover:bg-white transition-colors">Cancel</button>
              <button onClick={handleSave} className="px-6 py-2 bg-red-600 text-white rounded-lg font-bold shadow-lg hover:bg-red-700 transition-colors flex items-center gap-2">
                <Save size={18} /> Save Item
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};