"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";

type Order = {
  totalPrice: string; isPaid: boolean; transactionDate: string; paidDate: string | null;
  transactionsItem: { quantity: string; subtotal: string; service: { serviceName: string; unit: string } }[];
};

const rp = (n: number) => "Rp" + n.toLocaleString("id-ID");
const monthOf = (d: string | Date) => {
  const date = new Date(d);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
};

export default function ReportsPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [month, setMonth] = useState(monthOf(new Date()));
  const [error, setError] = useState("");

  useEffect(() => {
    if (!localStorage.getItem("token")) window.location.href = "/auth";
    else api("/api/transactions").then(setOrders).catch((e) => setError(e.message));
  }, []);

  const taken = orders.filter((o) => monthOf(o.transactionDate) === month);
  const received = orders
    .filter((o) => o.paidDate && monthOf(o.paidDate) === month)
    .reduce((t, o) => t + Number(o.totalPrice), 0);

  const byService: Record<string, { quantity: number; total: number; unit: string }> = {};
  for (const item of taken.flatMap((o) => o.transactionsItem)) {
    const row = (byService[item.service.serviceName] ??= { quantity: 0, total: 0, unit: item.service.unit });
    row.quantity += Number(item.quantity);
    row.total += Number(item.subtotal);
  }

  return (
    <div className="mx-auto w-full max-w-xl p-4 flex flex-col gap-4">
      <h1 className="text-xl font-bold">Monthly report</h1>
      {error && <p>{error}</p>}
      <input type="month" value={month} onChange={(e) => setMonth(e.target.value)} className="border rounded-lg p-2" />
      <p>Orders taken: <b>{taken.length}</b></p>
      <p>Value of orders: <b>{rp(taken.reduce((t, o) => t + Number(o.totalPrice), 0))}</b></p>
      <p>Money received: <b>{rp(received)}</b></p>

      <table className="w-full text-left">
        <thead><tr><th>Service</th><th>Quantity</th><th>Value</th></tr></thead>
        <tbody>
          {Object.entries(byService).map(([name, row]) => (
            <tr key={name} className="border-t">
              <td>{name}</td><td>{row.quantity.toFixed(2)} {row.unit}</td><td>{rp(row.total)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}