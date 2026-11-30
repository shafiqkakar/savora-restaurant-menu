
"use client";

import { useState } from "react";

type StaffMember = {
  id: string;
  name: string;
  email: string;
  role: string;
};

export default function StaffManagement() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function createStaff(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const response = await fetch("/api/admin/staff", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Account creation failed.");
      }

      setStaff((previous) => [...previous, data.user]);
      setName("");
      setEmail("");
      setPassword("");
      setMessage("Waiter account created successfully.");
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-8 text-white">
      <div>
        <p className="text-xs tracking-[4px] text-[#c6aa79]">
          SAVORA / TEAM
        </p>
        <h2 className="mt-2 text-3xl font-serif">Staff Management</h2>
        <p className="mt-2 text-sm text-gray-400">
          Create waiter accounts for your restaurant team.
        </p>
      </div>

      <div className="max-w-2xl rounded-2xl border border-[#c6aa79]/20 bg-[#191a16] p-6">
        <h3 className="mb-6 text-xl font-serif text-[#c6aa79]">
          Create New Waiter
        </h3>

        <form onSubmit={createStaff} className="space-y-5">
          <div>
            <label className="mb-2 block text-sm text-gray-300">
              Full Name
            </label>
            <input
              required
              minLength={2}
              maxLength={80}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-lg border border-white/10 bg-[#25251f] p-3 outline-none focus:border-[#c6aa79]"
              placeholder="Waiter name"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-gray-300">
              Email Address
            </label>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border border-white/10 bg-[#25251f] p-3 outline-none focus:border-[#c6aa79]"
              placeholder="waiter@example.com"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-gray-300">
              Temporary Password
            </label>
            <input
              required
              type="password"
              minLength={10}
              maxLength={128}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg border border-white/10 bg-[#25251f] p-3 outline-none focus:border-[#c6aa79]"
              placeholder="At least 10 characters"
            />
          </div>

          {message && (
            <p className="text-sm text-[#c6aa79]" role="status">
              {message}
            </p>
          )}

          <button
            disabled={loading}
            className="w-full rounded-lg bg-[#c6aa79] px-5 py-3 font-semibold text-[#171713] transition hover:bg-[#d8bd91] disabled:opacity-50"
          >
            {loading ? "Creating..." : "Create Waiter Account"}
          </button>
        </form>
      </div>

      <div>
        <h3 className="mb-4 text-xl font-serif">Recently Created Staff</h3>

        {staff.length === 0 ? (
          <p className="text-sm text-gray-500">
            Newly created accounts will appear here.
          </p>
        ) : (
          <div className="space-y-3">
            {staff.map((member) => (
              <div
                key={member.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#191a16] p-4"
              >
                <div>
                  <p className="font-medium">{member.name}</p>
                  <p className="text-sm text-gray-400">{member.email}</p>
                </div>
                <span className="rounded-full bg-[#c6aa79]/15 px-3 py-1 text-xs text-[#c6aa79]">
                  {member.role}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
