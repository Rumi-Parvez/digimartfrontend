"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowUpRight,
  Clock,
  FileText,
  Loader2,
  Lock,
  Send,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";

import { api, ApiResponse, getErrorMessage } from "@/lib/api";
import { useCurrentUser } from "@/hooks/use-current-user";
import { VerifiedBadge } from "@/components/shared/verified-badge";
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
    <section className="glass-panel overflow-hidden rounded-3xl">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-neutral-200 p-6 sm:p-8">
        <div className="flex items-start gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#ed6507]/10 text-[#ed6507]">
            <ShieldCheck className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-lg font-extrabold tracking-tight text-black">
              Seller Verification
            </h2>
            <p className="mt-1 max-w-xl text-xs leading-relaxed text-neutral-500">
              Earn an orange verified badge on your public storefront, product pages and creator
              listing. Our team reviews every request before a badge is issued.
            </p>
            <Link
              href="/verification"
              className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-[#ed6507] hover:underline"
            >
              <span>How verification works</span>
              <ArrowUpRight className="h-3 w-3" />
            </Link>
          </div>
        </div>

        {verificationQuery.isLoading ? (
          <span className="h-7 w-32 animate-pulse rounded-full bg-neutral-100" />
        ) : status === "approved" ? (
          <VerifiedBadge withLabel size="sm" label="Verified Seller" />
        ) : status === "pending" ? (
          <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-amber-700">
            <Clock className="h-3.5 w-3.5" />
            Under Review
          </span>
        ) : status === "rejected" ? (
          <span className="inline-flex items-center gap-1 rounded-full border border-red-200 bg-red-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-red-600">
            <XCircle className="h-3.5 w-3.5" />
            Rejected
          </span>
        ) : (
          <span className="rounded-full bg-neutral-100 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-neutral-600">
            Not Submitted
          </span>
        )}
      </div>

      <div className="p-6 sm:p-8">
        {verificationQuery.isLoading ? (
          <div className="space-y-3">
            <div className="h-20 animate-pulse rounded-2xl bg-neutral-100" />
            <div className="h-40 animate-pulse rounded-2xl bg-neutral-100" />
          </div>
        ) : verificationQuery.isError ? (
          <div className="rounded-2xl border border-neutral-200 bg-neutral-50 p-5 text-xs text-neutral-600">
            <p className="font-semibold text-black">Could not load your verification status.</p>
            <button
              type="button"
              onClick={() => void verificationQuery.refetch()}
              className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3.5 py-1.5 text-[11px] font-semibold text-black hover:border-[#ed6507] hover:text-[#ed6507]"
            >
              Try again
            </button>
          </div>
        ) : status === "approved" ? (
          <div className="flex flex-col gap-4 rounded-2xl border border-[#ed6507]/25 bg-[#ed6507]/[0.04] p-5 sm:flex-row sm:items-start">
            <VerifiedBadge size="xl" label="Verified Seller" />
            <div className="min-w-0 text-xs leading-relaxed text-neutral-700">
              <p className="text-sm font-bold text-black">Your seller account is verified.</p>
              <p className="mt-1">
                Buyers now see your orange verified badge next to your store name on your public
                creator page, creator directory, product cards, product pages and order receipts.
              </p>
              <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-[11px] text-neutral-500">
                <span>
                  Approved on{" "}
                  <strong className="font-semibold text-black">
                    {formatDateTime(verification?.reviewedAt)}
                  </strong>
                </span>
                {verification?.legalName && (
                  <span>
                    Legal name:{" "}
                    <strong className="font-semibold text-black">{verification.legalName}</strong>
                  </span>
                )}
              </div>
              <Link
                href={`/creators/${verification?.userId || user?.id || ""}`}
                className="mt-3 inline-flex items-center gap-1 text-[11px] font-semibold text-[#ed6507] hover:underline"
              >
                <span>View your public storefront</span>
                <ArrowUpRight className="h-3 w-3" />
              </Link>
            </div>
          </div>
        ) : status === "pending" ? (
          <div className="space-y-4">
            <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50/70 p-4">
              <Clock className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
              <div className="text-xs leading-relaxed text-neutral-700">
                <p className="font-semibold text-black">Your verification is under review.</p>
                <p className="mt-0.5">
                  Submitted on {formatDateTime(verification?.submittedAt)}. Our team will review
                  your documents and notify you once a decision is made. You cannot submit another
                  request while this one is pending.
                </p>
              </div>
            </div>
            <dl className="grid gap-4 rounded-2xl border border-neutral-200 bg-neutral-50/60 p-5 text-xs sm:grid-cols-2">
              <div>
                <dt className="text-neutral-500">Legal Name</dt>
                <dd className="mt-0.5 font-semibold text-black">{verification?.legalName || "—"}</dd>
              </div>
              <div>
                <dt className="text-neutral-500">Business Name</dt>
                <dd className="mt-0.5 font-semibold text-black">
                  {verification?.businessName || "—"}
                </dd>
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
          <div className="space-y-5">
            {status === "rejected" && (
              <div className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50/70 p-4">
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
              className="space-y-5"
            >
              <div>
                <h3 className="text-sm font-bold text-black">Identity details</h3>
                <p className="mt-0.5 text-[11px] text-neutral-500">
                  Use the legal name and document details exactly as they appear on your ID.
                </p>
                <div className="mt-3 grid gap-4 sm:grid-cols-2">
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
                </div>
              </div>

              <div className="border-t border-neutral-100 pt-5">
                <h3 className="text-sm font-bold text-black">Document details</h3>
                <p className="mt-0.5 text-[11px] text-neutral-500">
                  Only admins reviewing your verification request can see the document link.
                </p>
                <div className="mt-3 grid gap-4 sm:grid-cols-2">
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
                <div className="mt-4 space-y-1.5">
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
                    <Lock className="h-3 w-3" />
                    Only admins reviewing your verification can view this document link.
                  </p>
                </div>
              </div>

              <div className="border-t border-neutral-100 pt-5">
                <h3 className="text-sm font-bold text-black">Contact & additional context</h3>
                <div className="mt-3 grid gap-4 sm:grid-cols-2">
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
                <div className="mt-4 space-y-1.5">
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
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-neutral-100 pt-5">
                <p className="flex items-center gap-1.5 text-[11px] text-neutral-500">
                  <FileText className="h-3.5 w-3.5" />
                  Submitting sends your request to the DigiMart review team.
                </p>
                <button
                  type="submit"
                  disabled={submitMutation.isPending}
                  className="inline-flex items-center gap-2 rounded-full bg-[#ed6507] px-6 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#d95804] disabled:opacity-50"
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
    </section>
  );
}
