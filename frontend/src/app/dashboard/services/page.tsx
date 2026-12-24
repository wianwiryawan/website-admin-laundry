"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Category, Service, durationText, groupServices } from "@/lib/services";

const box = "border rounded-lg p-2";
const button = "rounded-lg bg-neutral-900 text-white p-2";

export default function ServicesPage() {
  const [list, setList] = useState<Service[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [message, setMessage] = useState("");

  async function load() {
    try {
      setCategories(await api("/api/laundry-services/categories"));
      setList(await api("/api/laundry-services"));
    } catch (err) {
      setMessage((err as Error).message);
    }
  }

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
    <div className="mx-auto w-full max-w-xl p-4 flex flex-col gap-6">
      {message && <p>{message}</p>}

      <form className="flex gap-2" onSubmit={(e) => save(e, "/api/laundry-services/categories", (f) => ({
        categoryName: f.get("categoryName"),
      }))}>
        <input name="categoryName" placeholder="New category" required className={`${box} flex-1 min-w-0`} />
        <button className={button}>Add category</button>
      </form>

      <form className="flex flex-col gap-2" onSubmit={(e) => save(e, "/api/laundry-services/add", (f) => ({
        serviceName: f.get("name"),
        categoryId: Number(f.get("categoryId")),
        price: f.get("price"),
        unit: f.get("unit"),
        duration: Number(f.get("duration")) * Number(f.get("hoursPer")),
      }))}>
        <h2 className="font-bold">New service</h2>
        <select name="categoryId" required className={box}>
          <option value="">Choose category</option>
          {categories.map((c) => <option key={c.categoryId} value={c.categoryId}>{c.categoryName}</option>)}
        </select>
        <input name="name" placeholder="Service name" required className={box} />
        <input name="price" type="number" min="1" placeholder="Price (Rp)" required className={box} />
        <select name="unit" className={box}>
          <option value="kg">per kg</option>
          <option value="pcs">per piece</option>
        </select>
        <div className="flex gap-2">
          <input name="duration" type="number" min="1" placeholder="Finished in" required className={`${box} flex-1 min-w-0`} />
          <select name="hoursPer" className={box}>
            <option value="24">days</option>
            <option value="1">hours</option>
          </select>
        </div>
        <button className={button}>Add service</button>
      </form>

      {groupServices(list).map(([name, services]) => (
        <section key={name} className="flex flex-col gap-2">
          <h2 className="font-bold">{name}</h2>
          {services.map((s) => (
            <div key={s.serviceId} className={`${box} flex justify-between`}>
              <span>{s.serviceName}: Rp{Number(s.price).toLocaleString("id-ID")}/{s.unit}, {durationText(s.duration)}</span>
              <button onClick={() => remove(s)} className="text-red-600 underline">Remove</button>
            </div>
          ))}
        </section>
      ))}
    </div>
  );
}