"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Snackbar } from "@/app/ui/snackbar";

type Item = {
  transactionsItemId: number; quantity: string; unitPrice: string; subtotal: string;
  service: { serviceName: string; unit: string; category: { categoryName: string } | null };
};
type Receipt = {
  transactionsId: number; transactionDate: string; dueDate: string; updatedDate: string | null;
  totalPrice: string; discount: string; paidAmount: string; isPaid: boolean; note: string | null;
  customer: { name: string; phoneNumber: string };
  transactionsItem: Item[];
};

const box = "border rounded-lg p-2 h-11 w-full";
const number = (v: string | number) => Number(v).toLocaleString("id-ID");
const date = (v: string) => new Date(v).toLocaleString("id-ID", { dateStyle: "short", timeStyle: "short" });
const row = (label: string, value: string | number) => `${label.padEnd(12)}: ${value}`;

// A paid order is always paid in full. Otherwise show the deposit.
const paid = (r: Receipt) => Number(r.isPaid ? r.totalPrice : r.paidAmount);

// The receipt template. Change the shop's text here.
function receiptText(r: Receipt) {
  return [
    "Wijaya Laundry Express",
    "Jl. Taman Baruna No. 16",
    "Jimbaran",
    "No WA: +6285168920668",
    "",
    row("Nota No", r.transactionsId),
    row("Nama", r.customer.name),
    row("Masuk", date(r.transactionDate)),
    row("Selesai", date(r.dueDate)),
    "",
    "Layanan     :",
    ...r.transactionsItem.map(({ service, quantity, subtotal }) => {
      const category = service.category ? ` (${service.category.categoryName})` : "";
      return `- ${service.serviceName}${category}: ${number(quantity)} ${service.unit} = Rp${number(subtotal)}`;
    }),
    "",
    row("Sub total", `Rp. ${number(Number(r.totalPrice) + Number(r.discount))}`),
    row("Diskon", `Rp. ${number(r.discount)}`),
    row("Bayar", `Rp. ${number(paid(r))}`),
    row("Total", `Rp. ${number(r.totalPrice)}`),
    "",
    `Status: ${r.isPaid ? "Lunas" : "Belum Bayar"}`,
    "",
    ...(r.note ? [r.note, ""] : []),
    "Terima kasih telah mempercayai toko kami! Semoga sehat selalu",
    "Wijaya Laundry Express",
  ].join("\n");
}

const dashedLine = "border-t border-dashed border-black my-1.5";
// One row: label on the left, value on the right.
function Line({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="flex justify-between gap-2">
      <span className="shrink-0">{label}</span>
      <span className="text-right">{value}</span>
    </div>
  );
}

// The printed receipt. The printer enlarges it by about 10%, so 42 mm here fits its 48 mm print area.
function PrintReceipt({ r }: { r: Receipt }) {
  return (
      <div className="mx-auto w-[42mm] break-words bg-white py-1 font-[Arial,sans-serif] text-[12px] font-semibold leading-snug text-black">
      <div className="text-center">
        <p className="text-[13px] font-bold">WIJAYA LAUNDRY EXPRESS</p>
        <p>Jl. Taman Baruna No. 16</p>
        <p>Jimbaran</p>
        <p>No WA: 0851 6892 0668</p>
      </div>

      <hr className={dashedLine} />
      <Line label="No Nota" value={r.transactionsId} />
      <hr className={dashedLine} />
      <p className="text-center text-[22px] font-bold leading-tight">{r.customer.name}</p>
      <hr className={dashedLine} />

      <Line label="Masuk" value={date(r.transactionDate)} />
      <Line label="Selesai" value={date(r.dueDate)} />
      <hr className={dashedLine} />

      {r.transactionsItem.map(({ transactionsItemId, service, quantity, unitPrice, subtotal }) => (
        <div key={transactionsItemId} className="mb-1">
          <p>{service.serviceName}{service.category && ` (${service.category.categoryName})`}</p>
          <Line label={`${number(quantity)} ${service.unit} x ${number(unitPrice)}`} value={number(subtotal)} />
        </div>
      ))}
      <hr className={dashedLine} />

      <Line label="Status" value={r.isPaid ? "Lunas" : "Belum Bayar"} />
      <Line label="Sub total" value={number(Number(r.totalPrice) + Number(r.discount))} />
      <Line label="Diskon" value={number(r.discount)} />
      <div className="text-[15px] font-bold"><Line label="Total" value={`Rp ${number(r.totalPrice)}`} /></div>
      <Line label="Bayar" value={number(paid(r))} />
      <hr className={dashedLine} />

      {r.note && <><p>{r.note}</p><hr className={dashedLine} /></>}
      <p className="text-center">Terima kasih telah mempercayai toko kami! Semoga sehat selalu</p>
    </div>
  );
}

export default function ReceiptPage() {
  const { id } = useParams();
  const [data, setData] = useState<Receipt | null>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    api(`/api/transactions/${id}`).then(setData).catch((e) => setError(e.message));
  }, [id]);

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    try {
      setData(await api(`/api/transactions/${id}/receipt`, {
        discount: Number(f.get("discount")),
        paidAmount: Number(f.get("paidAmount")),
        note: f.get("note"),
      }));
      setMessage("Saved");
    } catch (err) {
      setMessage((err as Error).message);
    }
  }

  if (!data) return <p className="p-4">{error || "Loading..."}</p>;

  const text = receiptText(data);
  const whatsapp = `https://wa.me/${data.customer.phoneNumber}?text=${encodeURIComponent(text)}`;

  return (
    // For 80 mm paper, use print:w-[80mm].
    <div className="mx-auto w-full max-w-sm p-4 print:mx-0 print:w-[42mm] print:max-w-none print:p-0">
      <style>{`@page { margin: 0; }`}</style>
      <PrintReceipt r={data} />

      <div className="mt-6 flex flex-col gap-6 print:hidden">
        <div className="flex gap-2">
          <button onClick={() => window.print()} className="h-11 flex-1 rounded-lg bg-neutral-900 text-white">Print</button>
          <a href={whatsapp} target="_blank" rel="noreferrer"
            className="flex h-11 flex-1 items-center justify-center rounded-lg bg-green-700 text-white">WhatsApp</a>
        </div>

        <form key={data.updatedDate} onSubmit={save} className="flex flex-col gap-3 border-t pt-4">
          <h2 className="font-bold">Edit receipt</h2>
          <label>Discount (Rp)
            <input name="discount" type="number" min="0" defaultValue={Number(data.discount)} className={box} />
          </label>
          <label>Already paid (Rp)
            <input name="paidAmount" type="number" min="0" defaultValue={paid(data)} className={box} />
          </label>
          <label>Note
            <input name="note" maxLength={200} placeholder="Example: Kr. Hitam" defaultValue={data.note ?? ""} className={box} />
          </label>
          <button className="h-11 rounded-lg border">Save receipt</button>
        </form>

        <button className="h-11 rounded-lg border" onClick={() => window.location.href = "/dashboard/transactions"}>
          Back
        </button>
        <Snackbar message={message} setMessage={setMessage} />
      </div>
    </div>
  );
}