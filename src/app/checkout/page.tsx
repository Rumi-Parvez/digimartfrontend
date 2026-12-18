"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Clock, ShoppingBag } from "lucide-react";
import { api, ApiResponse } from "@/lib/api";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { CopyButton } from "@/components/shared/copy-button";

interface OrderDetail {
  orderId: string;
  totalAmount: number;
  status: string;
  payment: { status: string };
  items: Array<{ productId: string; name: string; unitPrice: number }>;
  createdAt: string;
}

function CheckoutContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("orderId");

  const orderQuery = useQuery({
    queryKey: ["orders", "detail", orderId],
    queryFn: async () => {
      const res = await api.get<ApiResponse<OrderDetail>>(`/orders/${orderId}`);
      return res.data.data;
    },
    enabled: Boolean(orderId),
  });

  const order = orderQuery.data;

  return (
    <main className="w-full flex-1 px-5 py-14 sm:px-8 lg:px-12 xl:px-16">
      <div className="mx-auto max-w-3xl rounded-2xl border border-neutral-200 bg-white p-6 sm:p-10 space-y-6">
        <div className="flex items-start justify-between gap-4 border-b border-neutral-200 pb-5">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
              <Clock className="h-5 w-5" />
            </span>
            <div>
              <h1 className="text-xl font-extrabold text-black">
                Order Created — Awaiting Payment
              </h1>
              <p className="text-xs text-neutral-500">
                Payment gateway integration is pending; your order is saved safely.
              </p>
            </div>
          </div>
          {order && <StatusBadge status={order.status} />}
        </div>

        {orderQuery.isLoading ? (
          <div className="h-40 animate-pulse rounded-2xl bg-neutral-100" />
        ) : order ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-neutral-500">Order Reference</span>
              <div className="flex items-center gap-1.5 font-mono font-bold text-black">
                <span>{order.orderId}</span>
                <CopyButton value={order.orderId} label="Order ID copied" />
              </div>
            </div>

            <div className="space-y-2 border-y border-neutral-200 py-4">
              {order.items.map((item) => (
                <div
                  key={item.productId}
                  className="flex items-center justify-between text-xs"
                >
                  <span className="font-semibold text-black">{item.name}</span>
                  <span className="font-bold text-black">
                    ${item.unitPrice.toFixed(2)}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between text-base font-extrabold">
              <span>Total Amount</span>
              <span className="text-[#ed6507]">${order.totalAmount.toFixed(2)}</span>
            </div>
          </div>
        ) : (
          <div className="py-8 text-center">
            <ShoppingBag className="mx-auto mb-2 h-8 w-8 text-neutral-300" />
            <p className="text-sm text-neutral-600">
              View and manage your orders directly inside your buyer dashboard.
            </p>
          </div>
        )}

        <div className="flex flex-wrap gap-3 pt-2">
          {order && (
            <Link
              href={`/payment?orderId=${encodeURIComponent(order.orderId)}`}
              className="rounded-full bg-[#ed6507] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#d95804]"
            >
              Proceed to Payment
            </Link>
          )}
          <Link
            href="/dashboard/buyer/purchases"
            className="rounded-full border border-neutral-200 bg-white px-5 py-2.5 text-xs font-semibold text-black hover:bg-neutral-50"
          >
            View My Purchases
          </Link>
          <Link
            href="/products"
            className="rounded-full border border-neutral-200 bg-white px-5 py-2.5 text-xs font-semibold text-black hover:bg-neutral-50"
          >
            Continue Exploring
          </Link>
        </div>
      </div>
    </main>
  );
}

export default function CheckoutPage() {
  return (
    <div className="flex min-h-screen flex-col bg-white text-[#0a0a0a]">
      <Navbar />
      <Suspense
        fallback={
          <div className="flex flex-1 items-center justify-center">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-neutral-200 border-t-[#ed6507]" />
          </div>
        }
      >
        <CheckoutContent />
      </Suspense>
      <Footer />
    </div>
  );
}
