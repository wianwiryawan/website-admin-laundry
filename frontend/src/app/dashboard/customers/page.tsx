"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";

type Customer = { customerId: number; name: string; phoneNumber: string };
const box = "border rounded-lg p-2 min-w-0";

export default function CustomersPage() {
  const [list, setList] = useState<Customer[]>([]);
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");

  const load = () => api("/api/customers").then(setList).catch((e) => setMessage(e.message));

  useEffect(() => {
    if (!localStorage.getItem("token")) window.location.href = "/auth";
    else load();
  }, []);

  async function edit(e: React.FormEvent<HTMLFormElement>, id: number) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    try {
      await api(`/api/customers/${id}/edit`, { name: f.get("name"), phoneNumber: f.get("phone") });
      setMessage("Saved");
      load();
    } catch (err) {
      setMessage((err as Error).message);
    }
  }

  const shown = list.filter((c) => `${c.name} ${c.phoneNumber}`.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="mx-auto w-full max-w-xl p-4 flex flex-col gap-3">
      <h1 className="text-xl font-bold">Customers</h1>
      {message && <p>{message}</p>}
      <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name or number" className={box} />
      {shown.map((c) => (
        <form key={c.customerId} onSubmit={(e) => edit(e, c.customerId)} className="flex gap-2">
          <input name="name" defaultValue={c.name} required className={`${box} flex-1`} />
          <input name="phone" defaultValue={c.phoneNumber} required className={`${box} flex-1`} />
          <button className="rounded-lg bg-neutral-900 text-white px-3">Save</button>
        </form>
      ))}
    </div>
  );
}