import React from 'react';
import { Order } from '../types';

interface ReceiptProps {
  order: Order | null;
}

export const Receipt: React.FC<ReceiptProps> = ({ order }) => {
  if (!order) return null;

  return (
    <div id="printable-receipt" className="hidden pb-8">
      <div className="flex flex-col items-center mb-2 border-b border-black pb-1 border-dashed">
        <h1 className="text-sm font-bold uppercase tracking-wide">The 5th Palate</h1>
        <p className="text-[10px]">Taste of Himalayas</p>
        <p className="text-[9px] mt-0.5">123 Food Street, Delicious City</p>
        <p className="text-[9px]">Ph: +91 98765 43210</p>
      </div>

      <div className="flex justify-between text-[10px] mb-1 font-bold">
        <span>#{order.displayId}</span>
        <span>{new Date(order.timestamp).toLocaleDateString()}</span>
      </div>
      <div className="flex justify-between text-[10px] mb-1 border-b border-black pb-1 border-dashed">
        <span>Tbl: {order.tableNumber || '-'}</span>
        <span>{new Date(order.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
      </div>

      <table className="w-full text-[10px] mb-2 leading-tight">
        <thead>
          <tr className="border-b border-black border-dashed text-left">
            <th className="py-0.5 w-[55%]">Item</th>
            <th className="py-0.5 text-right w-[15%]">Qty</th>
            <th className="py-0.5 text-right w-[30%]">Amt</th>
          </tr>
        </thead>
        <tbody>
          {order.items.map((item, idx) => (
            <tr key={idx}>
              <td className="py-0.5 pr-1 align-top">
                <div className="truncate w-full">{item.name}</div>
                {item.selectedVariant && <span className="block italic text-[8px] leading-none">({item.selectedVariant.name})</span>}
              </td>
              <td className="py-0.5 text-right align-top">{item.quantity}</td>
              <td className="py-0.5 text-right align-top">
                {((item.selectedVariant?.price || item.price) * item.quantity).toFixed(2)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="border-t border-black border-dashed pt-1">
        <div className="flex justify-between text-[10px] mb-0.5">
          <span>Subtotal</span>
          <span>₹{(order.subtotal || (order.total / 1.05)).toFixed(2)}</span>
        </div>

        {order.chargesSnapshot ? (
          order.chargesSnapshot.map(charge => (
            <div key={charge.id} className="flex justify-between text-[10px] mb-0.5">
              <span>{charge.name} {charge.type === 'PERCENT' ? `(${charge.value}%)` : ''}</span>
              <span>
                {charge.type === 'PERCENT'
                  ? `₹${((order.subtotal || (order.total / 1.05)) * (charge.value / 100)).toFixed(2)}`
                  : `₹${charge.value.toFixed(2)}`}
              </span>
            </div>
          ))
        ) : (
          <div className="flex justify-between text-[10px] mb-0.5">
            <span>GST (5%)</span>
            <span>₹{(order.total - (order.total / 1.05)).toFixed(2)}</span>
          </div>
        )}

        <div className="flex justify-between font-bold text-sm border-t border-black border-dashed pt-1 mt-1">
          <span>TOTAL</span>
          <span>₹{order.total.toFixed(2)}</span>
        </div>
      </div>

      <div className="mt-2 text-center text-[9px] leading-tight pb-8">
        <p>Thank you!</p>
        <p>Visit again.</p>
        <div className="h-8"></div> {/* Extra spacer for cutter */}
      </div>
    </div>
  );
};