import Link from "next/link";
import { InfoDocLayout } from "@/components/shared/info-doc-layout";
import { RESOURCES_SIDEBAR } from "@/data/info-pages";

const ARTICLES = [
  {
    tag: "Engineering",
    date: "December 2026",
    title: "How DigiMart Secures Private Digital Asset Delivery",
    summary:
      "Inside our signed-URL download pipeline that verifies order ownership and expires links automatically.",
    href: "/buyer-guide",
  },
  {
    tag: "Creators",
    date: "December 2026",
    title: "Structuring UI Kits & Code Templates for Higher Conversion",
    summary:
      "Practical tips on preview galleries, concise descriptions, and tagging so buyers find your assets faster.",
    href: "/seller-guide",
  },
  {
    tag: "Platform",
    date: "December 2026",
    title: "Transparent 90/10 Creator Economics Explained",
    summary:
      "Why DigiMart gives creators 90% of every verified paid order with real-time monthly earnings analytics.",
    href: "/become-seller",
  },
];

export default function BlogPage() {
  return (
    <InfoDocLayout
      breadcrumbLabel="Blog"
      title="DigiMart Blog"
      intro="Product updates, engineering deep dives, and practical playbooks for digital asset creators."
      sidebarLinks={RESOURCES_SIDEBAR}
      activeHref="/blog"
      sections={[
        {
          heading: "1. Latest Dispatches",
          paragraphs: [
            "Read our latest guides on publishing, securing, and scaling digital products on DigiMart.",
          ],
        },
      ]}
      extraContent={
        <div className="space-y-4">
          {ARTICLES.map((post) => (
            <Link
              key={post.title}
              href={post.href}
              className="glass-panel block rounded-2xl p-5 transition-colors hover:border-[#ed6507]"
            >
              <div className="flex items-center gap-2.5 text-xs">
                <span className="rounded-full bg-[#ed6507]/10 px-2.5 py-0.5 font-semibold text-[#ed6507]">
                  {post.tag}
                </span>
                <span className="text-neutral-400">{post.date}</span>
              </div>
              <h3 className="mt-2.5 text-base font-bold text-black">
                {post.title}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-neutral-600">
                {post.summary}
              </p>
            </Link>
          ))}
        </div>
      }
    />
  );
}
