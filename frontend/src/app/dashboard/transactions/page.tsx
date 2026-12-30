"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Service, durationText, groupServices } from "@/lib/services";
import { Snackbar } from "@/app/ui/snackbar";
import { SearchSelect } from "@/app/ui/search-select";

type Customer = { customerId: number; name: string; phoneNumber: string };
type Transaction = { transactionsId: number; totalPrice: string; paidAmount: string; transactionDate: string; dueDate: string; isPaid: boolean; customer: Customer; progress: number };

const box = "border rounded-lg p-2";
const button = "rounded-lg bg-green-700 text-white p-2";
const buttonAmber = "rounded-lg bg-amber-700 text-white p-2";
const steps = ["Received", "Washing", "Ready", "Picked up"];
const toIso = (v: FormDataEntryValue | null) => (v ? new Date(String(v)).toISOString() : undefined);
const dateTime = (v: string) => new Date(v).toLocaleString("id-ID", { dateStyle: "short", timeStyle: "short" });

function readyLink(t: Transaction) {
  const text = [
    `Halo ${t.customer.name},`,
    `cucian Anda (Nota #${t.transactionsId}) sudah selesai dan bisa diambil.`,
        t.isPaid ? "Status: LUNAS" : `Total yang perlu dibayar: Rp${(Number(t.totalPrice) - Number(t.paidAmount)).toLocaleString("id-ID")}`,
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
  const [formKey, setFormKey] = useState(0);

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
      if (path === "/api/transactions/add") {
        setRows([0]);
        setFormKey((k) => k + 1); // a new key gives an empty form
      }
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
  
  const customerOptions = customers.map((c) => ({
    value: c.customerId,
    label: `${c.name} (${c.phoneNumber})`,
    search: `${c.name} ${c.phoneNumber} ${c.phoneNumber.replace(/^\+?62/, "0")}`, // finds 62851... and 0851...
  }));

    const serviceOptions = groupServices(services).flatMap(([category, group]) => group.sort((a, b) => a.duration - b.duration).map((s) => ({
    value: s.serviceId,
    label: `${s.serviceName} (${category}): Rp${Number(s.price).toLocaleString("id-ID")}/${s.unit}, ${durationText(s.duration)}`,
    search: `${s.serviceName} ${category}`,
    group: category,
  })));

  return (
    <div className="mx-auto w-full max-w-xl p-4 flex flex-col gap-6">
      <Snackbar message={message} setMessage={setMessage} />

      <h1 className="text-xl font-bold">New Customers</h1>
      <form className="flex flex-col gap-2" onSubmit={(e) => save(e, "/api/customers/add", (f) => ({
        name: f.get("name"),
        phoneNumber: f.get("phone"),
      }))}>
        <input name="name" placeholder="Name" required className={box} />
        <input name="phone" placeholder="WhatsApp number" required className={box} />
        <button className={button}>Add customer</button>
      </form>

      <h1 className="text-xl font-bold">New transaction</h1>
      <form key={formKey} className="flex flex-col gap-2" onSubmit={(e) => save(e, "/api/transactions/add", (f) => ({
        customerId: Number(f.get("customerId")),
        transactionDate: toIso(f.get("transactionDate")),
        isPaid: f.get("isPaid") === "on",
        items: f.getAll("serviceId").map((serviceId, i) => ({
          serviceId: Number(serviceId),
          quantity: Number(f.getAll("quantity")[i]),
        })),
      }))}>
        <SearchSelect name="customerId" options={customerOptions} placeholder="Search customer name or number" />
        {rows.map((row) => (
          <div key={row} className="flex gap-2">
            <SearchSelect name="serviceId" options={serviceOptions} placeholder="Search service or category" />
            <input name="quantity" type="number" step="0.01" min="0.01" placeholder="Qty" required className={`${box} w-24`} />
            {rows.length > 1 && (
              <button type="button" className="text-red-600" onClick={() => setRows(rows.filter((r) => r !== row))}>✕</button>
            )}
          </div>
        ))}
        <button type="button" className={button} onClick={() => setRows([...rows, Date.now()])}>
          + Add service
        </button>
        <label className="flex flex-col">
          Arrival date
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
                    <li key={t.transactionsId} className="border rounded-xl p-4 flex flex-col gap-3">
            <div className="flex justify-between gap-3">
              <div className="min-w-0">
                <p className="font-semibold truncate">{t.customer.name}</p>
                <p className="text-sm text-neutral-500">#{t.transactionsId}</p>
              </div>
              <div className="shrink-0 text-right">
                <p className="font-semibold">Rp{Number(t.totalPrice).toLocaleString("id-ID")}</p>
                <span className={`rounded-full px-2 py-0.5 text-xs ${t.isPaid ? "bg-green-100 text-green-800" : "bg-amber-100 text-amber-800"}`}>
                  {t.isPaid ? "Paid" : "Unpaid"}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-sm">
              <p><span className="block text-neutral-500">Arrived</span>{dateTime(t.transactionDate)}</p>
              <p><span className="block text-neutral-500">Ready by</span>{dateTime(t.dueDate)}</p>
            </div>

            <div className="flex gap-2">
              <select value={t.progress} aria-label="Progress" className={`${box} h-11 min-w-0 flex-1`}
                onChange={(e) => update(t.transactionsId, { progress: Number(e.target.value) })}>
                {steps.map((label, i) => <option key={label} value={i}>{label}</option>)}
              </select>
              {!t.isPaid && (
                <button className={`${button} h-11 flex-1 bg-green-700 text-white`} onClick={() => update(t.transactionsId, { isPaid: true })}>
                  Mark as paid
                </button>
              )}
              {t.isPaid && (
                <button className={`${buttonAmber} h-11 flex-1`} onClick={() => update(t.transactionsId, { isPaid: false })}>
                  Mark as unpaid
                </button>
              )}
            </div>

            {t.progress === 2 && (
              <a href={readyLink(t)} target="_blank" rel="noreferrer"
                className="flex h-11 items-center justify-center rounded-lg bg-green-700 text-white">
                Tell customer
              </a>
            )}

            <details className="border-t pt-1">
              <summary className="cursor-pointer py-2 text-sm text-neutral-600">More options</summary>
              <div className="flex flex-col gap-3 pt-2">
                <Link className="flex h-11 items-center justify-center rounded-lg border"
                  href={`/dashboard/transactions/${t.transactionsId}/receipt`}>
                  Receipt
                </Link>
                <form className="flex flex-col gap-2" onSubmit={(e) => {
                  e.preventDefault();
                  update(t.transactionsId, { transactionDate: toIso(new FormData(e.currentTarget).get("date")) });
                }}>
                  <label className="flex flex-col gap-1 text-sm">
                    Change arrival date
                    <input name="date" type="datetime-local" required className={`${box} h-11 w-full min-w-0 text-base`} />
                  </label>
                  <button className="h-11 rounded-lg border">Save date</button>
                </form>
                {t.isPaid && (
                  <button className="h-11 rounded-lg border" onClick={() => update(t.transactionsId, { isPaid: false })}>
                    Mark as unpaid
                  </button>
                )}
                <button className="h-11 rounded-lg border border-red-200 text-red-600" onClick={() => {
                  if (confirm(`Cancel order #${t.transactionsId}?`)) update(t.transactionsId, { status: 2 });
                }}>
                  Cancel order
                </button>
              </div>
            </details>
          </li>
        ))}
      </ul>
    </div>
  );
}