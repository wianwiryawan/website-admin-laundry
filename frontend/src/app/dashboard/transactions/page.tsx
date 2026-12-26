"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Service, groupServices } from "@/lib/services";

type Customer = { customerId: number; name: string; phoneNumber: string };
type Transaction = { transactionsId: number; totalPrice: string; transactionDate: string; dueDate: string; isPaid: boolean; customer: Customer; progress: number };

const box = "border rounded-lg p-2";
const button = "rounded-lg bg-neutral-900 text-white p-2";
const steps = ["Received", "Washing", "Ready", "Picked up"];
const toIso = (v: FormDataEntryValue | null) => (v ? new Date(String(v)).toISOString() : undefined);
const dateTime = (v: string) => new Date(v).toLocaleString("id-ID", { dateStyle: "short", timeStyle: "short" });

function readyLink(t: Transaction) {
  const text = [
    `Halo ${t.customer.name},`,
    `cucian Anda (Nota #${t.transactionsId}) sudah selesai dan bisa diambil.`,
    t.isPaid ? "Status: LUNAS" : `Total yang perlu dibayar: Rp${Number(t.totalPrice).toLocaleString("id-ID")}`,
    "Terima kasih - Wijaya Laundry Express",
  ].join("\n");
  return `https://wa.me/${t.customer.phoneNumber}?text=${encodeURIComponent(text)}`;
}

export default function TransactionsPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [list, setList] = useState<Transaction[]>([]);
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [rows, setRows] = useState([0]);

  async function load() {
    try {
      setCustomers(await api("/api/customers"));
      setList(await api("/api/transactions"));
      setServices(await api("/api/laundry-services"));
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
      if (path === "/api/transactions/add") setRows([0]);
      setMessage("Saved");
      load();
    } catch (err) {
      setMessage((err as Error).message);
    }
  }

  async function update(id: number, body: object) {
    try {
      await api(`/api/transactions/${id}/status`, body);
      setMessage("Saved");
      load();
    } catch (err) {
      setMessage((err as Error).message);
    }
  }

  const shown = list.filter((t) => {
    const text = `${t.customer.name} ${t.customer.phoneNumber}`.toLowerCase();
    const matches = text.includes(search.toLowerCase());
    if (filter === "unpaid") return matches && !t.isPaid;
    if (filter === "active") return matches && t.progress < 3;
    return matches;
  });

  return (
    <main className="mx-auto max-w-xl p-4 flex flex-col gap-6">
      {/* <button className={button} onClick={() => {
        localStorage.removeItem("token");
        window.location.href = "/auth";
      }}>
        Log out
      </button> */}
      {message && <p>{message}</p>}

      <form className="flex flex-col gap-2" onSubmit={(e) => save(e, "/api/customers/add", (f) => ({
        name: f.get("name"),
        phoneNumber: f.get("phone"),
      }))}>
        <h2 className="font-bold">New customer</h2>
        <input name="name" placeholder="Name" required className={box} />
        <input name="phone" placeholder="WhatsApp number" required className={box} />
        <button className={button}>Add customer</button>
      </form>

      <form className="flex flex-col gap-2" onSubmit={(e) => save(e, "/api/transactions/add", (f) => ({
        customerId: Number(f.get("customerId")),
        transactionDate: toIso(f.get("transactionDate")),
        isPaid: f.get("isPaid") === "on",
        items: f.getAll("serviceId").map((serviceId, i) => ({
          serviceId: Number(serviceId),
          quantity: Number(f.getAll("quantity")[i]),
        })),
      }))}>
        <h2 className="font-bold">New transaction</h2>
        <select name="customerId" required className={box}>
          <option value="">Choose customer</option>
          {customers.map((c) => <option key={c.customerId} value={c.customerId}>{c.name} ({c.phoneNumber})</option>)}
        </select>
        {rows.map((row) => (
          <div key={row} className="flex gap-2">
            <select name="serviceId" required className={`${box} flex-1`}>
              {groupServices(services).map(([name, group]) => (
                <optgroup key={name} label={name}>
                  {group.map((s) => <option key={s.serviceId} value={s.serviceId}>{s.serviceName}: Rp{Number(s.price).toLocaleString("id-ID")}/{s.unit}</option>)}
                </optgroup>
              ))}
            </select>
            <input name="quantity" type="number" step="0.01" min="0.01" placeholder="Qty" required className={`${box} w-24`} />
            {rows.length > 1 && (
              <button type="button" className="text-red-600" onClick={() => setRows(rows.filter((r) => r !== row))}>✕</button>
            )}
          </div>
        ))}
        <button type="button" className="underline self-start" onClick={() => setRows([...rows, Date.now()])}>
          + Add service
        </button>
        <label className="flex flex-col">
          Arrival date (leave empty for now)
          <input name="transactionDate" type="datetime-local" className={box} />
        </label>
        <label><input name="isPaid" type="checkbox" /> Paid</label>
        <button className={button}>Save transaction</button>
      </form>

      <div className="flex gap-2">
        <input value={search} onChange={(e) => setSearch(e.target.value)}
          placeholder="Search name or number" className={`${box} flex-1`} />
        <select value={filter} onChange={(e) => setFilter(e.target.value)} className={box}>
          <option value="all">All</option>
          <option value="active">Not picked up</option>
          <option value="unpaid">Unpaid</option>
        </select>
      </div>

      <ul className="flex flex-col gap-2">
        {shown.map((t) => (
          <li key={t.transactionsId} className={box}>
            #{t.transactionsId} {t.customer.name}, Rp{Number(t.totalPrice).toLocaleString("id-ID")},
            {/* Change below to in {dateTime(t.transactionDate)}, ready {dateTime(t.dueDate)}, {t.isPaid ? "paid" : "unpaid"} to bring back paid or unpaid label */}
            in {dateTime(t.transactionDate)}, ready {dateTime(t.dueDate)}
            <div className="mt-2 flex gap-2">
                <select value={t.progress} className={box}
                    onChange={(e) => update(t.transactionsId, { progress: Number(e.target.value) })}>
                    {steps.map((label, i) => <option key={label} value={i}>{label}</option>)}
                </select>
                {!t.isPaid && (
                    <button className={button} onClick={() => update(t.transactionsId, { isPaid: true })}>Mark as paid</button>
                )}

                {t.isPaid && (
                    <button className={button} onClick={() => update(t.transactionsId, { isPaid: false })}>Mark as unpaid</button>
                )}

                <button className="text-red-600 underline" onClick={() => {
                  if (confirm(`Cancel order #${t.transactionsId}?`)) update(t.transactionsId, { status: 2 });
                }}>Cancel</button>

                {t.progress === 2 && (
                  <a href={readyLink(t)} target="_blank" rel="noreferrer" className="underline text-green-700 self-center">
                    Tell customer
                  </a>
                )}
            </div>
            <details className="my-2">
              <summary>Change arrival date</summary>
              <form className="flex gap-2 mt-2" onSubmit={(e) => {
                e.preventDefault();
                update(t.transactionsId, { transactionDate: toIso(new FormData(e.currentTarget).get("date")) });
              }}>
                <input name="date" type="datetime-local" required className={box} />
                <button className={button}>Save date</button>
              </form>
            </details>
            <Link className="underline" href={`/dashboard/transactions/${t.transactionsId}/receipt`}>Receipt</Link>
          </li>
        ))}
      </ul>
    </main>
  );
}