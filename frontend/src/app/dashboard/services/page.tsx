"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Category, Service, durationText, groupServices } from "@/lib/services";
import { Snackbar } from "@/app/ui/snackbar";

const box = "border rounded-lg p-2";
const button = "rounded-lg bg-green-700 text-white p-2";
const buttonRed = "rounded-lg bg-red-700 text-white p-2";

const toService = (f: FormData) => ({
  serviceName: f.get("name"),
  categoryId: Number(f.get("categoryId")) || null,
  price: f.get("price"),
  unit: f.get("unit"),
  duration: Number(f.get("duration")) * Number(f.get("hoursPer")),
});

// Used by both forms: empty for a new service, filled in when editing one
function ServiceFields({ categories, service }: { categories: Category[]; service?: Service }) {
  const inDays = !service || service.duration % 24 === 0;
  return (
    <>
      <select name="categoryId" aria-label="Category" required={!service} defaultValue={service?.category?.categoryId ?? ""} className={box}>
        <option value="">{service ? "No category" : "Choose category"}</option>
        {categories.map((c) => <option key={c.categoryId} value={c.categoryId}>{c.categoryName}</option>)}
      </select>
      <input name="name" placeholder="Service name" required maxLength={100} defaultValue={service?.serviceName} className={box} />
      <input name="price" type="number" min="1" placeholder="Price (Rp)" required defaultValue={service && Number(service.price)} className={box} />
      <select name="unit" aria-label="Unit" defaultValue={service?.unit ?? "kg"} className={box}>
        <option value="kg">per kg</option>
        <option value="pcs">per piece</option>
      </select>
      <div className="flex gap-2">
        <input name="duration" type="number" min="1" placeholder="Finished in" required
          defaultValue={service && (inDays ? service.duration / 24 : service.duration)} className={`${box} flex-1 min-w-0`} />
        <select name="hoursPer" aria-label="Days or hours" defaultValue={inDays ? "24" : "1"} className={box}>
          <option value="24">days</option>
          <option value="1">hours</option>
        </select>
      </div>
    </>
  );
}

export default function ServicesPage() {
  const [list, setList] = useState<Service[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);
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

  async function save(e: React.FormEvent<HTMLFormElement>, path: string, toBody: (f: FormData) => object, method?: string) {
    e.preventDefault();
    const form = e.currentTarget;
    try {
      await api(path, toBody(new FormData(form)), method);
      if (method === "PUT") setEditingId(null);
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
      <Snackbar message={message} setMessage={setMessage} />

      <h1 className="text-xl font-bold">New Category</h1>
      <form className="flex gap-2" onSubmit={(e) => save(e, "/api/laundry-services/categories", (f) => ({
        categoryName: f.get("categoryName"),
      }))}>
        <input name="categoryName" placeholder="New category" required className={`${box} flex-1 min-w-0`} />
        <button className={button}>Add category</button>
      </form>

      <form className="flex flex-col gap-2" onSubmit={(e) => save(e, "/api/laundry-services/add", toService)}>
        <h1 className="text-xl font-bold">New service</h1>
        <ServiceFields categories={categories} />
        <button className={button}>Add service</button>
      </form>

      {groupServices(list).map(([name, services]) => (
        <section key={name} className="flex flex-col gap-2">
          <h2 className="font-bold">{name}</h2>
          {services.map((s) => s.serviceId === editingId ? (
            <form key={s.serviceId} className="border rounded-lg p-3 flex flex-col gap-2"
              onSubmit={(e) => save(e, "/api/laundry-services/edit", (f) => ({ serviceId: s.serviceId, ...toService(f) }), "PUT")}>
              <ServiceFields categories={categories} service={s} />
              <div className="flex gap-2">
                <button type="button" className="flex-1 rounded-lg border p-2" onClick={() => setEditingId(null)}>Cancel</button>
                <button className={`${button} flex-1`}>Save</button>
              </div>
            </form>
          ) : (
            <div key={s.serviceId} className={`${box} flex items-center gap-2`}>
              <div className="min-w-0 flex-1">
                <p className="font-medium break-words">{s.serviceName}</p>
                <p className="text-sm text-neutral-500">
                  Rp{Number(s.price).toLocaleString("id-ID")}/{s.unit}, {durationText(s.duration)}
                </p>
              </div>
              <button onClick={() => setEditingId(s.serviceId)} className="rounded-lg border p-2">Edit</button>
              <button onClick={() => remove(s)} className={buttonRed}>Remove</button>
            </div>
          ))}
        </section>
      ))}
    </div>
  );
}