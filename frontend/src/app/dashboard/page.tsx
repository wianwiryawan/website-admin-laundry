"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";

type Order = { totalPrice: string; isPaid: boolean; progress: number; transactionDate: string; dueDate: string; paidDate: string | null };

export default function Dashboard() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!localStorage.getItem("token")) window.location.href = "/auth";
    else api("/api/transactions").then(setOrders).catch((e) => setError(e.message));
  }, []);

  const today = new Date().toDateString();
  const isToday = (d: string) => new Date(d).toDateString() === today;
  const sum = (list: Order[]) => "Rp" + list.reduce((t, o) => t + Number(o.totalPrice), 0).toLocaleString("id-ID");

  const newToday = orders.filter((o) => isToday(o.transactionDate));
  const unpaid = orders.filter((o) => !o.isPaid);
  const due = orders.filter((o) => o.progress < 2 && (isToday(o.dueDate) || new Date(o.dueDate) < new Date()));
  const paidToday = orders.filter((o) => o.paidDate && isToday(o.paidDate));

  const cards = [
    { title: "Paid today", value: sum(paidToday), note: `${paidToday.length} orders` },
    { title: "Orders today", value: newToday.length, note: sum(newToday) },
    { title: "Unpaid", value: unpaid.length, note: sum(unpaid) },
    { title: "Due today or late", value: due.length, note: "not ready yet" },
  ];

  return (
    <div className="p-4 flex flex-col gap-4">
      <h1 className="text-xl font-bold">Wijaya Laundry Express</h1>
      {error && <p>{error}</p>}
      <div className="grid gap-4 md:grid-cols-4">
        {cards.map((c) => (
          <div key={c.title} className="border rounded-xl p-4">
            <p className="text-sm text-neutral-500">{c.title}</p>
            <p className="text-3xl font-bold">{c.value}</p>
            <p className="text-sm">{c.note}</p>
          </div>
        ))}
      </div>
    </div>
  );
}