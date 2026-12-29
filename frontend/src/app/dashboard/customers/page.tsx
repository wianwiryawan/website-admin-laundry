"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Snackbar } from "@/app/ui/snackbar";

type Customer = { customerId: number; name: string; phoneNumber: string };
const box = "border rounded-lg p-2 min-w-0";
const button = "rounded-lg bg-green-700 text-white p-2";
const buttonRed = "rounded-lg bg-red-700 text-white p-2";
export default function CustomersPage() {
  const [list, setList] = useState<Customer[]>([]);
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");
  const [rows, setRows] = useState([0]);

  const load = () => api("/api/customers").then(setList).catch((e) => setMessage(e.message));

  useEffect(() => {
    if (!localStorage.getItem("token")) window.location.href = "/auth";
    else load();
  }, []);

  async function save(e: React.FormEvent<HTMLFormElement>, path: string, toBody: (f: FormData) => object) {
    e.preventDefault();
    const form = e.currentTarget;
    try {
      await api(path, toBody(new FormData(form)));
      form.reset();
      if (path === "/api/transactions/add") setRows([0]);
      setMessage("Saved");
      load();
    } catch (err) {
      setMessage((err as Error).message);
    }
  }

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
      <h1 className="text-xl font-bold">New Customers</h1>
      <form className="flex flex-col gap-2" onSubmit={(e) => save(e, "/api/customers/add", (f) => ({
        name: f.get("name"),
        phoneNumber: f.get("phone"),
      }))}>
        <input name="name" placeholder="Name" required className={box} />
        <input name="phone" placeholder="WhatsApp number" required className={box} />
        <button className={button}>Add customer</button>
      </form>

      <h1 className="text-xl font-bold">Customers</h1>

      <Snackbar message={message} setMessage={setMessage} />
      <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name or number" className={box} />
      {shown.map((c) => (
        <form key={c.customerId} onSubmit={(e) => edit(e, c.customerId)} className="flex gap-2">
          <input name="name" defaultValue={c.name} required className={`${box} flex-1`} />
          <input name="phone" defaultValue={c.phoneNumber} required className={`${box} flex-1`} />
          <button className={button}>Save</button>
        </form>
      ))}
    </div>
  );
}