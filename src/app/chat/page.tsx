import { Suspense } from "react";
import { DarwinChatApp } from "@/components/chat/darwin-chat-app";

export const metadata = {
  title: "Darwin AI Chat | DigiMart",
  description:
    "Chat with Darwin Watterson, your DigiMart AI companion for buyers, sellers, and admins.",
};

function ChatFallback() {
  return (
    <div className="flex h-dvh w-full items-center justify-center bg-white">
      <div className="flex items-center gap-2.5 text-sm text-neutral-500">
        <span
          aria-hidden="true"
          className="h-4 w-4 animate-spin rounded-full border-2 border-neutral-200 border-t-[#ed6507] motion-reduce:animate-none"
        />
        <span>Loading Darwin…</span>
      </div>
    </div>
  );
}

export default function DarwinChatPage() {
  return (
    <Suspense fallback={<ChatFallback />}>
      <DarwinChatApp />
    </Suspense>
  );
}
