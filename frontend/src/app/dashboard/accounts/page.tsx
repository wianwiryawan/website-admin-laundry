"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Snackbar } from "@/app/ui/snackbar";

type Account = { userId: number; name: string; email: string; role: number; status: number };
const box = "border rounded-lg p-2 h-11 w-full";

export default function AccountsPage() {
  const [me, setMe] = useState<{ email: string; role: number } | null>(null);
  const [list, setList] = useState<Account[]>([]);
  const [message, setMessage] = useState("");

  const load = () => api("/api/users").then(setList).catch((e) => setMessage(e.message));

  useEffect(() => {
    if (!localStorage.getItem("token")) {
      window.location.href = "/auth";
      return;
    }
    api("/api/users/me").then((user) => {
      if (user.role !== 0) {
        window.location.href = "/dashboard"; // staff can't use this page
        return;
      }
      setMe(user);
      load();
    }).catch((e) => setMessage(e.message));
  }, []);

  async function send(path: string, body?: object, method?: string) {
    try {
      await api(path, body, method);
      setMessage("Saved");
      load();
      return true;
    } catch (err) {
      setMessage((err as Error).message);
      return false;
    }
  }

  async function add(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    const email = String(f.get("email")).trim().toLowerCase();
    const saved = await send("/api/users/add", {
      name: String(f.get("name")).trim(),
      email,
      username: email.replace(/[^a-z0-9]/g, "_"), // required by the database, not used to log in
      password: f.get("password"),
      role: Number(f.get("role")),
      status: 1,
    });
    if (saved) form.reset();
  }

  if (!me) {
    return <div className="p-4">Loading...<Snackbar message={message} setMessage={setMessage} /></div>;
  }

  return (
    <div className="mx-auto w-full max-w-xl p-4 flex flex-col gap-6">
      <h1 className="text-xl font-bold">Accounts</h1>
      <Snackbar message={message} setMessage={setMessage} />

      <form onSubmit={add} className="flex flex-col gap-3">
        <h2 className="font-bold">New account</h2>
        <input name="name" placeholder="Name" required className={box} />
        <input name="email" type="email" placeholder="Email (used to log in)" required autoComplete="off" className={box} />
        <input name="password" placeholder="Password" required autoComplete="off" className={box} />
        <p className="text-sm text-neutral-500">At least 8 characters, with a capital letter, a small letter, a number and a symbol.</p>
        <select name="role" className={box}>
          <option value="1">Staff: orders and customers</option>
          <option value="0">Admin: everything, including accounts</option>
        </select>
        <button className="h-11 rounded-lg bg-green-700 text-white">Add account</button>
      </form>

      <ul className="flex flex-col gap-2">
        {list.filter((a) => a.role !== 2).sort((a, b) => a.userId - b.userId).map((a) => (
          <li key={a.userId} className={`border rounded-lg p-3 flex items-center justify-between gap-2 ${a.status === 1 ? "" : "opacity-60"}`}>
            <div className="min-w-0">
              <p className="font-semibold">{a.name}</p>
              <p className="text-sm break-words">{a.email}</p>
              <p className="text-sm">{a.role === 0 ? "Admin" : "Staff"}{a.status === 1 ? "" : " (removed)"}</p>
            </div>
            {a.email === me.email ? (
              <span className="text-sm">You</span>
            ) : a.status === 1 ? (
              <button className="h-11 px-3 text-red-700 underline" onClick={() => {
                if (confirm(`Remove ${a.name}? They will be logged out.`)) send(`/api/users/delete/${a.userId}`, undefined, "DELETE");
              }}>Remove</button>
            ) : (
              <button className="h-11 px-3 underline" onClick={() => send("/api/users/edit", { userId: a.userId, name: a.name, status: 1 }, "PUT")}>
                Restore
              </button>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}