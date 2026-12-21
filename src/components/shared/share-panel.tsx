"use client";

import React, { useEffect, useState, useSyncExternalStore } from "react";
import QRCode from "qrcode";
import { Download, Link2, Mail, QrCode, Share2 } from "lucide-react";
import {
  FaFacebookF,
  FaLinkedinIn,
  FaRedditAlien,
  FaTelegram,
  FaWhatsapp,
  FaXTwitter,
} from "react-icons/fa6";
import { toast } from "sonner";
import { CopyButton } from "@/components/shared/copy-button";

interface SharePanelProps {
  path: string;
  title: string;
  description?: string;
  qrFileName?: string;
  heading?: string;
  className?: string;
}

const emptySubscribe = () => () => {};

export function SharePanel({
  path,
  title,
  description = "",
  qrFileName = "digimart-qr",
  heading = "Share & QR Code",
  className = "",
}: SharePanelProps) {
  const origin = useSyncExternalStore(
    emptySubscribe,
    () => window.location.origin,
    () => "https://digimart.app",
  );
  const fullUrl = path.startsWith("http") ? path : `${origin}${path}`;
  const [qrDataUrl, setQrDataUrl] = useState<string>("");

  useEffect(() => {
    let cancelled = false;
    QRCode.toDataURL(fullUrl, {
      width: 240,
      margin: 2,
      color: { dark: "#0a0a0a", light: "#ffffff" },
      errorCorrectionLevel: "M",
    })
      .then((dataUrl) => {
        if (!cancelled) setQrDataUrl(dataUrl);
      })
      .catch(() => {
        if (!cancelled) setQrDataUrl("");
      });
    return () => {
      cancelled = true;
    };
  }, [fullUrl]);

  const encodedUrl = encodeURIComponent(fullUrl);
  const encodedTitle = encodeURIComponent(title);
  const encodedText = encodeURIComponent(
    description ? `${title} — ${description}` : title,
  );

  const socials = [
    {
      label: "X",
      href: `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`,
      icon: FaXTwitter,
    },
    {
      label: "Facebook",
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
      icon: FaFacebookF,
    },
    {
      label: "LinkedIn",
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
      icon: FaLinkedinIn,
    },
    {
      label: "WhatsApp",
      href: `https://wa.me/?text=${encodedText}%20${encodedUrl}`,
      icon: FaWhatsapp,
    },
    {
      label: "Telegram",
      href: `https://t.me/share/url?url=${encodedUrl}&text=${encodedTitle}`,
      icon: FaTelegram,
    },
    {
      label: "Reddit",
      href: `https://www.reddit.com/submit?url=${encodedUrl}&title=${encodedTitle}`,
      icon: FaRedditAlien,
    },
    {
      label: "Email",
      href: `mailto:?subject=${encodedTitle}&body=${encodedText}%0A%0A${encodedUrl}`,
      icon: Mail,
    },
  ];

  const handleNativeShare = async () => {
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title, text: description, url: fullUrl });
      } catch {
        // User cancelled share sheet
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(fullUrl);
      toast.success("Link copied to clipboard");
    } catch {
      toast.error("Unable to copy link");
    }
  };

  const handleDownloadQr = () => {
    if (!qrDataUrl) return;
    const link = document.createElement("a");
    link.href = qrDataUrl;
    link.download = `${qrFileName}.png`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    toast.success("QR code downloaded");
  };

  return (
    <section
      aria-label={heading}
      className={`rounded-2xl border border-neutral-200 bg-white p-4 sm:p-5 ${className}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#ed6507]/10 text-[#ed6507]">
            <Share2 className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <h3 className="truncate text-sm font-bold text-black">{heading}</h3>
            <p className="truncate text-[11px] text-neutral-500">
              Copy the link, share socially, or scan the QR
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => void handleNativeShare()}
          className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3 text-[11px] font-semibold text-neutral-700 transition-colors hover:border-[#ed6507] hover:text-[#ed6507]"
        >
          <Share2 className="h-3 w-3" />
          <span>Share</span>
        </button>
      </div>

      {/* Direct Copyable Link */}
      <div className="mt-4 flex items-center justify-between gap-2 rounded-xl border border-neutral-200 bg-neutral-50/70 py-2 pl-3 pr-2">
        <span className="flex min-w-0 items-center gap-1.5 text-neutral-500">
          <Link2 className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate font-mono text-[11px] text-neutral-600">
            {fullUrl}
          </span>
        </span>
        <CopyButton value={fullUrl} label="Share link copied" />
      </div>

      {/* Social Media Share Buttons */}
      <div className="mt-4 flex flex-wrap gap-2">
        {socials.map((s) => {
          const Icon = s.icon;
          return (
            <a
              key={s.label}
              href={s.href}
              target={s.label === "Email" ? undefined : "_blank"}
              rel={s.label === "Email" ? undefined : "noopener noreferrer"}
              title={`Share on ${s.label}`}
              aria-label={`Share on ${s.label}`}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-700 transition-colors hover:border-[#ed6507] hover:bg-[#ed6507]/10 hover:text-[#ed6507]"
            >
              <Icon className="h-3.5 w-3.5" />
            </a>
          );
        })}
      </div>

      {/* Unique Scannable QR Code */}
      <div className="mt-4 flex items-center gap-4 rounded-xl border border-neutral-200 bg-neutral-50/60 p-3">
        <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-neutral-200 bg-white p-1">
          {qrDataUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={qrDataUrl}
              alt={`QR code for ${title}`}
              className="h-full w-full object-contain"
            />
          ) : (
            <QrCode className="h-7 w-7 animate-pulse text-neutral-300" />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-bold text-black">Unique QR Code</p>
          <p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-neutral-500">
            Scan to open this exact DigiMart URL on any mobile device.
          </p>
          <button
            type="button"
            disabled={!qrDataUrl}
            onClick={handleDownloadQr}
            className="mt-2 inline-flex items-center gap-1 rounded-full bg-[#0a0a0a] px-3 py-1 text-[11px] font-semibold text-white transition-colors hover:bg-[#ed6507] disabled:opacity-40"
          >
            <Download className="h-3 w-3" />
            <span>Download PNG</span>
          </button>
        </div>
      </div>
    </section>
  );
}
