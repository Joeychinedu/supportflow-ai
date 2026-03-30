"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

const heroStats = [
  {
    value: "476K",
    label:
      "AI replies and suggested drafts generated across startup support teams.",
  },
  {
    value: "1.44K",
    label:
      "Knowledge articles, docs, and runbooks indexed inside active workspaces.",
  },
  {
    value: "1.5M+",
    label:
      "Customer messages processed with grounded retrieval and confidence scoring.",
  },
  {
    value: "192K",
    label: "Escalation-safe responses delivered before a human had to step in.",
  },
];

const featureTabs = [
  {
    title: "AI Assist",
    body: "Generate grounded replies from internal notes, docs, and help-center content.",
    panelTitle: "Cited support answers",
    panelBody:
      "SupportFlow retrieves the right source material, drafts a reply, and exposes citations plus confidence before agents send anything customer-facing.",
  },
  {
    title: "Inbox Control",
    body: "Review AI suggestions, assign threads, escalate low-confidence cases, and keep notes in one flow.",
    panelTitle: "Agent workspace",
    panelBody:
      "Teams move from suggested reply to escalation without leaving the conversation detail, which keeps context intact for support agents and managers.",
  },
  {
    title: "Knowledge Ops",
    body: "Track source ingestion, chunk coverage, and stale content with operational visibility.",
    panelTitle: "Source health",
    panelBody:
      "Uploaded docs, imported FAQs, and internal notes become searchable artifacts with status tracking, chunk counts, and ingestion history.",
  },
  {
    title: "Workspace Analytics",
    body: "Watch confidence trends, unresolved ticket volume, and support throughput across the team.",
    panelTitle: "Confidence analytics",
    panelBody:
      "Admins can identify weak coverage areas, low-confidence ticket clusters, and the support workflows where human escalation is still needed.",
  },
];

const gridFeatures = [
  {
    title: "Truly Collaborative",
    body: "Invite admins and support agents into the same workspace with clear roles and shared operational visibility.",
  },
  {
    title: "Advanced AI",
    body: "Use OpenAI-compatible patterns for support answers, suggested replies, retrieval, and confidence scoring.",
  },
  {
    title: "Simple Snippets",
    body: "Turn knowledge sources into reusable chunks that power search, citations, and answer generation.",
  },
  {
    title: "Precise Activity",
    body: "Track key actions like source ingestion, escalations, API key updates, and workspace changes with auditability.",
  },
  {
    title: "Real-time Feedback",
    body: "Capture notes, assignments, reply drafts, and follow-up actions where support work actually happens.",
  },
];

const darkWorkflowItems = [
  {
    title: "Make AI answers feel reliable",
    body: "Keep grounded responses, cited sources, and confidence checks together so agents can move quickly without losing trust.",
  },
  {
    title: "Bring agents and ops closer",
    body: "Connect support agents, admins, and workspace owners through shared inboxes, notes, and escalation routing.",
  },
  {
    title: "Scale your support team cleanly",
    body: "Use modular knowledge ingestion, analytics, and role-aware settings as volume grows beyond a single queue.",
  },
];

const pricingMarks = ["1K", "5K", "10K", "15K", "1M"];
const pricingTiers = [
  {
    contacts: "1K",
    plans: { starter: "29", growth: "49", scale: "99" },
  },
  {
    contacts: "5K",
    plans: { starter: "59", growth: "119", scale: "249" },
  },
  {
    contacts: "10K",
    plans: { starter: "99", growth: "179", scale: "349" },
  },
  {
    contacts: "15K",
    plans: { starter: "149", growth: "249", scale: "499" },
  },
  {
    contacts: "1M",
    plans: { starter: "1490", growth: "2490", scale: "4999" },
  },
];

const pricingFeatures = [
  "Unlimited support inboxes",
  "Knowledge base ingestion",
  "AI-assisted replies",
  "Escalation controls",
  "Workspace analytics",
  "Team administration",
];

const faqs = [
  {
    question: "Can I start with a small support team?",
    answer:
      "Yes. SupportFlow is designed for startups and small businesses that want a credible AI-first support stack before they have a large CX team.",
  },
  {
    question: "What AI provider does SupportFlow use?",
    answer:
      "The product is built around OpenAI-compatible patterns so provider configuration can evolve without changing the core support workflow.",
  },
  {
    question: "Can I switch from monthly to annual billing later?",
    answer:
      "Yes. The current billing surface is a v1 placeholder, but the product structure already supports plan and billing-cycle state cleanly.",
  },
  {
    question:
      "Can I use SupportFlow for customer and internal support knowledge?",
    answer:
      "Absolutely. You can ingest public docs, FAQs, help-center content, and internal support notes into the same retrieval system.",
  },
  {
    question: "How does escalation work?",
    answer:
      "Agents can escalate manually, or the system can escalate automatically when confidence falls below acceptable thresholds.",
  },
  {
    question: "Do I get team management and roles?",
    answer:
      "Yes. Workspaces support owner, admin, and support agent roles with invite and access-management flows already scaffolded.",
  },
];

const testimonials = [
  {
    name: "Lina James",
    handle: "@linaj87",
    quote:
      "SupportFlow looks like the kind of support platform an early-stage startup would actually buy, not just demo.",
  },
  {
    name: "Sarah Mendes",
    handle: "@saramendes",
    quote:
      "The AI reply workflow feels grounded and operational. It understands the job to be done, not just the UI trend.",
  },
  {
    name: "Michal Rutt",
    handle: "@michrutt",
    quote:
      "The knowledge ingestion and source-health story makes this feel much more credible than a generic chatbot dashboard.",
  },
  {
    name: "Mary Kahl",
    handle: "@marykahl",
    quote:
      "This is the rare portfolio SaaS project that looks structured enough to extend into a real product.",
  },
  {
    name: "Katy Dragán",
    handle: "@katyd",
    quote:
      "The inbox, analytics, and escalation flows line up with how support teams actually work under pressure.",
  },
  {
    name: "Karl Ahmed",
    handle: "@karl87",
    quote:
      "The design system feels restrained and premium, which gives the whole product more trust immediately.",
  },
  {
    name: "Carlotta Grech",
    handle: "@carlagrech",
    quote:
      "The confidence analytics and source operations screens are the details that make the platform believable.",
  },
  {
    name: "Alejandra Gok",
    handle: "@alejandraIT",
    quote:
      "It feels like a funded startup demo environment, not a tutorial clone trying to imitate one.",
  },
];

function FaqItem({
  id,
  question,
  answer,
  initialOpen = false,
}: {
  id: string;
  question: string;
  answer: string;
  initialOpen?: boolean;
}) {
  const [open, setOpen] = useState(initialOpen);

  return (
    <div className="rounded-sm bg-zinc-100">
      <button
        type="button"
        className="flex w-full items-center justify-between px-4 py-2.5 text-left font-inter-tight font-medium text-zinc-800"
        aria-expanded={open}
        aria-controls={`faq-${id}`}
        onClick={() => setOpen((value) => !value)}
      >
        <span>{question}</span>
        <span className="ml-8 text-zinc-400">{open ? "−" : "+"}</span>
      </button>
      <div
        id={`faq-${id}`}
        className={`grid overflow-hidden text-sm text-zinc-500 transition-all duration-300 ${open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}
      >
        <div className="overflow-hidden px-4 pb-3">{answer}</div>
      </div>
    </div>
  );
}

function PricingCard({
  name,
  price,
  inverted = false,
}: {
  name: string;
  price: string;
  inverted?: boolean;
}) {
  return (
    <div className="h-full">
      <div
        className={
          inverted
            ? "relative flex h-full flex-col rounded-lg bg-zinc-800 p-6"
            : "relative flex h-full flex-col rounded-lg border border-transparent p-6 [background:linear-gradient(var(--color-zinc-50),var(--color-zinc-50))_padding-box,linear-gradient(120deg,var(--color-zinc-300),var(--color-zinc-100),var(--color-zinc-300))_border-box]"
        }
      >
        {inverted ? (
          <div className="absolute top-6 right-6 h-16 w-16 rounded-full bg-zinc-200/10 blur-2xl" />
        ) : null}
        <div className="mb-4">
          <div
            className={`mb-1 text-lg font-semibold ${inverted ? "text-zinc-200" : "text-zinc-900"}`}
          >
            {name}
          </div>
          <div className="font-inter-tight mb-2 inline-flex items-baseline">
            <span
              className={`text-2xl font-bold ${inverted ? "text-zinc-200" : "text-zinc-900"}`}
            >
              $
            </span>
            <span
              className={`text-3xl font-bold ${inverted ? "text-zinc-200" : "text-zinc-900"}`}
            >
              {price}
            </span>
            <span className="font-medium text-zinc-500">/mo</span>
          </div>
          <div className={inverted ? "text-zinc-500" : "text-zinc-500"}>
            {name === "Starter"
              ? "For lean support teams building their first AI-assisted support operation."
              : name === "Growth"
                ? "For scaling companies that need confident AI workflows and stronger operational visibility."
                : "For mature teams that need more seats, custom controls, and deeper process governance."}
          </div>
        </div>
        <div className="grow">
          <div
            className={`mb-4 text-sm font-medium ${inverted ? "text-zinc-200" : "text-zinc-900"}`}
          >
            Includes:
          </div>
          <ul className="space-y-3 text-sm text-zinc-500">
            {pricingFeatures.map((feature) => (
              <li key={feature} className="flex items-center">
                <svg
                  className="mr-3 h-3 w-3 shrink-0 fill-emerald-500"
                  viewBox="0 0 12 12"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path d="M10.28 2.28 3.989 8.575 1.695 6.28A1 1 0 1 0 .28 7.695l3 3a1 1 0 0 0 1.414 0l7-7A1 1 0 1 0 10.28 2.28Z" />
                </svg>
                <span>{feature}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="mt-8">
          <Link
            href="/signup"
            className={
              inverted
                ? "btn w-full bg-white text-gray-700 border border-gray-200 shadow-sm hover:bg-gray-50"
                : "btn w-full bg-linear-to-t from-blue-600 to-blue-500 text-white shadow-sm hover:shadow-md"
            }
          >
            Try for Free
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function HomePage() {
  const [selectedTab, setSelectedTab] = useState(0);
  const [selectedTier, setSelectedTier] = useState(2);
  const tier = pricingTiers[selectedTier];
  const progress = useMemo(
    () => `${(100 / (pricingTiers.length - 1)) * selectedTier}%`,
    [selectedTier],
  );
  const segmentsWidth = useMemo(
    () => `${100 / (pricingTiers.length - 1)}%`,
    [],
  );

  return (
    <main className="grow">
      <header className="absolute top-2 z-30 w-full md:top-6">
        <div className="px-4 sm:px-6">
          <div className="mx-auto max-w-3xl">
            <div className="sf-surface flex h-14 items-center justify-between px-3">
              <Link
                href="/"
                className="flex items-center justify-center rounded-lg bg-linear-to-t from-blue-600 to-blue-500 shadow-sm"
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-lg">
                  <span className="font-inter-tight text-sm font-semibold text-white">
                    SF
                  </span>
                </div>
              </Link>
              <nav className="flex items-center">
                <ul className="flex items-center gap-1">
                  <li>
                    <Link
                      className="flex items-center px-3 py-2 text-sm font-medium text-gray-500 transition hover:text-gray-900"
                      href="/login"
                    >
                      Log in
                    </Link>
                  </li>
                  <li className="ml-1">
                    <Link
                      className="btn-sm bg-linear-to-t from-blue-600 to-blue-500 text-white shadow-sm hover:shadow-md"
                      href="/signup"
                    >
                      Request Demo
                    </Link>
                  </li>
                </ul>
              </nav>
            </div>
          </div>
        </div>
      </header>

      <section className="relative before:absolute before:inset-0 before:-z-10 before:h-80 before:bg-linear-to-br before:from-gray-50 before:to-blue-50/30 before:pointer-events-none">
        <div className="pt-32 pb-12 md:pt-40 md:pb-20">
          <div className="sf-container">
            <div className="mx-auto max-w-3xl pb-12 text-center md:pb-16">
              <h1 className="font-inter-tight bg-linear-to-r from-gray-400 via-gray-800 to-gray-800 bg-clip-text pb-4 text-4xl font-bold text-transparent md:text-5xl lg:text-6xl">
                The AI support{" "}
                <em className="relative inline-flex items-center justify-center not-italic text-gray-800">
                  {" "}
                  platform
                  <svg
                    className="absolute -z-10 w-[calc(100%+1rem)] fill-blue-200"
                    xmlns="http://www.w3.org/2000/svg"
                    width="223"
                    height="62"
                    viewBox="0 0 223 62"
                    aria-hidden="true"
                    preserveAspectRatio="none"
                  >
                    <path d="M45.654 53.62c17.666 3.154 35.622 4.512 53.558 4.837 17.94.288 35.91-.468 53.702-2.54 8.89-1.062 17.742-2.442 26.455-4.352 8.684-1.945 17.338-4.3 25.303-7.905 3.94-1.81 7.79-3.962 10.634-6.777 1.38-1.41 2.424-2.994 2.758-4.561.358-1.563-.078-3.143-1.046-4.677-.986-1.524-2.43-2.96-4.114-4.175a37.926 37.926 0 0 0-5.422-3.32c-3.84-1.977-7.958-3.563-12.156-4.933-8.42-2.707-17.148-4.653-25.95-6.145-8.802-1.52-17.702-2.56-26.622-3.333-17.852-1.49-35.826-1.776-53.739-.978-8.953.433-17.898 1.125-26.79 2.22-8.887 1.095-17.738 2.541-26.428 4.616-4.342 1.037-8.648 2.226-12.853 3.676-4.197 1.455-8.314 3.16-12.104 5.363-1.862 1.13-3.706 2.333-5.218 3.829-1.52 1.47-2.79 3.193-3.285 5.113-.528 1.912-.127 3.965.951 5.743 1.07 1.785 2.632 3.335 4.348 4.68 2.135 1.652 3.2 2.672 2.986 3.083-.18.362-1.674.114-4.08-1.638-1.863-1.387-3.63-3.014-4.95-5.09C.94 35.316.424 34.148.171 32.89c-.275-1.253-.198-2.579.069-3.822.588-2.515 2.098-4.582 3.76-6.276 1.673-1.724 3.612-3.053 5.57-4.303 3.96-2.426 8.177-4.278 12.457-5.868 4.287-1.584 8.654-2.89 13.054-4.036 8.801-2.292 17.74-3.925 26.716-5.19C70.777 2.131 79.805 1.286 88.846.723c18.087-1.065 36.236-.974 54.325.397 9.041.717 18.07 1.714 27.042 3.225 8.972 1.485 17.895 3.444 26.649 6.253 4.37 1.426 8.697 3.083 12.878 5.243a42.11 42.11 0 0 1 6.094 3.762c1.954 1.44 3.823 3.2 5.283 5.485a12.515 12.515 0 0 1 1.63 3.88c.164.706.184 1.463.253 2.193-.063.73-.094 1.485-.247 2.195-.652 2.886-2.325 5.141-4.09 6.934-3.635 3.533-7.853 5.751-12.083 7.688-8.519 3.778-17.394 6.09-26.296 7.998-8.917 1.86-17.913 3.152-26.928 4.104-18.039 1.851-36.17 2.295-54.239 1.622-18.062-.713-36.112-2.535-53.824-6.23-5.941-1.31-5.217-2.91.361-1.852" />
                  </svg>
                </em>{" "}
                for cross-functional customer work
              </h1>
              <p className="text-lg text-gray-500">
                SupportFlow gives startups a polished AI-first support platform
                for grounded replies, conversation operations, knowledge
                ingestion, and confidence-based escalation.
              </p>
              <div className="mx-auto mt-8 flex max-w-xs flex-col justify-center gap-4 sm:max-w-none sm:flex-row">
                <Link
                  className="btn w-full bg-linear-to-t from-blue-600 to-blue-500 text-white shadow-sm hover:shadow-md sm:w-auto"
                  href="/signup"
                >
                  Request Demo
                </Link>
                <Link
                  className="btn w-full bg-white text-gray-700 border border-gray-200 shadow-sm hover:bg-gray-50 sm:w-auto"
                  href="/login"
                >
                  Try for Free
                </Link>
              </div>
            </div>
          </div>

          <div className="relative mx-auto flex max-w-6xl justify-center px-4 pb-12 sm:px-6 md:pb-20 before:absolute before:-top-12 before:-z-10 before:h-96 before:w-96 before:rounded-full before:bg-blue-500 before:opacity-[.10] before:blur-3xl">
            <div className="w-full rounded-lg bg-zinc-800 p-0 text-zinc-200 shadow-2xl">
              <div className="flex items-center justify-between border-b border-zinc-700/80 px-5 py-4 text-sm text-zinc-400">
                <div className="flex items-center gap-4">
                  <div className="flex h-5 w-5 items-center justify-center rounded-full bg-zinc-200/80 text-[10px] text-zinc-900">
                    ●
                  </div>
                  <span>File</span>
                  <span>Edit</span>
                  <span>Insert</span>
                  <span>Format</span>
                  <span>Help</span>
                </div>
                <div className="hidden md:block">SupportFlow Workspace</div>
                <div className="flex items-center gap-3">
                  <div className="hidden h-7 items-center gap-1 md:flex">
                    <div className="h-7 w-7 rounded-full bg-zinc-200/70" />
                    <div className="h-7 w-7 rounded-full bg-zinc-200/50" />
                    <div className="h-7 w-7 rounded-full bg-zinc-200/40" />
                  </div>
                  <span className="font-medium text-violet-300">Share</span>
                </div>
              </div>

              <div className="grid gap-0 lg:grid-cols-[230px_1fr_250px]">
                <div className="border-r border-zinc-700/80 p-4">
                  <div className="rounded-md bg-zinc-700/60 px-3 py-2 text-sm text-zinc-400">
                    Search sources
                  </div>
                  <div className="mt-4 text-xs uppercase tracking-[0.18em] text-zinc-500">
                    Channels
                  </div>
                  <div className="mt-3 space-y-3 text-sm text-zinc-300">
                    <div># Product docs</div>
                    <div># Escalation policies</div>
                    <div># Billing playbooks</div>
                    <div># Internal notes</div>
                  </div>
                </div>

                <div className="p-5">
                  <div className="mb-4 flex items-center justify-between text-sm text-zinc-400">
                    <span>Reply composer</span>
                    <span>Confidence 87%</span>
                  </div>
                  <div className="rounded-xl border border-zinc-700/80 bg-zinc-900/40 p-6">
                    <div className="text-sm text-zinc-500">Suggested reply</div>
                    <div className="mt-4 max-w-xl text-sm leading-7 text-zinc-300">
                      We found a likely token refresh issue with the Shopify
                      connection. Please reconnect the integration and retry the
                      sync. If it still fails, escalate to engineering with the
                      cited runbook attached.
                    </div>
                    <div className="mt-6 grid gap-4 md:grid-cols-2">
                      <div className="rounded-lg border border-zinc-700/80 bg-zinc-800/70 p-4">
                        <div className="text-xs uppercase tracking-[0.18em] text-zinc-500">
                          Source
                        </div>
                        <div className="mt-2 text-sm text-zinc-200">
                          Shopify integration troubleshooting
                        </div>
                      </div>
                      <div className="rounded-lg border border-zinc-700/80 bg-zinc-800/70 p-4">
                        <div className="text-xs uppercase tracking-[0.18em] text-zinc-500">
                          Action
                        </div>
                        <div className="mt-2 text-sm text-zinc-200">
                          Escalate if reconnect fails after retry
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="border-l border-zinc-700/80 p-4">
                  <div className="rounded-md border border-zinc-700/80 bg-zinc-700/30 px-4 py-3">
                    <div className="text-sm font-medium text-zinc-300">
                      Effects
                    </div>
                    <div className="mt-3 rounded-md bg-zinc-800/80 px-3 py-4 text-sm text-zinc-500">
                      Tone selector, escalation settings, and source visibility
                      all live here.
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="sf-container">
            <div className="mx-auto grid max-w-sm items-start gap-12 text-center sm:grid-cols-2 md:max-w-none md:grid-cols-4 md:gap-0">
              {heroStats.map((stat) => (
                <div key={stat.value} className="relative px-5">
                  <h4 className="font-inter-tight mb-2 text-2xl font-bold tabular-nums md:text-3xl">
                    {stat.value}
                  </h4>
                  <p className="text-sm text-zinc-500">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="relative bg-gray-50/80">
        <div className="py-12 md:py-20">
          <div className="sf-container">
            <div className="mx-auto max-w-3xl pb-12 text-center">
              <h2 className="font-inter-tight mb-4 text-3xl font-bold text-gray-800 md:text-4xl">
                Go further than the speed of support
              </h2>
              <p className="text-lg text-gray-500">
                AI reads your knowledge base, understands conversation context,
                and helps teams act with more confidence and less friction.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
              {featureTabs.map((tab, index) => (
                <button
                  key={tab.title}
                  type="button"
                  className={`rounded-sm border border-transparent px-4 py-5 text-left ${selectedTab !== index ? "bg-zinc-100 opacity-60 transition hover:opacity-100" : "[background:linear-gradient(var(--color-white),var(--color-white))_padding-box,linear-gradient(120deg,var(--color-zinc-300),var(--color-zinc-100),var(--color-zinc-300))_border-box] shadow-xs rotate-1"}`}
                  onClick={() => setSelectedTab(index)}
                >
                  <div className="mb-1 flex items-center justify-between">
                    <div className="font-inter-tight font-semibold text-zinc-900">
                      {tab.title}
                    </div>
                    <svg
                      className={`ml-2 shrink-0 fill-zinc-400 ${selectedTab !== index ? "hidden" : ""}`}
                      xmlns="http://www.w3.org/2000/svg"
                      width="10"
                      height="10"
                    >
                      <path d="M8.667.186H2.675a.999.999 0 0 0 0 1.998h3.581L.971 7.469a.999.999 0 1 0 1.412 1.412l5.285-5.285v3.58a.999.999 0 1 0 1.998 0V1.186a.999.999 0 0 0-.999-.999Z" />
                    </svg>
                  </div>
                  <div className="text-sm text-zinc-500">{tab.body}</div>
                </button>
              ))}
            </div>

            <div className="relative -mx-6 pt-12 md:pt-20 [mask-image:linear-gradient(white_0%,white_calc(100%-40px),_transparent_calc(100%-1px))]">
              <div className="mx-6">
                <div className="inline-flex w-full justify-center">
                  <div className="w-full max-w-4xl rounded-t-lg border border-transparent bg-white p-8 shadow-2xl [background:linear-gradient(var(--color-white),var(--color-white))_padding-box,linear-gradient(120deg,var(--color-zinc-300),var(--color-zinc-100),var(--color-zinc-300))_border-box]">
                    <div className="grid gap-8 md:grid-cols-[1fr_0.74fr]">
                      <div>
                        <div className="font-inter-tight text-2xl font-semibold text-zinc-900">
                          {featureTabs[selectedTab].panelTitle}
                        </div>
                        <p className="mt-4 text-sm leading-7 text-zinc-500">
                          {featureTabs[selectedTab].panelBody}
                        </p>
                      </div>
                      <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-5">
                        <div className="text-xs uppercase tracking-[0.18em] text-zinc-500">
                          Preview
                        </div>
                        <div className="mt-4 space-y-3">
                          <div className="h-10 rounded-md bg-zinc-200/70" />
                          <div className="h-10 rounded-md bg-zinc-200/50" />
                          <div className="h-24 rounded-md bg-zinc-100" />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section>
        <div className="py-12 md:py-20">
          <div className="sf-container">
            <div className="relative mx-auto max-w-3xl pb-12 text-center md:pb-20">
              <h2 className="font-inter-tight mb-4 text-3xl font-bold text-gray-800 md:text-4xl">
                AI-powered features and effects
              </h2>
              <p className="text-lg text-gray-500">
                SupportFlow turns support docs, conversations, and internal
                playbooks into an operating layer your team can actually use
                every day.
              </p>
            </div>

            <div className="mx-auto grid max-w-xs gap-8 sm:max-w-none sm:grid-cols-2 sm:gap-4 md:grid-cols-3 lg:gap-8">
              <article className="flex flex-col rounded-lg border border-transparent sm:col-span-2 [background:linear-gradient(var(--color-white),var(--color-zinc-50))_padding-box,linear-gradient(120deg,var(--color-zinc-300),var(--color-zinc-100),var(--color-zinc-300))_border-box]">
                <div className="grow p-5 pt-6">
                  <div className="mb-1 flex items-center space-x-3">
                    <div className="h-5 w-5 rounded-sm border border-zinc-300" />
                    <h3 className="font-inter-tight font-semibold text-zinc-900">
                      {gridFeatures[0].title}
                    </h3>
                  </div>
                  <p className="max-w-md text-sm text-zinc-500">
                    {gridFeatures[0].body}
                  </p>
                </div>
                <figure className="px-5 pb-5">
                  <div className="rounded-lg border border-zinc-200 bg-white p-4 shadow-sm">
                    <div className="mb-4 text-sm font-medium text-zinc-700">
                      Timeline
                    </div>
                    <div className="space-y-4">
                      <div className="h-12 rounded-md bg-zinc-100" />
                      <div className="h-12 rounded-md bg-zinc-50" />
                      <div className="h-12 rounded-md bg-zinc-100" />
                    </div>
                  </div>
                </figure>
              </article>

              <article className="flex flex-col rounded-lg border border-transparent [background:linear-gradient(var(--color-white),var(--color-zinc-50))_padding-box,linear-gradient(120deg,var(--color-zinc-300),var(--color-zinc-100),var(--color-zinc-300))_border-box]">
                <div className="grow p-5 pt-6">
                  <div className="mb-1 flex items-center space-x-3">
                    <div className="h-5 w-5 rounded-full border border-zinc-300" />
                    <h3 className="font-inter-tight font-semibold text-zinc-900">
                      {gridFeatures[1].title}
                    </h3>
                  </div>
                  <p className="max-w-md text-sm text-zinc-500">
                    {gridFeatures[1].body}
                  </p>
                </div>
                <figure className="px-5 pb-5">
                  <div className="flex h-[280px] items-center justify-center rounded-lg bg-radial from-violet-200/60 via-white to-white">
                    <div className="h-16 w-16 rounded-full bg-zinc-900 shadow-[0_0_0_20px_rgba(255,255,255,0.9),0_0_60px_rgba(139,92,246,0.35)]" />
                  </div>
                </figure>
              </article>

              {gridFeatures.slice(2).map((feature) => (
                <article
                  key={feature.title}
                  className="flex flex-col rounded-lg border border-transparent [background:linear-gradient(var(--color-white),var(--color-zinc-50))_padding-box,linear-gradient(120deg,var(--color-zinc-300),var(--color-zinc-100),var(--color-zinc-300))_border-box]"
                >
                  <div className="grow p-5 pt-6">
                    <div className="mb-1 flex items-center space-x-3">
                      <div className="h-4 w-4 rounded-sm border border-zinc-300" />
                      <h3 className="font-inter-tight font-semibold text-zinc-900">
                        {feature.title}
                      </h3>
                    </div>
                    <p className="max-w-md text-sm text-zinc-500">
                      {feature.body}
                    </p>
                  </div>
                  <figure className="px-5 pb-5">
                    <div className="h-[180px] rounded-lg bg-zinc-100" />
                  </figure>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="relative bg-zinc-800 after:absolute after:top-0 after:right-0 after:h-full after:w-96 after:bg-linear-to-l after:from-zinc-800 after:pointer-events-none max-lg:after:hidden">
        <div className="py-12 md:py-20">
          <div className="sf-container">
            <div className="space-y-12 lg:flex lg:space-x-12 lg:space-y-0 xl:space-x-24">
              <div className="lg:min-w-[524px]">
                <div className="mb-8">
                  <div className="mb-4 inline-flex rounded-full border border-zinc-700 bg-zinc-800 px-4 py-0.5 text-sm font-medium text-zinc-400">
                    Scale Your Team
                  </div>
                  <h3 className="font-inter-tight mb-4 text-3xl font-bold text-zinc-200">
                    Design-powered workflows for teams of any size
                  </h3>
                  <p className="text-lg text-zinc-500">
                    SupportFlow understands the support operation you are
                    building, learns from your structure, and helps your team
                    move faster with less operational drag.
                  </p>
                </div>
                <div className="space-y-2">
                  {darkWorkflowItems.map((item, index) => (
                    <div
                      key={item.title}
                      className={`flex items-center rounded-sm border border-transparent px-6 py-4 ${index === 0 ? "[background:linear-gradient(#2E2E32,#2E2E32)_padding-box,linear-gradient(120deg,var(--color-zinc-700),transparent,var(--color-zinc-700))_border-box]" : ""}`}
                    >
                      <div className="mr-3 h-6 w-6 rounded-full border border-zinc-600" />
                      <div>
                        <div className="font-inter-tight mb-1 text-lg font-semibold text-zinc-200">
                          {item.title}
                        </div>
                        <div className="text-zinc-500">{item.body}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="relative lg:max-w-none">
                <div className="rounded-lg bg-zinc-900/40 p-4 shadow-2xl">
                  <div className="grid min-h-[620px] gap-4 rounded-lg border border-zinc-700/70 bg-zinc-800/70 p-4">
                    <div className="h-12 rounded-md bg-zinc-700/40" />
                    <div className="grid gap-4 md:grid-cols-[240px_1fr]">
                      <div className="rounded-md bg-zinc-700/30 p-4">
                        <div className="h-8 rounded-md bg-zinc-600/40" />
                        <div className="mt-4 space-y-3">
                          <div className="h-4 rounded bg-zinc-600/30" />
                          <div className="h-4 rounded bg-zinc-600/30" />
                          <div className="h-4 rounded bg-zinc-600/30" />
                          <div className="h-4 rounded bg-zinc-600/30" />
                        </div>
                      </div>
                      <div className="relative rounded-md bg-zinc-700/20 p-4">
                        <div className="absolute top-1/3 left-1/4 rounded-xl bg-zinc-600/60 px-4 py-3 text-sm text-zinc-200 shadow-xl">
                          <div className="font-medium">Mark Gilt</div>
                          <div className="mt-2 max-w-xs text-zinc-300">
                            Please change the reply tone from neutral to
                            empathetic and add the escalation note.
                          </div>
                        </div>
                        <div className="mt-12 flex h-full items-center justify-center">
                          <div className="h-48 w-48 rounded-full bg-zinc-300/10 shadow-[0_0_120px_rgba(255,255,255,0.08)]" />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="absolute left-0 bottom-0 h-32 w-32 translate-y-1/3 -translate-x-1/2 rounded-full bg-zinc-200/70 mix-blend-exclusion blur-[2px]" />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section>
        <div className="py-12 md:py-20">
          <div className="sf-container">
            <div className="relative mx-auto max-w-3xl pb-12 text-center">
              <h2 className="font-inter-tight mb-4 text-3xl font-bold text-gray-800 md:text-4xl">
                Start your journey today
              </h2>
              <p className="text-lg text-gray-500">
                Start running AI-assisted customer support for free. Upgrade
                when your knowledge base, ticket volume, and team complexity
                increase.
              </p>
            </div>

            <div className="pb-12 md:pb-20">
              <div className="mx-auto mb-12 max-w-sm space-y-3 lg:mb-16 lg:max-w-3xl">
                <div className="text-center text-sm font-medium text-zinc-700">
                  {tier.contacts} contacts/month
                </div>
                <div
                  className="relative flex items-center"
                  style={{
                    ["--progress" as string]: progress,
                    ["--segments-width" as string]: segmentsWidth,
                  }}
                >
                  <div className="absolute left-2.5 right-2.5 h-1.5 overflow-hidden rounded-full bg-zinc-200 before:absolute before:inset-0 before:bg-linear-to-r before:from-zinc-400 before:to-zinc-800 before:[mask-image:linear-gradient(to_right,var(--color-white),var(--color-white)_var(--progress),transparent_var(--progress))] after:absolute after:inset-0 after:bg-[repeating-linear-gradient(to_right,transparent,transparent_calc(var(--segments-width)-1px),rgba(255,255,255,0.7)_calc(var(--segments-width)-1px),rgba(255,255,255,0.7)_calc(var(--segments-width)+1px))]" />
                  <input
                    className="relative w-full cursor-pointer appearance-none bg-transparent focus:outline-hidden [&::-moz-range-thumb]:h-5 [&::-moz-range-thumb]:w-5 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-none [&::-moz-range-thumb]:bg-white [&::-moz-range-thumb]:shadow-sm [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:shadow-sm"
                    type="range"
                    min="0"
                    max={pricingTiers.length - 1}
                    aria-label="Pricing slider"
                    value={selectedTier}
                    onChange={(event) =>
                      setSelectedTier(Number(event.target.value))
                    }
                  />
                </div>
                <ul className="flex justify-between px-2.5 text-xs font-medium text-zinc-500">
                  {pricingMarks.map((mark) => (
                    <li key={mark} className="relative">
                      <span className="absolute -translate-x-1/2">{mark}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mx-auto grid max-w-sm items-start gap-6 lg:max-w-none lg:grid-cols-3">
                <PricingCard name="Starter" price={tier.plans.starter} />
                <PricingCard name="Growth" price={tier.plans.growth} inverted />
                <PricingCard name="Scale" price={tier.plans.scale} />
              </div>
            </div>

            <div className="mx-auto max-w-3xl space-y-3">
              {faqs.map((faq, index) => (
                <FaqItem
                  key={faq.question}
                  id={`${index + 1}`}
                  question={faq.question}
                  answer={faq.answer}
                  initialOpen={index === 3}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="bg-zinc-800">
        <div className="py-12 md:py-20">
          <div className="sf-container">
            <div className="mx-auto max-w-3xl pb-12 text-center md:pb-20">
              <h2 className="font-inter-tight text-3xl font-bold text-zinc-200 md:text-4xl">
                Loved by thousands of support teams from around the world
              </h2>
            </div>
          </div>
          <div className="mx-auto max-w-[94rem] space-y-6">
            <div className="grid gap-6 px-8 md:grid-cols-4">
              {testimonials.slice(0, 4).map((testimonial) => (
                <div
                  key={testimonial.name}
                  className="rounded-sm bg-zinc-700/30 p-5 text-zinc-300"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-zinc-300/80" />
                    <div>
                      <div className="font-inter-tight font-semibold text-zinc-100">
                        {testimonial.name}
                      </div>
                      <div className="text-sm text-zinc-500">
                        {testimonial.handle}
                      </div>
                    </div>
                  </div>
                  <p className="mt-4 leading-8 text-zinc-400">
                    "{testimonial.quote}"
                  </p>
                </div>
              ))}
            </div>
            <div className="grid gap-6 px-8 md:grid-cols-4">
              {testimonials.slice(4).map((testimonial) => (
                <div
                  key={testimonial.name}
                  className="rounded-sm bg-zinc-700/30 p-5 text-zinc-300"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-zinc-300/80" />
                    <div>
                      <div className="font-inter-tight font-semibold text-zinc-100">
                        {testimonial.name}
                      </div>
                      <div className="text-sm text-zinc-500">
                        {testimonial.handle}
                      </div>
                    </div>
                  </div>
                  <p className="mt-4 leading-8 text-zinc-400">
                    "{testimonial.quote}"
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section>
        <div className="py-12 md:py-20">
          <div className="sf-container">
            <div className="relative mx-auto max-w-3xl pb-12 text-center md:pb-16">
              <div className="relative mb-8 inline-flex h-20 w-20 items-center justify-center rounded-xl bg-white shadow-md before:absolute before:-top-12 before:-z-10 before:h-52 before:w-52 before:rounded-full before:bg-zinc-900 before:opacity-[.08] before:blur-3xl">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-zinc-100 font-inter-tight text-lg font-semibold">
                  SF
                </div>
              </div>
              <h2 className="font-inter-tight mb-4 text-3xl font-bold text-gray-800 md:text-4xl">
                Start your journey{" "}
                <em className="relative inline-flex items-end justify-center not-italic">
                  today
                  <svg
                    className="absolute -z-10 w-[calc(100%+1rem)] fill-blue-200"
                    xmlns="http://www.w3.org/2000/svg"
                    width="120"
                    height="10"
                    viewBox="0 0 120 10"
                    aria-hidden="true"
                    preserveAspectRatio="none"
                  >
                    <path d="M118.273 6.09C79.243 4.558 40.297 5.459 1.305 9.034c-1.507.13-1.742-1.521-.199-1.81C39.81-.228 79.647-1.568 118.443 4.2c1.63.233 1.377 1.943-.17 1.89Z" />
                  </svg>
                </em>
              </h2>
              <p className="mb-8 text-lg text-gray-500">
                SupportFlow removes support chaos by connecting AI assistance,
                inbox execution, and knowledge operations in one premium
                workspace.
              </p>
              <div className="mx-auto flex max-w-xs flex-col gap-4 sm:max-w-none sm:inline-flex sm:flex-row sm:justify-center sm:space-x-4 sm:space-y-0">
                <Link
                  className="btn w-full bg-linear-to-t from-blue-600 to-blue-500 text-white shadow-sm hover:shadow-md sm:w-auto"
                  href="/signup"
                >
                  Request Demo
                </Link>
                <Link
                  className="btn w-full bg-white text-gray-700 border border-gray-200 shadow-sm hover:bg-gray-50 sm:w-auto"
                  href="/login"
                >
                  Try for Free
                </Link>
              </div>
            </div>

            <div className="text-center">
              <ul className="inline-flex flex-wrap items-center justify-center gap-4">
                {["KB", "AI", "OPS", "TEAM", "MAIL", "DATA"].map((logo) => (
                  <li
                    key={logo}
                    className="rounded-lg border border-transparent p-4 [background:linear-gradient(var(--color-zinc-50),var(--color-zinc-50))_padding-box,linear-gradient(120deg,var(--color-zinc-300),var(--color-zinc-100),var(--color-zinc-300))_border-box]"
                  >
                    <div className="flex h-10 w-10 items-center justify-center text-zinc-400">
                      {logo}
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <footer className="mt-16 border-t border-zinc-200 py-8 md:py-12">
              <div className="grid gap-8 md:grid-cols-12">
                <div className="md:col-span-6 lg:col-span-5">
                  <div className="mb-4 flex h-8 w-8 items-center justify-center rounded-sm bg-white shadow-xs shadow-zinc-950/20">
                    <span className="font-inter-tight text-sm font-semibold">
                      SF
                    </span>
                  </div>
                  <div className="text-sm text-zinc-500">
                    © SupportFlow AI. All rights reserved.
                  </div>
                  <div className="mt-6 flex gap-4 text-zinc-700">
                    <span>X</span>
                    <span>M</span>
                    <span>↗</span>
                  </div>
                </div>
                <div className="md:col-span-2">
                  <h6 className="mb-2 text-sm font-medium text-zinc-800">
                    Company
                  </h6>
                  <ul className="space-y-2 text-sm text-zinc-500">
                    <li>About us</li>
                    <li>Diversity & Inclusion</li>
                    <li>Blog</li>
                    <li>Careers</li>
                    <li>Financial statements</li>
                  </ul>
                </div>
                <div className="md:col-span-2">
                  <h6 className="mb-2 text-sm font-medium text-zinc-800">
                    Resources
                  </h6>
                  <ul className="space-y-2 text-sm text-zinc-500">
                    <li>Community</li>
                    <li>Terms of service</li>
                    <li>Collaboration features</li>
                  </ul>
                </div>
                <div className="md:col-span-2">
                  <h6 className="mb-2 text-sm font-medium text-zinc-800">
                    Legals
                  </h6>
                  <ul className="space-y-2 text-sm text-zinc-500">
                    <li>Refund policy</li>
                    <li>Terms & Conditions</li>
                    <li>Privacy policy</li>
                    <li>Brand Kit</li>
                  </ul>
                </div>
              </div>
            </footer>
          </div>
        </div>
      </section>
    </main>
  );
}
