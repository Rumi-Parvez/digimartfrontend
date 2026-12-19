"use client";

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowUp,
  ArrowUpRight,
  Check,
  ChevronDown,
  ChevronRight,
  FileText,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageCircle,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  SquarePen,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import {
  useCurrentUser,
  type AppUser,
  type UserRole,
} from "@/hooks/use-current-user";
import { signOut } from "@/lib/auth-client";
import { DARWIN_PORTRAITS } from "@/components/chat/darwin-portraits";
import {
  PREVIEW_REPLY_LEAD,
  ROLE_CHAT_CONFIG,
  THINKING_STEPS,
  buildReplyLinks,
  conversationTitle,
  createId,
  isSafeInternalHref,
  storageKeyFor,
  type ChatLink,
  type ChatMessage,
  type Conversation,
  type FaqPrompt,
} from "@/components/chat/darwin-chat-config";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import {
  Sheet,
  SheetContent,
  SheetTitle,
} from "@/components/ui/sheet";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

const EMPTY_MESSAGES: ChatMessage[] = [];

const THINKING_START_DELAY = 420;
const THINKING_STEP_DELAY = 620;
const FINAL_REPLY_DELAY = 260;

interface PendingReply {
  conversationId: string;
  query: string;
  step: number;
  faqLinks: ChatLink[];
}

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "U";
  return (
    parts
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join("") || "U"
  );
}

function sanitizeConversations(value: unknown): Conversation[] {
  if (!Array.isArray(value)) return [];
  const result: Conversation[] = [];

  for (const entry of value) {
    if (!entry || typeof entry !== "object") continue;
    const raw = entry as Partial<Conversation>;
    if (
      typeof raw.id !== "string" ||
      typeof raw.title !== "string" ||
      !Array.isArray(raw.messages)
    ) {
      continue;
    }

    const messages: ChatMessage[] = [];
    for (const item of raw.messages) {
      if (!item || typeof item !== "object") continue;
      const message = item as Partial<ChatMessage>;
      if (
        typeof message.id !== "string" ||
        (message.role !== "user" && message.role !== "assistant") ||
        typeof message.text !== "string"
      ) {
        continue;
      }

      const links = Array.isArray(message.links)
        ? message.links
            .filter(
              (link): link is ChatLink =>
                Boolean(link) &&
                typeof link?.label === "string" &&
                typeof link?.href === "string" &&
                isSafeInternalHref(link.href),
            )
            .slice(0, 6)
            .map((link) => ({
              label: link.label.slice(0, 120),
              href: link.href,
              kind:
                link.kind === "catalog" || link.kind === "guide"
                  ? link.kind
                  : undefined,
            }))
        : undefined;

      messages.push({
        id: message.id,
        role: message.role,
        text: message.text,
        query:
          typeof message.query === "string" ? message.query : undefined,
        links: links && links.length > 0 ? links : undefined,
      });
    }

    if (messages.length === 0) continue;
    const createdAt =
      typeof raw.createdAt === "number" ? raw.createdAt : Date.now();
    const updatedAt =
      typeof raw.updatedAt === "number" ? raw.updatedAt : createdAt;

    result.push({
      id: raw.id,
      title: raw.title.slice(0, 80),
      messages,
      createdAt,
      updatedAt,
    });
  }

  return result;
}

function DarwinMark({
  className,
  priority = false,
}: {
  className?: string;
  priority?: boolean;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative inline-flex h-8 w-8 shrink-0 overflow-hidden rounded-lg border border-[#ed6507]/20 bg-[#fff4ec]",
        className,
      )}
    >
      <Image
        src={DARWIN_PORTRAITS.listening}
        alt=""
        fill
        priority={priority}
        sizes="48px"
        className="object-cover object-top"
      />
    </span>
  );
}

function AssistantAvatar() {
  return (
    <span
      aria-hidden="true"
      className="relative mt-0.5 inline-flex h-8 w-8 shrink-0 overflow-hidden rounded-lg border border-neutral-200 bg-[#fff4ec]"
    >
      <Image
        src={DARWIN_PORTRAITS.listening}
        alt=""
        fill
        sizes="32px"
        className="object-cover object-top"
      />
    </span>
  );
}

function ChatScreenLoader({ label = "Loading Darwin…" }: { label?: string }) {
  return (
    <div className="flex h-dvh w-full items-center justify-center bg-white">
      <div className="flex items-center gap-2.5 text-sm text-neutral-500">
        <Spinner className="h-4 w-4 text-neutral-400" />
        <span>{label}</span>
      </div>
    </div>
  );
}

interface ChatSidebarProps {
  user: { name: string; email: string; image?: string | null };
  role: UserRole;
  conversations: Conversation[];
  activeId: string | null;
  pendingConversationId: string | null;
  canStartNew: boolean;
  collapseIcon?: "collapse" | "close";
  collapseLabel?: string;
  onCollapse?: () => void;
  onNewChat: () => void;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
  onNavigate: (href: string) => void;
  onSignOut: () => void;
}

function ChatSidebar({
  user,
  role,
  conversations,
  activeId,
  pendingConversationId,
  canStartNew,
  collapseIcon = "collapse",
  collapseLabel = "Collapse sidebar",
  onCollapse,
  onNewChat,
  onSelect,
  onDelete,
  onNavigate,
  onSignOut,
}: ChatSidebarProps) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (searchOpen) searchRef.current?.focus();
  }, [searchOpen]);

  const filteredConversations = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return conversations;
    return conversations.filter((conversation) =>
      conversation.title.toLowerCase().includes(query),
    );
  }, [conversations, searchQuery]);

  const handleToggleSearch = () => {
    const next = !searchOpen;
    setSearchOpen(next);
    if (!next) setSearchQuery("");
  };

  return (
    <div className="flex h-full min-h-0 w-full flex-col bg-white">
      {/* Brand + actions */}
      <div className="flex h-16 shrink-0 items-center justify-between gap-2 px-4">
        <Link
          href="/"
          className="flex min-w-0 items-center gap-2 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-neutral-300"
        >
          <DarwinMark className="h-8 w-8" priority />
          <span className="truncate text-[17px] font-bold tracking-tight text-neutral-950">
            Darwin
          </span>
        </Link>

        <div className="flex shrink-0 items-center gap-0.5">
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={
                    searchOpen ? "Hide conversation search" : "Search conversations"
                  }
                  aria-pressed={searchOpen}
                  onClick={handleToggleSearch}
                  className="h-8 w-8 rounded-lg text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900"
                />
              }
            >
              <Search className="h-4 w-4" />
            </TooltipTrigger>
            <TooltipContent side="bottom">
              {searchOpen ? "Hide search" : "Search conversations"}
            </TooltipContent>
          </Tooltip>

          {onCollapse && (
            <Tooltip>
              <TooltipTrigger
                render={
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={collapseLabel}
                    onClick={onCollapse}
                    className="h-8 w-8 rounded-lg text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900"
                  />
                }
              >
                {collapseIcon === "close" ? (
                  <X className="h-4 w-4" />
                ) : (
                  <PanelLeftClose className="h-4 w-4" />
                )}
              </TooltipTrigger>
              <TooltipContent side="bottom">{collapseLabel}</TooltipContent>
            </Tooltip>
          )}
        </div>
      </div>

      {/* New chat */}
      <div className="shrink-0 px-3 pb-1">
        <Button
          type="button"
          variant="outline"
          onClick={onNewChat}
          disabled={!canStartNew}
          className="h-10 w-full justify-start gap-2 rounded-xl border-neutral-200 bg-white px-3 text-sm font-medium text-neutral-800 hover:border-neutral-300 hover:bg-neutral-50 disabled:opacity-50 dark:border-neutral-200 dark:bg-white dark:hover:border-neutral-300 dark:hover:bg-neutral-50"
        >
          <SquarePen className="h-4 w-4 text-neutral-500" />
          New chat
        </Button>

        {searchOpen && (
          <div className="relative mt-2.5">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-neutral-400"
            />
            <Input
              ref={searchRef}
              type="text"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search conversations"
              aria-label="Search conversations"
              className="h-9 rounded-lg border-neutral-200 bg-white pl-8 pr-3 text-xs text-neutral-800 placeholder:text-neutral-400 focus-visible:border-neutral-400 focus-visible:ring-0 dark:border-neutral-200 dark:bg-white"
            />
          </div>
        )}
      </div>

      {/* Conversation history */}
      <div className="min-h-0 flex-1 overflow-y-auto px-3 py-2">
        {filteredConversations.length > 0 ? (
          <ul className="space-y-0.5">
            {filteredConversations.map((conversation) => {
              const isActive = conversation.id === activeId;
              const isThinkingHere =
                conversation.id === pendingConversationId;
              return (
                <li
                  key={conversation.id}
                  className={cn(
                    "group flex items-center gap-1 rounded-lg pr-1 transition-colors",
                    isActive ? "bg-neutral-100" : "hover:bg-neutral-50",
                  )}
                >
                  <button
                    type="button"
                    onClick={() => onSelect(conversation.id)}
                    aria-current={isActive ? "page" : undefined}
                    className="flex min-w-0 flex-1 items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[13px] outline-none focus-visible:ring-2 focus-visible:ring-neutral-300"
                  >
                    <MessageCircle
                      className={cn(
                        "h-4 w-4 shrink-0",
                        isActive ? "text-neutral-800" : "text-neutral-400",
                      )}
                    />
                    <span
                      className={cn(
                        "truncate",
                        isActive
                          ? "font-medium text-neutral-950"
                          : "text-neutral-600",
                      )}
                    >
                      {conversation.title}
                    </span>
                  </button>

                  {isThinkingHere && (
                    <Spinner className="size-3.5 shrink-0 text-neutral-400 motion-reduce:animate-none" />
                  )}

                  <button
                    type="button"
                    onClick={() => onDelete(conversation.id)}
                    aria-label={`Delete conversation: ${conversation.title}`}
                    className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-neutral-400 transition-colors hover:bg-neutral-200/70 hover:text-neutral-700 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-300 md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="px-2.5 py-6 text-center text-xs leading-relaxed text-neutral-400">
            {searchQuery.trim()
              ? "No conversations match your search."
              : "No conversations yet. Your chats with Darwin will show up here."}
          </p>
        )}
      </div>

      {/* Account */}
      <div className="shrink-0 border-t border-neutral-200 p-3">
        <DropdownMenu>
          <DropdownMenuTrigger className="flex w-full items-center gap-2.5 rounded-lg px-2 py-2 text-left outline-none transition-colors hover:bg-neutral-50 focus-visible:ring-2 focus-visible:ring-neutral-300">
            <span className="relative flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full border border-neutral-200 bg-neutral-100 text-[11px] font-semibold text-neutral-600">
              {user.image ? (
                <Image
                  src={user.image}
                  alt=""
                  fill
                  sizes="32px"
                  className="object-cover"
                />
              ) : (
                getInitials(user.name)
              )}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[13px] font-semibold text-neutral-900">
                {user.name}
              </span>
              <span className="block truncate text-[11px] text-neutral-500">
                {user.email}
              </span>
            </span>
            <ChevronDown className="h-4 w-4 shrink-0 text-neutral-400" />
          </DropdownMenuTrigger>

          <DropdownMenuContent
            side="top"
            align="start"
            sideOffset={8}
            className="w-[240px] rounded-xl border border-neutral-200 bg-white p-1 shadow-none"
          >
            <DropdownMenuGroup>
              <DropdownMenuLabel className="px-2 py-1.5">
                <span className="block truncate text-xs font-semibold text-neutral-900">
                  {user.name}
                </span>
                <span className="mt-0.5 flex items-center gap-1.5 text-[11px] font-normal text-neutral-500">
                  <span className="capitalize">{role}</span> account
                </span>
              </DropdownMenuLabel>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => onNavigate(`/dashboard/${role}`)}
              className="cursor-pointer rounded-lg px-2 py-1.5 text-[13px]"
            >
              <LayoutDashboard className="h-4 w-4 text-neutral-500" />
              Dashboard
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => onNavigate("/")}
              className="cursor-pointer rounded-lg px-2 py-1.5 text-[13px]"
            >
              <Home className="h-4 w-4 text-neutral-500" />
              Home
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              variant="destructive"
              onClick={onSignOut}
              className="cursor-pointer rounded-lg px-2 py-1.5 text-[13px]"
            >
              <LogOut className="h-4 w-4" />
              Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}

interface ComposerProps {
  input: string;
  onInputChange: (value: string) => void;
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
  onKeyDown: (event: React.KeyboardEvent<HTMLTextAreaElement>) => void;
  textareaRef: React.RefObject<HTMLTextAreaElement | null>;
  placeholder: string;
  disabled: boolean;
  loading: boolean;
  variant: "welcome" | "docked";
}

function Composer({
  input,
  onInputChange,
  onSubmit,
  onKeyDown,
  textareaRef,
  placeholder,
  disabled,
  loading,
  variant,
}: ComposerProps) {
  const isWelcome = variant === "welcome";

  return (
    <form
      onSubmit={onSubmit}
      aria-label="Message Darwin"
      className="mx-auto w-full max-w-[680px]"
    >
      <div className="rounded-2xl border border-neutral-200 bg-white p-3 transition-colors focus-within:border-neutral-400 sm:p-4">
        <label htmlFor="darwin-chat-input" className="sr-only">
          Message Darwin
        </label>
        <Textarea
          id="darwin-chat-input"
          ref={textareaRef}
          rows={isWelcome ? 2 : 1}
          value={input}
          onChange={(event) => onInputChange(event.target.value)}
          onKeyDown={onKeyDown}
          maxLength={2000}
          placeholder={placeholder}
          className={cn(
            "max-h-40 min-h-[56px] resize-none field-sizing-fixed border-0 bg-transparent p-0 text-sm leading-relaxed text-neutral-900 shadow-none placeholder:text-neutral-400 focus-visible:border-0 focus-visible:ring-0 md:text-sm dark:bg-transparent",
            !isWelcome && "min-h-[44px]",
          )}
        />

        <div className="mt-2 flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2 text-xs text-neutral-500">
            <DarwinMark className="h-5 w-5 rounded-md" />
            <span className="font-medium text-neutral-700">Darwin</span>
            <Badge
              variant="secondary"
              className="h-4 px-1.5 text-[10px] font-medium text-neutral-500"
            >
              Preview
            </Badge>
            <span className="hidden truncate text-neutral-400 sm:inline">
              · chat only
            </span>
          </div>

          <Button
            type="submit"
            size="icon"
            disabled={!input.trim() || disabled}
            aria-label="Send message to Darwin"
            className="h-9 w-9 shrink-0 rounded-full bg-neutral-900 text-white hover:bg-[#ed6507] disabled:bg-neutral-100 disabled:text-neutral-400 disabled:opacity-100"
          >
            {loading ? (
              <Spinner className="size-4 motion-reduce:animate-none" />
            ) : (
              <ArrowUp className="h-4 w-4" />
            )}
          </Button>
        </div>
      </div>
    </form>
  );
}

function MessageItem({ message }: { message: ChatMessage }) {
  if (message.role === "user") {
    return (
      <div className="flex justify-end">
        <div className="max-w-[85%] whitespace-pre-wrap break-words rounded-2xl rounded-br-md bg-neutral-900 px-4 py-2.5 text-sm leading-relaxed text-white">
          {message.text}
        </div>
      </div>
    );
  }

  const links = message.links ?? [];

  return (
    <div className="flex items-start gap-3">
      <AssistantAvatar />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="text-[13px] font-semibold text-neutral-900">
            Darwin
          </span>
          <Badge
            variant="secondary"
            className="h-4 px-1.5 text-[10px] font-medium text-neutral-500"
          >
            Preview
          </Badge>
        </div>

        <div className="mt-1.5 rounded-2xl rounded-tl-md border border-neutral-200 bg-white px-4 py-3 text-sm leading-relaxed text-neutral-700">
          <p className="whitespace-pre-wrap break-words">{message.text}</p>

          {links.length > 0 && (
            <div className="mt-3 flex flex-wrap items-center gap-2">
              {links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    buttonVariants({ variant: "outline", size: "sm" }),
                    "h-8 max-w-full gap-1.5 rounded-lg border-neutral-200 bg-white px-2.5 text-xs font-medium text-neutral-700 hover:border-neutral-300 hover:bg-neutral-50 hover:text-neutral-900 dark:border-neutral-200 dark:bg-white dark:text-neutral-700 dark:hover:border-neutral-300 dark:hover:bg-neutral-50 dark:hover:text-neutral-900",
                  )}
                >
                  {link.kind === "catalog" ? (
                    <Search className="size-3.5 text-[#ed6507]" />
                  ) : (
                    <FileText className="size-3.5 text-[#ed6507]" />
                  )}
                  <span className="max-w-[280px] truncate">{link.label}</span>
                  <ArrowUpRight className="size-3.5 text-neutral-400" />
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ThinkingMessage({ step }: { step: number }) {
  const total = THINKING_STEPS.length;
  const clamped = Math.min(Math.max(step, 0), total);
  const value = Math.round((clamped / total) * 100);

  return (
    <div className="flex items-start gap-3">
      <AssistantAvatar />
      <div className="w-full min-w-0 max-w-[560px]">
        <div className="flex items-center gap-2">
          <span className="text-[13px] font-semibold text-neutral-900">
            Darwin
          </span>
          <span className="text-xs text-neutral-400">Thinking…</span>
        </div>

        <div
          role="status"
          aria-live="polite"
          className="mt-1.5 rounded-2xl rounded-tl-md border border-neutral-200 bg-white px-4 py-3"
        >
          <div className="flex items-center justify-between gap-3 text-xs text-neutral-500">
            <span className="inline-flex items-center gap-1.5 font-medium text-neutral-700">
              <Spinner className="size-3.5 text-neutral-500 motion-reduce:animate-none" />
              Working on your question
            </span>
            <span className="tabular-nums text-neutral-400">{value}%</span>
          </div>

          <Progress
            value={value}
            aria-label="Darwin thinking progress"
            className="mt-2.5 w-full flex-nowrap gap-0 [&_[data-slot=progress-indicator]]:bg-neutral-900 [&_[data-slot=progress-track]]:h-1 [&_[data-slot=progress-track]]:bg-neutral-100"
          />

          <ul className="mt-3 space-y-2">
            {THINKING_STEPS.map((label, index) => {
              const done = index < clamped;
              const active = index === clamped;

              return (
                <li
                  key={label}
                  className={cn(
                    "flex items-center gap-2 text-xs",
                    done
                      ? "text-neutral-700"
                      : active
                        ? "text-neutral-900"
                        : "text-neutral-400",
                  )}
                >
                  {done ? (
                    <Check className="size-3.5 shrink-0 text-neutral-900" />
                  ) : active ? (
                    <Spinner className="size-3.5 shrink-0 text-neutral-500 motion-reduce:animate-none" />
                  ) : (
                    <span
                      aria-hidden="true"
                      className="size-3.5 shrink-0 rounded-full border border-neutral-200"
                    />
                  )}
                  <span className={active ? "font-medium" : undefined}>
                    {label}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}

function loadConversations(userId: string): Conversation[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(storageKeyFor(userId));
    if (!raw) return [];
    return sanitizeConversations(JSON.parse(raw));
  } catch {
    return [];
  }
}

export function DarwinChatApp() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, role, isAuthenticated, isLoading } = useCurrentUser();
  const autoQuery = (searchParams.get("q") ?? "").trim();

  // Auth guard (proxy also protects /chat on full page loads).
  useEffect(() => {
    if (isLoading) return;
    if (!isAuthenticated || !user) {
      const target = autoQuery
        ? `/chat?q=${encodeURIComponent(autoQuery)}`
        : "/chat";
      router.replace(`/login?redirect=${encodeURIComponent(target)}`);
      return;
    }
    if (user.blocked) {
      router.replace("/unauthorized?reason=blocked");
    }
  }, [autoQuery, isAuthenticated, isLoading, router, user]);

  if (isLoading || !isAuthenticated || !user || user.blocked) {
    return (
      <ChatScreenLoader
        label={
          !isLoading && isAuthenticated && user?.blocked
            ? "Redirecting…"
            : !isLoading && !isAuthenticated
              ? "Redirecting to sign in…"
              : "Loading Darwin…"
        }
      />
    );
  }

  return (
    <DarwinChatSession
      key={user.id}
      user={user}
      role={role}
      autoQuery={autoQuery}
    />
  );
}

interface DarwinChatSessionProps {
  user: AppUser;
  role: UserRole;
  autoQuery: string;
}

function DarwinChatSession({ user, role, autoQuery }: DarwinChatSessionProps) {
  const router = useRouter();

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [conversations, setConversations] = useState<Conversation[]>(() =>
    loadConversations(user.id),
  );
  const [activeId, setActiveId] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [pending, setPending] = useState<PendingReply | null>(null);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const autoSentRef = useRef(false);

  const roleConfig = ROLE_CHAT_CONFIG[role] ?? ROLE_CHAT_CONFIG.buyer;

  const activeConversation = useMemo(
    () => conversations.find((conversation) => conversation.id === activeId) ?? null,
    [activeId, conversations],
  );
  const messages = activeConversation?.messages ?? EMPTY_MESSAGES;
  const hasMessages = messages.length > 0;
  const isBusy = pending !== null;
  const pendingHere = pending !== null && pending.conversationId === activeId;
  const pendingStep = pendingHere ? pending.step : -1;

  const sortedConversations = useMemo(
    () => [...conversations].sort((a, b) => b.updatedAt - a.updatedAt),
    [conversations],
  );

  // Persist conversations so history and sidebar links survive reloads.
  useEffect(() => {
    try {
      window.localStorage.setItem(
        storageKeyFor(user.id),
        JSON.stringify(conversations),
      );
    } catch {
      // Storage can fail (quota or private mode) — chat still works for this session.
    }
  }, [conversations, user.id]);

  // Auto-grow the prompt box.
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  }, [input]);

  const submitMessage = useCallback(
    (raw: string, prompt?: FaqPrompt) => {
      const text = raw.replace(/\s+/g, " ").trim();
      if (!text || pending !== null) return;

      const matchedPrompt =
        prompt ??
        roleConfig.prompts.find(
          (item) => item.label.toLowerCase() === text.toLowerCase(),
        );
      const faqLinks = matchedPrompt ? matchedPrompt.links : [];

      const userMessage: ChatMessage = {
        id: createId("msg"),
        role: "user",
        text,
      };

      let targetConversationId: string;
      if (activeId) {
        targetConversationId = activeId;
        setConversations((prev) =>
          prev.map((conversation) =>
            conversation.id === targetConversationId
              ? {
                  ...conversation,
                  messages: [...conversation.messages, userMessage],
                  updatedAt: Date.now(),
                }
              : conversation,
          ),
        );
      } else {
        targetConversationId = createId("chat");
        const now = Date.now();
        const newConversation: Conversation = {
          id: targetConversationId,
          title: conversationTitle(text),
          messages: [userMessage],
          createdAt: now,
          updatedAt: now,
        };
        setConversations((prev) => [newConversation, ...prev]);
        setActiveId(targetConversationId);
      }

      setInput("");
      setPending({
        conversationId: targetConversationId,
        query: text,
        step: 0,
        faqLinks,
      });
    },
    [activeId, pending, roleConfig.prompts],
  );

  // Step through the "thinking" progress, then post an honest preview reply.
  useEffect(() => {
    if (!pending) return;

    if (pending.step >= THINKING_STEPS.length) {
      const timer = window.setTimeout(() => {
        const reply: ChatMessage = {
          id: createId("msg"),
          role: "assistant",
          text: PREVIEW_REPLY_LEAD,
          query: pending.query,
          links: buildReplyLinks(pending.query, pending.faqLinks),
        };
        setConversations((prev) =>
          prev.map((conversation) =>
            conversation.id === pending.conversationId
              ? {
                  ...conversation,
                  messages: [...conversation.messages, reply],
                  updatedAt: Date.now(),
                }
              : conversation,
          ),
        );
        setPending(null);
      }, FINAL_REPLY_DELAY);
      return () => window.clearTimeout(timer);
    }

    const delay = pending.step === 0 ? THINKING_START_DELAY : THINKING_STEP_DELAY;
    const timer = window.setTimeout(() => {
      setPending((prev) =>
        prev ? { ...prev, step: prev.step + 1 } : prev,
      );
    }, delay);
    return () => window.clearTimeout(timer);
  }, [pending]);

  // Carry a ?q= question from the home AI search straight into a new chat.
  useEffect(() => {
    if (!autoQuery || autoSentRef.current) return;
    autoSentRef.current = true;
    submitMessage(autoQuery);
    router.replace("/chat", { scroll: false });
  }, [autoQuery, router, submitMessage]);

  // Keep the newest message in view.
  useEffect(() => {
    if (!hasMessages) return;
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [activeId, hasMessages, messages.length, pendingStep]);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    submitMessage(input);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key !== "Enter" || event.shiftKey) return;
    if (event.nativeEvent.isComposing) return;
    event.preventDefault();
    submitMessage(input);
  };

  const handleSelectConversation = useCallback((id: string) => {
    setActiveId(id);
    setMobileNavOpen(false);
  }, []);

  const handleDeleteConversation = useCallback((id: string) => {
    setConversations((prev) =>
      prev.filter((conversation) => conversation.id !== id),
    );
    setActiveId((prev) => (prev === id ? null : prev));
    setPending((prev) =>
      prev && prev.conversationId === id ? null : prev,
    );
  }, []);

  const handleNewChat = useCallback(() => {
    if (pending) return;
    setActiveId(null);
    setInput("");
    setMobileNavOpen(false);
    router.replace("/chat", { scroll: false });
  }, [pending, router]);

  const handleNavigate = useCallback(
    (href: string) => {
      setMobileNavOpen(false);
      router.push(href);
    },
    [router],
  );

  const handleSignOut = async () => {
    try {
      await signOut();
      toast.success("Signed out");
      router.push("/login");
      router.refresh();
    } catch {
      toast.error("Failed to sign out");
    }
  };

  const sidebarProps: ChatSidebarProps = {
    user,
    role,
    conversations: sortedConversations,
    activeId,
    pendingConversationId: pending?.conversationId ?? null,
    canStartNew: !isBusy,
    onNewChat: handleNewChat,
    onSelect: handleSelectConversation,
    onDelete: handleDeleteConversation,
    onNavigate: handleNavigate,
    onSignOut: handleSignOut,
  };

  const composerProps: Omit<ComposerProps, "variant"> = {
    input,
    onInputChange: setInput,
    onSubmit: handleSubmit,
    onKeyDown: handleKeyDown,
    textareaRef,
    placeholder: roleConfig.placeholder,
    disabled: isBusy,
    loading: pendingHere,
  };

  return (
    <TooltipProvider delay={200}>
      <div className="flex h-dvh w-full overflow-hidden bg-white text-neutral-900">
        {/* Desktop sidebar */}
        {sidebarOpen && (
          <aside
            aria-label="Chat history"
            className="hidden w-[260px] shrink-0 border-r border-neutral-200 bg-white md:block"
          >
            <ChatSidebar
              {...sidebarProps}
              collapseIcon="collapse"
              collapseLabel="Collapse sidebar"
              onCollapse={() => setSidebarOpen(false)}
            />
          </aside>
        )}

        {/* Mobile sidebar */}
        <Sheet open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
          <SheetContent
            side="left"
            showCloseButton={false}
            className="w-[280px] max-w-[86vw] gap-0 border-r border-neutral-200 bg-white p-0 shadow-none sm:max-w-[280px]"
          >
            <SheetTitle className="sr-only">Darwin chat menu</SheetTitle>
            <ChatSidebar
              {...sidebarProps}
              collapseIcon="close"
              collapseLabel="Close menu"
              onCollapse={() => setMobileNavOpen(false)}
            />
          </SheetContent>
        </Sheet>

        {/* Main chat area */}
        <main className="flex min-h-0 min-w-0 flex-1 flex-col bg-white">
          <header
            className={cn(
              "flex h-16 shrink-0 items-center justify-between gap-3 px-4 sm:px-6",
              sidebarOpen && "md:hidden",
            )}
          >
            <div className="flex min-w-0 items-center gap-2">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => setMobileNavOpen(true)}
                aria-label="Open chat menu"
                className="h-9 w-9 shrink-0 rounded-lg text-neutral-600 hover:bg-neutral-100 hover:text-neutral-950 md:hidden"
              >
                <Menu className="h-[18px] w-[18px]" />
              </Button>

              {!sidebarOpen && (
                <Tooltip>
                  <TooltipTrigger
                    render={
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label="Open sidebar"
                        onClick={() => setSidebarOpen(true)}
                        className="hidden h-9 w-9 shrink-0 rounded-lg text-neutral-600 hover:bg-neutral-100 hover:text-neutral-950 md:inline-flex"
                      />
                    }
                  >
                    <PanelLeftOpen className="h-[18px] w-[18px]" />
                  </TooltipTrigger>
                  <TooltipContent side="bottom">Open sidebar</TooltipContent>
                </Tooltip>
              )}

              {hasMessages ? (
                <span className="truncate text-sm font-medium text-neutral-900">
                  {activeConversation?.title ?? "Chat with Darwin"}
                </span>
              ) : (
                <>
                  <Link
                    href="/"
                    className="flex items-center gap-2 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-neutral-300 md:hidden"
                  >
                    <DarwinMark className="h-7 w-7" />
                    <span className="text-[15px] font-bold tracking-tight text-neutral-950">
                      Darwin
                    </span>
                  </Link>
                  {!sidebarOpen && (
                    <span className="hidden text-[15px] font-bold tracking-tight text-neutral-950 md:inline">
                      Darwin
                    </span>
                  )}
                </>
              )}
            </div>

            {hasMessages && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleNewChat}
                disabled={isBusy}
                className="h-8 shrink-0 gap-1.5 rounded-lg border-neutral-200 bg-white px-2.5 text-xs font-medium text-neutral-700 hover:border-neutral-300 hover:bg-neutral-50 hover:text-neutral-950 dark:border-neutral-200 dark:bg-white dark:text-neutral-700 dark:hover:border-neutral-300 dark:hover:bg-neutral-50 dark:hover:text-neutral-950"
              >
                <SquarePen className="size-3.5" />
                New chat
              </Button>
            )}
          </header>

          {hasMessages ? (
            <>
              <div
                ref={scrollRef}
                aria-live="polite"
                className="min-h-0 flex-1 overflow-y-auto overscroll-contain"
              >
                <div className="mx-auto w-full max-w-[760px] px-4 py-6 sm:px-6 sm:py-8">
                  <div className="flex flex-col gap-6">
                    {messages.map((message) => (
                      <MessageItem key={message.id} message={message} />
                    ))}
                    {pendingHere && pending && (
                      <ThinkingMessage step={pending.step} />
                    )}
                  </div>
                </div>
              </div>

              <div className="shrink-0 border-t border-neutral-200 bg-white px-4 pb-4 pt-3 sm:px-6 sm:pb-5">
                <Composer {...composerProps} variant="docked" />
                <p className="mx-auto mt-2 max-w-[680px] text-center text-[11px] text-neutral-400">
                  Darwin is in preview mode — AI answers arrive once the model
                  is connected.
                </p>
              </div>
            </>
          ) : (
            <div className="min-h-0 flex-1 overflow-y-auto">
              <div className="flex min-h-full flex-col items-center justify-center px-4 py-8 sm:px-6 sm:py-10">
                <div className="w-full max-w-[680px]">
                  <div className="flex justify-center">
                    <button
                      type="button"
                      onClick={() => textareaRef.current?.focus()}
                      className="inline-flex max-w-full items-center gap-2 rounded-full border border-neutral-200 bg-white py-1 pl-1 pr-3 text-xs text-neutral-600 outline-none transition-colors hover:border-neutral-300 focus-visible:ring-2 focus-visible:ring-neutral-300"
                    >
                      <span className="rounded-full bg-neutral-900 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">
                        Preview
                      </span>
                      <span className="truncate">
                        Darwin AI chat is now open
                      </span>
                      <ChevronRight className="size-3.5 shrink-0 text-neutral-400" />
                    </button>
                  </div>

                  <h1 className="mt-5 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-2 text-center text-[28px] font-semibold leading-tight tracking-[-0.04em] text-neutral-950 sm:text-4xl">
                    <span>Welcome to</span>
                    <span className="inline-flex items-center gap-2.5">
                      <DarwinMark
                        className="h-9 w-9 sm:h-10 sm:w-10"
                        priority
                      />
                      <span>Darwin</span>
                    </span>
                  </h1>

                  <div className="mt-7">
                    <Composer {...composerProps} variant="welcome" />
                  </div>

                  <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
                    {roleConfig.prompts.map((prompt) => {
                      const Icon = prompt.icon;
                      return (
                        <Button
                          key={prompt.id}
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={isBusy}
                          onClick={() => submitMessage(prompt.label, prompt)}
                          className="h-9 gap-1.5 rounded-lg border-neutral-200 bg-white px-3 text-xs font-medium text-neutral-700 hover:border-neutral-300 hover:bg-neutral-50 hover:text-neutral-900 disabled:opacity-50 dark:border-neutral-200 dark:bg-white dark:text-neutral-700 dark:hover:border-neutral-300 dark:hover:bg-neutral-50 dark:hover:text-neutral-900"
                        >
                          <Icon className="size-3.5 text-[#ed6507]" />
                          {prompt.label}
                        </Button>
                      );
                    })}
                  </div>

                  <p className="mt-4 text-center text-[11px] text-neutral-400">
                    {roleConfig.label} workspace · Preview mode — AI answers
                    arrive once the model is connected.
                  </p>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </TooltipProvider>
  );
}
