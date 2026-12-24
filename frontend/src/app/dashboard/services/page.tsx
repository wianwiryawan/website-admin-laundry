"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";

type Service = { serviceId: number; serviceName: string; price: string; unit: string; duration: number };
const box = "border rounded-lg p-2";

export default function ServicesPage() {
  const [list, setList] = useState<Service[]>([]);
  const [message, setMessage] = useState("");

  const load = () => api("/api/laundry-services").then(setList).catch((e) => setMessage(e.message));

  useEffect(() => { load(); }, []);

  async function add(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    try {
      await api("/api/laundry-services/add", {
        serviceName: f.get("name"),
        price: f.get("price"),
        unit: f.get("unit"),
        duration: Number(f.get("days")) * 24,
      });
      form.reset();
      setMessage("Saved");
      load();
    } catch (err) {
      setMessage((err as Error).message);
    }
  }

  async function remove(s: Service) {
    if (!confirm(`Remove ${s.serviceName}?`)) return;
    try {
      await api(`/api/laundry-services/delete/${s.serviceId}`, undefined, "DELETE");
      load();
    } catch (err) {
      setMessage((err as Error).message);
    }
  }

  return (
    <div className="mx-auto w-full max-w-xl p-4 flex flex-col gap-4">
      {message && <p>{message}</p>}
      <form onSubmit={add} className="flex flex-col gap-2">
        <h2 className="font-bold">New service</h2>
        <input name="name" placeholder="Service name" required className={box} />
        <input name="price" type="number" min="1" placeholder="Price (Rp)" required className={box} />
        <select name="unit" className={box}>
          <option value="kg">per kg</option>
          <option value="pcs">per piece</option>
        </select>
        <input name="days" type="number" min="1" placeholder="Finished in (days)" required className={box} />
        <button className="rounded-lg bg-neutral-900 text-white p-2">Add service</button>
      </form>
      <ul className="flex flex-col gap-2">
        {list.map((s) => (
          <li key={s.serviceId} className={`${box} flex justify-between`}>
            <span>{s.serviceName}: Rp{Number(s.price).toLocaleString("id-ID")}/{s.unit}, {s.duration / 24} days</span>
            <button onClick={() => remove(s)} className="text-red-600 underline">Remove</button>
          </li>
        ))}
      </ul>
    </div>
  );
}