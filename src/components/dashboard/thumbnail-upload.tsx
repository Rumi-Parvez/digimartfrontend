"use client";

import { useRef, useState } from "react";
import { ImagePlus, Loader2, X } from "lucide-react";
import { toast } from "sonner";
import { api, getErrorMessage, type ApiResponse } from "@/lib/api";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

const FILE_TYPE_EXTENSIONS: Record<string, string[]> = {
  zip: ["zip"],
  rar: ["rar"],
  "7z": ["7z"],
  pdf: ["pdf"],
  psd: ["psd"],
  ai: ["ai"],
  fig: ["fig"],
  sketch: ["sketch"],
  xd: ["xd"],
  epub: ["epub"],
  mp3: ["mp3", "wav", "ogg"],
  mp4: ["mp4", "mov", "webm"],
  ttf: ["ttf"],
  otf: ["otf", "woff", "woff2"],
  docx: ["docx"],
  pptx: ["pptx"],
  xlsx: ["xlsx"],
};

/** Returns the allowed extensions matching the selected product fileType. */
export function extensionsForFileType(
  selectedFileType: string,
  allowedExtensions: string[],
): string[] {
  const key = String(selectedFileType || "").trim().toLowerCase();
  if (!key || key === "other") return allowedExtensions;
  const preferred = FILE_TYPE_EXTENSIONS[key] || [key];
  const filtered = preferred.filter((ext) => allowedExtensions.includes(ext));
  return filtered.length > 0 ? filtered : allowedExtensions;
}

interface ThumbnailUploadProps {
  value: string;
  onChange: (url: string) => void;
  label?: string;
  required?: boolean;
}

export function ThumbnailUpload({
  value,
  onChange,
  label = "Thumbnail Image",
  required = true,
}: ThumbnailUploadProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);

  const handleFile = async (file: File) => {
    if (!["image/jpeg", "image/png", "image/webp", "image/gif"].includes(file.type)) {
      toast.error("Please select a JPG, PNG, WebP, or GIF image.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Thumbnail image must be 5 MB or smaller.");
      return;
    }
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("image", file);
      const res = await api.post<ApiResponse<{ url: string }>>("/uploads/image", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      const url = res.data?.data?.url;
      if (!url) throw new Error("Upload did not return an image URL.");
      onChange(url);
      toast.success("Thumbnail uploaded");
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not upload thumbnail image"));
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div className="space-y-2">
      <Label className="text-xs font-semibold">{label}</Label>

      <div className="flex items-start gap-3">
        {value ? (
          <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-neutral-200 bg-neutral-50">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={value}
              alt="Thumbnail preview"
              className="h-full w-full object-cover"
            />
            <button
              type="button"
              onClick={() => onChange("")}
              aria-label="Remove thumbnail"
              className="absolute right-1 top-1 inline-flex h-5 w-5 items-center justify-center rounded-full bg-black/75 text-white hover:bg-black"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        ) : null}

        <label
          className={cn(
            "flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-neutral-300 bg-white px-3 py-3 text-center text-xs transition-colors hover:border-[#ed6507]",
            uploading && "cursor-wait opacity-70",
          )}
        >
          <input
            ref={inputRef}
            type="file"
            className="sr-only"
            accept="image/jpeg,image/png,image/webp,image/gif"
            disabled={uploading}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void handleFile(file);
            }}
          />
          {uploading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin text-[#ed6507]" />
              <span className="font-semibold text-black">Uploading thumbnail…</span>
            </>
          ) : (
            <>
              <ImagePlus className="h-4 w-4 text-[#ed6507]" />
              <span className="font-semibold text-black">
                {value ? "Replace thumbnail file" : "Upload thumbnail image"}
              </span>
              <span className="text-[11px] text-neutral-400">JPG, PNG, WebP · max 5 MB</span>
            </>
          )}
        </label>
      </div>

      <Input
        required={required}
        type="url"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Or paste an image URL (https://...)"
        className="h-9 rounded-xl border-neutral-200 bg-white text-xs"
      />
    </div>
  );
}
