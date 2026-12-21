"use client";

import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { BadgeCheck, Clock, FileText, Loader2, Send, ShieldCheck, XCircle } from "lucide-react";
import { toast } from "sonner";

import { api, ApiResponse, getErrorMessage } from "@/lib/api";
import { useCurrentUser } from "@/hooks/use-current-user";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface VerificationView {
  userId: string;
  name: string;
  email: string;
  image?: string | null;
  storeName?: string | null;
  sellerVerified: boolean;
  status: "none" | "pending" | "approved" | "rejected";
  legalName?: string | null;
  businessName?: string | null;
  documentType?: string | null;
  documentNumber?: string | null;
  documentUrl?: string | null;
  phone?: string | null;
  website?: string | null;
  notes?: string | null;
  submittedAt?: string | null;
  reviewedAt?: string | null;
  reviewedBy?: string | null;
  rejectionReason?: string | null;
}

const DOCUMENT_TYPES = [
  { value: "national_id", label: "National ID" },
  { value: "passport", label: "Passport" },
  { value: "driving_license", label: "Driving License" },
  { value: "business_registration", label: "Business Registration" },
  { value: "tax_document", label: "Tax Document" },
];

function documentTypeLabel(value?: string | null) {
  return DOCUMENT_TYPES.find((item) => item.value === value)?.label || value || "—";
}

function formatDateTime(value?: string | null) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleString();
}

export function VerificationPanel() {
  const { user, refetch } = useCurrentUser();
  const queryClient = useQueryClient();
  const isSeller = user?.role === "seller";

  const [legalName, setLegalName] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [documentType, setDocumentType] = useState("national_id");
  const [documentNumber, setDocumentNumber] = useState("");
  const [documentUrl, setDocumentUrl] = useState("");
  const [phone, setPhone] = useState("");
  const [website, setWebsite] = useState("");
  const [notes, setNotes] = useState("");

  const verificationQuery = useQuery({
    queryKey: ["seller", "verification"],
    queryFn: async () => {
      const res = await api.get<ApiResponse<{ verification: VerificationView }>>(
        "/seller/verification",
      );
      return res.data.data.verification;
    },
    enabled: isSeller,
    retry: false,
  });

  const verification = verificationQuery.data;

  const submitMutation = useMutation({
    mutationFn: async () => {
      const payload: Record<string, string> = {
        legalName: legalName.trim(),
        documentType,
        documentNumber: documentNumber.trim(),
        documentUrl: documentUrl.trim(),
      };
      if (businessName.trim()) payload.businessName = businessName.trim();
      if (phone.trim()) payload.phone = phone.trim();
      if (website.trim()) payload.website = website.trim();
      if (notes.trim()) payload.notes = notes.trim();
      const res = await api.post<ApiResponse<{ verification: VerificationView }>>(
        "/seller/verification",
        payload,
      );
      return res.data.data.verification;
    },
    onSuccess: (next) => {
      queryClient.setQueryData(["seller", "verification"], next);
      void queryClient.invalidateQueries({ queryKey: ["seller", "verification"] });
      void queryClient.invalidateQueries({ queryKey: ["auth", "me"] });
      void refetch();
      setLegalName("");
      setBusinessName("");
      setDocumentType("national_id");
      setDocumentNumber("");
      setDocumentUrl("");
      setPhone("");
      setWebsite("");
      setNotes("");
      toast.success("Verification request submitted for review");
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  if (!isSeller) return null;

  const status = verification?.status || "none";

  return (
    <div className="glass-panel rounded-2xl p-6">
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3 border-b border-neutral-200 pb-4">
        <div>
          <h3 className="flex items-center gap-2 text-base font-bold text-black">
            <ShieldCheck className="h-4 w-4 text-[#ed6507]" />
            Seller Verification
          </h3>
          <p className="mt-0.5 text-xs text-neutral-500">
            Get a verified badge on your public storefront and product pages.
          </p>
        </div>

        {verificationQuery.isLoading ? (
          <span className="h-6 w-28 animate-pulse rounded-full bg-neutral-100" />
        ) : status === "approved" ? (
          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700">
            <BadgeCheck className="h-3.5 w-3.5" />
            Verified Seller
          </span>
        ) : status === "pending" ? (
          <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-amber-700">
            <Clock className="h-3.5 w-3.5" />
            Under Review
          </span>
        ) : status === "rejected" ? (
          <span className="inline-flex items-center gap-1 rounded-full border border-red-200 bg-red-50 px-2.5 py-1 text-[11px] font-bold text-red-600">
            <XCircle className="h-3.5 w-3.5" />
            Rejected
          </span>
        ) : (
          <span className="rounded-full bg-neutral-100 px-2.5 py-1 text-[11px] font-bold text-neutral-600">
            Not Submitted
          </span>
        )}
      </div>

      {verificationQuery.isLoading ? (
        <div className="h-24 animate-pulse rounded-xl bg-neutral-100" />
      ) : verificationQuery.isError ? (
        <p className="text-xs text-neutral-500">
          Could not load verification status. Please refresh the page to try again.
        </p>
      ) : status === "approved" ? (
        <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50/60 p-4">
          <BadgeCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
          <div className="text-xs leading-relaxed text-neutral-700">
            <p className="font-semibold text-black">Your seller account is verified.</p>
            <p className="mt-0.5">
              A verified badge is now displayed on your public creator profile and approved product
              pages. Approved on {formatDateTime(verification?.reviewedAt)}.
            </p>
          </div>
        </div>
      ) : status === "pending" ? (
        <div className="space-y-3">
          <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50/70 p-4">
            <Clock className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
            <div className="text-xs leading-relaxed text-neutral-700">
              <p className="font-semibold text-black">Your verification is under review.</p>
              <p className="mt-0.5">
                Submitted on {formatDateTime(verification?.submittedAt)}. Our team will review your
                documents and notify you once a decision is made.
              </p>
            </div>
          </div>
          <dl className="grid gap-3 rounded-xl border border-neutral-200 bg-neutral-50/50 p-4 text-xs sm:grid-cols-2">
            <div>
              <dt className="text-neutral-500">Legal Name</dt>
              <dd className="mt-0.5 font-semibold text-black">{verification?.legalName || "—"}</dd>
            </div>
            <div>
              <dt className="text-neutral-500">Business Name</dt>
              <dd className="mt-0.5 font-semibold text-black">{verification?.businessName || "—"}</dd>
            </div>
            <div>
              <dt className="text-neutral-500">Document Type</dt>
              <dd className="mt-0.5 font-semibold text-black">
                {documentTypeLabel(verification?.documentType)}
              </dd>
            </div>
            <div>
              <dt className="text-neutral-500">Document Number</dt>
              <dd className="mt-0.5 font-semibold text-black">
                {verification?.documentNumber || "—"}
              </dd>
            </div>
          </dl>
        </div>
      ) : (
        <div className="space-y-4">
          {status === "rejected" && (
            <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50/70 p-4">
              <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-500" />
              <div className="text-xs leading-relaxed text-neutral-700">
                <p className="font-semibold text-black">Your previous request was rejected.</p>
                {verification?.rejectionReason && (
                  <p className="mt-0.5">Reason: {verification.rejectionReason}</p>
                )}
                <p className="mt-0.5 text-neutral-500">
                  Review the reason above, then submit an updated request below.
                </p>
              </div>
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              submitMutation.mutate();
            }}
            className="space-y-4"
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="verification-legal-name" className="text-xs font-semibold">
                  Legal Name
                </Label>
                <Input
                  id="verification-legal-name"
                  required
                  minLength={2}
                  maxLength={120}
                  value={legalName}
                  onChange={(e) => setLegalName(e.target.value)}
                  placeholder="Full legal name"
                  className="h-10 rounded-xl border-neutral-200 bg-white text-xs"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="verification-business-name" className="text-xs font-semibold">
                  Business Name (optional)
                </Label>
                <Input
                  id="verification-business-name"
                  maxLength={120}
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  placeholder="Registered business name"
                  className="h-10 rounded-xl border-neutral-200 bg-white text-xs"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="verification-document-type" className="text-xs font-semibold">
                  Document Type
                </Label>
                <select
                  id="verification-document-type"
                  value={documentType}
                  onChange={(e) => setDocumentType(e.target.value)}
                  className="h-10 w-full rounded-xl border border-neutral-200 bg-white px-2.5 text-xs font-medium text-black"
                >
                  {DOCUMENT_TYPES.map((doc) => (
                    <option key={doc.value} value={doc.value}>
                      {doc.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="verification-document-number" className="text-xs font-semibold">
                  Document Number
                </Label>
                <Input
                  id="verification-document-number"
                  required
                  minLength={4}
                  maxLength={60}
                  value={documentNumber}
                  onChange={(e) => setDocumentNumber(e.target.value)}
                  placeholder="ID / registration number"
                  className="h-10 rounded-xl border-neutral-200 bg-white text-xs"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="verification-document-url" className="text-xs font-semibold">
                Document Link
              </Label>
              <Input
                id="verification-document-url"
                required
                type="url"
                maxLength={600}
                value={documentUrl}
                onChange={(e) => setDocumentUrl(e.target.value)}
                placeholder="https://... (private link to your document scan)"
                className="h-10 rounded-xl border-neutral-200 bg-white text-xs"
              />
              <p className="flex items-center gap-1 text-[11px] text-neutral-500">
                <FileText className="h-3 w-3" />
                Only admins reviewing your verification can see this document link.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="verification-phone" className="text-xs font-semibold">
                  Contact Phone (optional)
                </Label>
                <Input
                  id="verification-phone"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+1 555 000 0000"
                  className="h-10 rounded-xl border-neutral-200 bg-white text-xs"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="verification-website" className="text-xs font-semibold">
                  Website (optional)
                </Label>
                <Input
                  id="verification-website"
                  type="url"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  placeholder="https://yourstore.com"
                  className="h-10 rounded-xl border-neutral-200 bg-white text-xs"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="verification-notes" className="text-xs font-semibold">
                Notes for the reviewer (optional)
              </Label>
              <Textarea
                id="verification-notes"
                rows={3}
                maxLength={1000}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Anything else our team should know about your business..."
                className="rounded-xl border-neutral-200 bg-white text-xs"
              />
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={submitMutation.isPending}
                className="inline-flex items-center gap-2 rounded-xl bg-[#ed6507] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#d95804] disabled:opacity-50"
              >
                {submitMutation.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-3.5 w-3.5" />
                )}
                <span>Submit for Verification</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
