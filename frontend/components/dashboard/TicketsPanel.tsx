"use client";

import { useEffect, useState } from "react";
import { api } from "@/services/api";
import type { Ticket } from "@/types/chat";

export function TicketsPanel() {
  const [tickets, setTickets] = useState<Ticket[]>([]);

  useEffect(() => {
    api.getTickets().then(setTickets).catch(console.error);
  }, []);

  return (
    <section className="glass rounded-lg p-5">
      <div className="mb-5">
        <h2 className="text-2xl font-semibold">Service Tickets</h2>
        <p className="text-sm text-slate-300">Tickets created by the AI support workflow.</p>
      </div>
      <div className="overflow-hidden rounded-lg border border-white/10">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="bg-white/10 text-slate-300">
            <tr>
              <th className="px-4 py-3">Ticket</th>
              <th className="px-4 py-3">Serial</th>
              <th className="px-4 py-3">Issue</th>
              <th className="px-4 py-3">Service</th>
              <th className="px-4 py-3">City</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {tickets.length === 0 && (
              <tr>
                <td className="px-4 py-6 text-slate-400" colSpan={6}>
                  No tickets yet.
                </td>
              </tr>
            )}
            {tickets.map((ticket) => (
              <tr key={ticket.ticket_id} className="border-t border-white/10">
                <td className="px-4 py-3 font-medium">{ticket.ticket_id}</td>
                <td className="px-4 py-3">{ticket.serial_number}</td>
                <td className="px-4 py-3">{ticket.issue_type}</td>
                <td className="px-4 py-3">{ticket.service_type}</td>
                <td className="px-4 py-3">{ticket.city ?? "-"}</td>
                <td className="px-4 py-3 text-limevolt">{ticket.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
