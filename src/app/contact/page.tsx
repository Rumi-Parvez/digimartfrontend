"use client";

import React, { useState } from "react";
import { Loader2, Mail, Send } from "lucide-react";
import { toast } from "sonner";

import { InfoDocLayout } from "@/components/shared/info-doc-layout";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { COMPANY_SIDEBAR } from "@/data/info-pages";
import { api, getErrorMessage } from "@/lib/api";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post("/contact", { name, email, subject, message });
      toast.success("Message sent to DigiMart Support!");
      setName("");
      setEmail("");
      setSubject("");
      setMessage("");
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to send message"));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <InfoDocLayout
      breadcrumbLabel="Contact"
      title="Contact & Support"
      intro="Have a question about an order, seller onboarding, licensing, or partnerships? Reach our support team directly."
      copyEmail="support@digimart.com"
      sidebarLinks={COMPANY_SIDEBAR}
      activeHref="/contact"
      sections={[
        {
          heading: "1. Support Channels",
          paragraphs: [
            "Use the copyable support email above or send your inquiry using the form below. Messages go directly to DigiMart administrators.",
          ],
          bullets: [
            "General & Order Support: support@digimart.com",
            "Legal & Copyright Notices: legal@digimart.com",
            "Creator Partnerships: partners@digimart.com",
          ],
        },
      ]}
      extraContent={
        <form
          onSubmit={handleSubmit}
          className="glass-panel mt-4 space-y-4 rounded-2xl p-6"
        >
          <div className="flex items-center gap-2 border-b border-neutral-200 pb-3">
            <Mail className="h-4 w-4 text-[#ed6507]" />
            <h3 className="text-sm font-bold text-black">Send a Message</h3>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Your Name</Label>
              <Input
                required
                minLength={2}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Alex Morgan"
                className="h-10 rounded-xl border-neutral-200 bg-white text-xs"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Email Address</Label>
              <Input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                className="h-10 rounded-xl border-neutral-200 bg-white text-xs"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">Subject</Label>
            <Input
              required
              minLength={3}
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Order inquiry / Creator application"
              className="h-10 rounded-xl border-neutral-200 bg-white text-xs"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">Message</Label>
            <Textarea
              required
              minLength={10}
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Describe how we can help..."
              className="rounded-xl border-neutral-200 bg-white text-xs"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 rounded-xl bg-[#ed6507] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#d95804] disabled:opacity-50"
          >
            {submitting ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Send className="h-3.5 w-3.5" />
            )}
            <span>{submitting ? "Sending..." : "Submit Inquiry"}</span>
          </button>
        </form>
      }
    />
  );
}
