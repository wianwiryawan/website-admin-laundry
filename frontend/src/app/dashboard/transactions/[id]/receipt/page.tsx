"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";

type Item = { transactionsItemId: number; quantity: string; unitPrice: string; subtotal: string; service: { serviceName: string; unit: string } };
type Receipt = {
  transactionsId: number; transactionDate: string; dueDate: string; totalPrice: string; isPaid: boolean;
  customer: { name: string; phoneNumber: string };
  transactionsItem: Item[];
};

const rp = (v: string) => "Rp" + Number(v).toLocaleString("id-ID");
const date = (v: string) => new Date(v).toLocaleString("id-ID", { dateStyle: "short", timeStyle: "short" });

export default function ReceiptPage() {
  const { id } = useParams();
  const [data, setData] = useState<Receipt | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api(`/api/transactions/${id}`).then(setData).catch((e) => setError(e.message));
  }, [id]);

  if (!data) return <p className="p-4">{error || "Loading..."}</p>;

  const lines = [
    "Wijaya Laundry Express",
    `Nota #${data.transactionsId}`,
    `Nama: ${data.customer.name}`,
    `Masuk: ${date(data.transactionDate)}`,
    `Selesai: ${date(data.dueDate)}`,
    ...data.transactionsItem.map((i) =>
      `${i.service.serviceName}: ${Number(i.quantity)} ${i.service.unit} x ${rp(i.unitPrice)} = ${rp(i.subtotal)}`),
    `Total: ${rp(data.totalPrice)}`,
    data.isPaid ? "LUNAS" : "BELUM LUNAS",
    "Terima kasih!",
  ];

  const whatsapp = `https://wa.me/${data.customer.phoneNumber}?text=${encodeURIComponent(lines.join("\n"))}`;

  return (
    // For 80 mm paper, use print:w-[80mm].
    <main className="mx-auto w-full max-w-xs p-4 print:mx-0 print:w-[58mm] print:max-w-none print:p-1">
      <style>{`@page { margin: 0; }`}</style>
      <pre className="whitespace-pre-wrap font-mono text-sm print:text-[11px] print:leading-tight print:text-black">{lines.join("\n")}</pre>
      <div className="mt-4 flex gap-3 print:hidden">
        <button onClick={() => window.print()} className="rounded-lg bg-neutral-900 text-white px-4 py-2">Print</button>
        <a href={whatsapp} target="_blank" rel="noreferrer" className="rounded-lg border px-4 py-2">WhatsApp</a>
        <Link href="/dashboard/transactions" className="py-2 underline">Back</Link>
      </div>
    </main>
  );
}