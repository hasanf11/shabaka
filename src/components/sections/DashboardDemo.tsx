"use client";

import { AnimatePresence, motion } from "motion/react";
import {
  ArrowDownRight,
  ArrowUpRight,
  Check,
  ClipboardList,
  Download,
  LayoutDashboard,
  Mail,
  Package,
  Upload,
  Users,
} from "lucide-react";
import { useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import type { DashboardText } from "@/content/types";

type Period = "week" | "month" | "year";
type Tab = "overview" | "products" | "orders" | "customers" | "mailing";
type OrderStatus = keyof DashboardText["orderStatus"];

/* Deterministic pseudo random numbers so server and browser render the same demo data. */
function rng(seed: number) {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

const fmt = new Intl.NumberFormat("en-US");
const money = (value: number, currency: string) => `${currency}${fmt.format(Math.round(value))}`;

const PRICES = [42, 58, 64, 24, 129, 72, 56, 30, 35, 48, 26, 32];
const STOCK = [34, 6, 18, 52, 0, 11, 3, 27, 40, 9, 0, 21];
const STATUSES: OrderStatus[] = ["new", "confirmed", "shipped", "delivered", "delivered", "shipped", "cancelled", "delivered", "new", "confirmed"];

const statusStyle: Record<OrderStatus, string> = {
  new: "bg-brand-400/15 text-brand-200 border-brand-300/25",
  confirmed: "bg-violet-400/10 text-violet-200 border-violet-300/20",
  shipped: "bg-amber-400/10 text-amber-200 border-amber-300/20",
  delivered: "bg-emerald-400/10 text-emerald-200 border-emerald-300/20",
  cancelled: "bg-rose-400/10 text-rose-200 border-rose-300/20",
};

function buildSeries(period: Period, t: DashboardText) {
  const seed = period === "week" ? 7 : period === "month" ? 30 : 365;
  const random = rng(seed * 97);
  const count = period === "week" ? 7 : period === "month" ? 30 : 12;
  const scale = period === "week" ? 420 : period === "month" ? 380 : 9800;
  const values = Array.from({ length: count }, (_, i) => {
    const wave = 0.75 + 0.25 * Math.sin((i / count) * Math.PI * 2 - 1);
    const trend = 0.8 + (i / count) * 0.35;
    return Math.round(scale * wave * trend * (0.75 + random() * 0.5));
  });
  const labels =
    period === "week"
      ? t.weekdays
      : period === "month"
        ? values.map((_, i) => String(i + 1))
        : t.months;
  const revenue = values.reduce((a, b) => a + b, 0);
  const avgOrder = 61;
  const orders = Math.round(revenue / avgOrder);
  const items = Math.round(orders * 1.7);
  const customers = Math.round(orders * (period === "year" ? 0.38 : 0.45));
  const deltas = period === "week" ? [12.4, 8.1, 10.6, 6.3] : period === "month" ? [18.2, 14.7, 16.9, 11.2] : [42.5, 37.8, 40.1, 29.4];
  const best = t.productNames
    .map((name, i) => ({ name, units: Math.round((items / 9) * (1 - i * 0.12) * (0.85 + random() * 0.3)) }))
    .slice(0, 5)
    .sort((a, b) => b.units - a.units);
  return { values, labels, revenue, orders, items, customers, deltas, best };
}

function buildOrders(t: DashboardText) {
  const random = rng(2026);
  return STATUSES.map((status, i) => {
    const day = 27 - i;
    const qty = 1 + Math.floor(random() * 3);
    const productIndex = Math.floor(random() * t.productNames.length);
    return {
      id: `#${1048 - i}`,
      customer: t.customerNames[i % t.customerNames.length],
      date: `${day} ${t.months[10]}`,
      product: t.productNames[productIndex],
      qty,
      total: PRICES[productIndex] * qty + (qty > 1 ? 0 : 4),
      status,
    };
  });
}

function stockState(stock: number, t: DashboardText) {
  if (stock === 0) return { label: t.outOfStock, cls: "bg-rose-400/10 text-rose-200 border-rose-300/20" };
  if (stock < 10) return { label: t.lowStock, cls: "bg-amber-400/10 text-amber-200 border-amber-300/20" };
  return { label: t.inStock, cls: "bg-emerald-400/10 text-emerald-200 border-emerald-300/20" };
}

function Badge({ className, children }: { className: string; children: ReactNode }) {
  return <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium whitespace-nowrap ${className}`}>{children}</span>;
}

function Delta({ value, label }: { value: number; label: string }) {
  const up = value >= 0;
  const Icon = up ? ArrowUpRight : ArrowDownRight;
  return (
    <span className={`inline-flex items-center gap-1 text-xs ${up ? "text-emerald-300" : "text-rose-300"}`} title={label}>
      <Icon className="size-3.5" aria-hidden="true" />
      <span dir="ltr">{value.toFixed(1)}%</span>
      <span className="sr-only">{label}</span>
    </span>
  );
}

export function DashboardDemo({ t }: { t: DashboardText }) {
  const [tab, setTab] = useState<Tab>("overview");
  const [period, setPeriod] = useState<Period>("month");
  const [hovered, setHovered] = useState<number | null>(null);

  const [products, setProducts] = useState(() =>
    t.productNames.slice(0, 8).map((name, i) => ({ name, price: PRICES[i], stock: STOCK[i] })),
  );
  const [importState, setImportState] = useState<{ progress: number; done: number } | null>(null);
  const importedOnce = useRef(false);

  const orders = useMemo(() => buildOrders(t), [t]);
  const [statusFilter, setStatusFilter] = useState<OrderStatus | "all">("all");
  const [toast, setToast] = useState<string | null>(null);

  const [subscribers, setSubscribers] = useState<string[]>([]);
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState<string | null>(null);

  const series = useMemo(() => buildSeries(period, t), [period, t]);
  const max = Math.max(...series.values);

  const showToast = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(null), 2600);
  };

  const runImport = () => {
    if (importState) return;
    setImportState({ progress: 0, done: 0 });
    const start = performance.now();
    const step = (now: number) => {
      const progress = Math.min(1, (now - start) / 1600);
      setImportState({ progress, done: Math.round(progress * 4) });
      if (progress < 1) {
        requestAnimationFrame(step);
        return;
      }
      const fresh = importedOnce.current ? [] : t.productNames.slice(8, 12).map((name, i) => ({ name, price: PRICES[8 + i], stock: STOCK[8 + i] || 15 }));
      importedOnce.current = true;
      setProducts((list) => [...fresh, ...list]);
      window.setTimeout(() => setImportState(null), 400);
      showToast(`${fresh.length || 4} ${t.imported}`);
    };
    requestAnimationFrame(step);
  };

  const filteredOrders = statusFilter === "all" ? orders : orders.filter((o) => o.status === statusFilter);

  const exportOrders = () => {
    const header = [t.order, t.customer, t.date, t.product, "Qty", t.total, t.status];
    const rows = filteredOrders.map((o) => [o.id, o.customer, o.date, o.product, String(o.qty), String(o.total), t.orderStatus[o.status]]);
    const escape = (cell: string) => `"${cell.replace(/"/g, '""')}"`;
    const csv = "﻿" + [header, ...rows].map((r) => r.map(escape).join(",")).join("\r\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "orders-demo.csv";
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast(t.exported);
  };

  const subscribe = (event: FormEvent) => {
    event.preventDefault();
    const value = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value) || value.length > 120) {
      setEmailError(t.invalidEmail);
      return;
    }
    setEmailError(null);
    setSubscribers((list) => [value, ...list.filter((e) => e !== value)].slice(0, 4));
    setEmail("");
    showToast(t.subscribed);
  };

  const tabs: { id: Tab; label: string; icon: typeof Package }[] = [
    { id: "overview", label: t.tabs.overview, icon: LayoutDashboard },
    { id: "products", label: t.tabs.products, icon: Package },
    { id: "orders", label: t.tabs.orders, icon: ClipboardList },
    { id: "customers", label: t.tabs.customers, icon: Users },
    { id: "mailing", label: t.tabs.mailing, icon: Mail },
  ];

  const kpis = [
    { label: t.kpis.revenue, value: money(series.revenue, t.currency), delta: series.deltas[0] },
    { label: t.kpis.orders, value: fmt.format(series.orders), delta: series.deltas[1] },
    { label: t.kpis.items, value: fmt.format(series.items), delta: series.deltas[2] },
    { label: t.kpis.customers, value: fmt.format(series.customers), delta: series.deltas[3] },
  ];

  const customers = t.customerNames.slice(0, 6).map((name, i) => ({
    name,
    orders: 9 - i,
    spent: (9 - i) * 63 + i * 7,
    last: `${26 - i * 2} ${t.months[10]}`,
  }));

  return (
    <div className="relative overflow-hidden rounded-[24px] border border-brand-200/15 bg-ink-900/80 shadow-[0_50px_100px_-40px_rgb(0_0_0/0.8),0_0_0_1px_rgb(150_214_255/0.04)] backdrop-blur-xl">
      <div aria-hidden="true" className="pointer-events-none absolute -top-40 start-1/3 h-72 w-[40rem] max-w-full rounded-full bg-brand-500/15 blur-3xl" />

      {/* Top bar */}
      <div className="relative flex items-center justify-between gap-3 border-b border-brand-200/10 px-4 py-3 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-[linear-gradient(180deg,#2fa9f5,#1270bb)] text-white">
            <LayoutDashboard className="size-4" aria-hidden="true" />
          </span>
          <span className="truncate font-display text-sm font-semibold text-white">{t.storeName}</span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/10 px-2 py-0.5 text-[11px] text-emerald-300">
            <span className="size-1.5 animate-pulse rounded-full bg-emerald-400" aria-hidden="true" />
            {t.liveLabel}
          </span>
        </div>
        <span className="hidden text-xs text-silver-400 sm:block">{t.demoNote}</span>
      </div>

      <div className="relative grid lg:grid-cols-[220px_1fr]">
        {/* Navigation */}
        <div role="tablist" aria-label={t.storeName} className="no-scrollbar flex gap-1 overflow-x-auto border-b border-brand-200/10 p-2 lg:flex-col lg:border-e lg:border-b-0 lg:p-3">
          {tabs.map(({ id, label, icon: TabIcon }) => {
            const active = tab === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                id={`tab-${id}`}
                aria-selected={active}
                aria-controls={`panel-${id}`}
                onClick={() => setTab(id)}
                className={`relative flex shrink-0 items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm whitespace-nowrap transition-colors ${
                  active ? "text-white" : "text-silver-300 hover:bg-ink-800/60 hover:text-white"
                }`}
              >
                {active ? (
                  <motion.span layoutId="dash-tab" className="absolute inset-0 rounded-xl border border-brand-300/25 bg-brand-400/15" transition={{ type: "spring", stiffness: 400, damping: 34 }} />
                ) : null}
                <TabIcon className="relative size-4" aria-hidden="true" />
                <span className="relative">{label}</span>
              </button>
            );
          })}
        </div>

        {/* Panels */}
        <div id={`panel-${tab}`} role="tabpanel" aria-labelledby={`tab-${tab}`} className="min-w-0 p-4 sm:p-6">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={tab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.25 }}>
              {tab === "overview" ? (
                <div className="flex flex-col gap-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h3 className="font-display text-lg font-semibold text-white">{t.chartTitle}</h3>
                    <div role="group" aria-label={t.chartTitle} className="inline-flex rounded-full border border-brand-200/10 bg-ink-950/40 p-1">
                      {(Object.keys(t.periods) as Period[]).map((p) => (
                        <button
                          key={p}
                          type="button"
                          aria-pressed={period === p}
                          onClick={() => setPeriod(p)}
                          className={`relative rounded-full px-3 py-1.5 text-xs font-medium transition-colors sm:px-4 ${period === p ? "text-white" : "text-silver-300 hover:text-white"}`}
                        >
                          {period === p ? <motion.span layoutId="dash-period" className="absolute inset-0 rounded-full bg-brand-500/80" transition={{ type: "spring", stiffness: 420, damping: 34 }} /> : null}
                          <span className="relative">{t.periods[p]}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
                    {kpis.map((kpi) => (
                      <div key={kpi.label} className="rounded-2xl border border-brand-200/10 bg-ink-850/60 p-3.5 sm:p-4">
                        <p className="text-xs text-silver-400">{kpi.label}</p>
                        <p className="mt-1.5 font-display text-xl font-semibold text-white tabular-nums sm:text-2xl" dir="ltr">
                          {kpi.value}
                        </p>
                        <div className="mt-1">
                          <Delta value={kpi.delta} label={t.kpis.vsPrevious} />
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="grid gap-4 xl:grid-cols-[1.6fr_1fr]">
                    <div className="rounded-2xl border border-brand-200/10 bg-ink-850/60 p-4">
                      <div className="flex h-44 items-end gap-[3px] sm:h-52 sm:gap-1.5" dir="ltr">
                        {series.values.map((value, i) => (
                          <div
                            key={`${period}-${i}`}
                            className="group/bar relative flex h-full flex-1 items-end"
                            onPointerEnter={() => setHovered(i)}
                            onPointerLeave={() => setHovered(null)}
                          >
                            <motion.div
                              className={`w-full rounded-t-[4px] ${hovered === i ? "bg-[linear-gradient(180deg,#48e3fa,#1a8fe0)]" : "bg-[linear-gradient(180deg,#5ec0ff,#1270bb_90%)]"}`}
                              initial={{ height: 0 }}
                              animate={{ height: `${(value / max) * 100}%` }}
                              transition={{ duration: 0.6, delay: i * 0.012, ease: [0.16, 1, 0.3, 1] }}
                            />
                            {hovered === i ? (
                              <span className="pointer-events-none absolute -top-8 left-1/2 z-10 -translate-x-1/2 rounded-md bg-white px-2 py-1 text-[11px] font-semibold whitespace-nowrap text-ink-900 shadow-lg">
                                {money(value, t.currency)}
                              </span>
                            ) : null}
                          </div>
                        ))}
                      </div>
                      <div className="mt-2 flex justify-between text-[10px] text-silver-400 sm:text-[11px]" dir="ltr">
                        {series.labels.map((label, i) => {
                          const show = period !== "month" || i % 5 === 0 || i === series.labels.length - 1;
                          const short = period === "year" && label.length > 4 ? label.slice(0, 3) : period === "week" ? label.slice(0, 3) : label;
                          return (
                            <span key={`${label}-${i}`} className={`flex-1 text-center ${show ? "" : "invisible"}`}>
                              {short}
                            </span>
                          );
                        })}
                      </div>
                    </div>

                    <div className="rounded-2xl border border-brand-200/10 bg-ink-850/60 p-4">
                      <p className="text-sm font-medium text-white">{t.bestSellers}</p>
                      <ul className="mt-3 flex flex-col gap-3">
                        {series.best.map((item, i) => (
                          <li key={item.name}>
                            <div className="flex items-center justify-between gap-2 text-sm">
                              <span className="truncate text-silver-200">{item.name}</span>
                              <span className="shrink-0 text-xs text-silver-400 tabular-nums">
                                <span dir="ltr">{fmt.format(item.units)}</span> {t.unitsSold}
                              </span>
                            </div>
                            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-ink-700/60">
                              <motion.div
                                className="h-full rounded-full bg-[linear-gradient(90deg,#1a8fe0,#48e3fa)] rtl:bg-[linear-gradient(270deg,#1a8fe0,#48e3fa)]"
                                initial={{ width: 0 }}
                                animate={{ width: `${(item.units / series.best[0].units) * 100}%` }}
                                transition={{ duration: 0.7, delay: 0.1 + i * 0.05, ease: [0.16, 1, 0.3, 1] }}
                              />
                            </div>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              ) : null}

              {tab === "products" ? (
                <div className="flex flex-col gap-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h3 className="font-display text-lg font-semibold text-white">
                      {t.tabs.products} <span className="text-sm font-normal text-silver-400">({products.length})</span>
                    </h3>
                    <button
                      type="button"
                      onClick={runImport}
                      disabled={Boolean(importState)}
                      className="inline-flex h-9 items-center gap-2 rounded-full bg-emerald-500/90 px-4 text-xs font-medium text-white transition-colors hover:bg-emerald-500 disabled:opacity-70"
                    >
                      <Upload className="size-3.5" aria-hidden="true" />
                      {t.importExcel}
                    </button>
                  </div>
                  {importState ? (
                    <div className="rounded-xl border border-emerald-300/20 bg-emerald-400/5 p-3" role="status">
                      <div className="flex justify-between text-xs text-emerald-200">
                        <span>products.xlsx</span>
                        <span dir="ltr">{Math.round(importState.progress * 100)}%</span>
                      </div>
                      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-ink-700/60">
                        <div className="h-full rounded-full bg-emerald-400" style={{ width: `${importState.progress * 100}%` }} />
                      </div>
                      <p className="mt-2 text-xs text-silver-300">{t.importing}</p>
                    </div>
                  ) : null}
                  <div className="overflow-hidden rounded-2xl border border-brand-200/10">
                    <div className="hidden grid-cols-[1fr_90px_90px_110px] gap-3 bg-ink-850/80 px-4 py-2.5 text-xs text-silver-400 sm:grid">
                      <span>{t.product}</span>
                      <span>{t.price}</span>
                      <span>{t.stock}</span>
                      <span>{t.status}</span>
                    </div>
                    <ul className="divide-y divide-brand-200/10">
                      {products.slice(0, 8).map((p, i) => {
                        const state = stockState(p.stock, t);
                        return (
                          <motion.li
                            key={p.name}
                            layout
                            initial={{ opacity: 0, backgroundColor: "rgba(52,211,153,0.12)" }}
                            animate={{ opacity: 1, backgroundColor: "rgba(52,211,153,0)" }}
                            transition={{ duration: 1.2, delay: i * 0.03 }}
                            className="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1 px-4 py-3 text-sm sm:grid-cols-[1fr_90px_90px_110px]"
                          >
                            <span className="flex min-w-0 items-center gap-3">
                              <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-ink-700/60 text-xs font-semibold text-brand-200">
                                {p.name.charAt(0)}
                              </span>
                              <span className="truncate text-silver-100">{p.name}</span>
                            </span>
                            <span className="text-end text-silver-200 tabular-nums sm:text-start" dir="ltr">
                              {money(p.price, t.currency)}
                            </span>
                            <span className="text-xs text-silver-400 tabular-nums sm:text-sm sm:text-silver-200">
                              <span className="sm:hidden">{t.stock}: </span>
                              <span dir="ltr">{p.stock}</span>
                            </span>
                            <span className="justify-self-end sm:justify-self-start">
                              <Badge className={state.cls}>{state.label}</Badge>
                            </span>
                          </motion.li>
                        );
                      })}
                    </ul>
                  </div>
                </div>
              ) : null}

              {tab === "orders" ? (
                <div className="flex flex-col gap-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="no-scrollbar -mx-1 flex max-w-full gap-1.5 overflow-x-auto px-1">
                      {(["all", "new", "confirmed", "shipped", "delivered", "cancelled"] as const).map((s) => (
                        <button
                          key={s}
                          type="button"
                          aria-pressed={statusFilter === s}
                          onClick={() => setStatusFilter(s)}
                          className={`shrink-0 rounded-full border px-3 py-1.5 text-xs transition-colors ${
                            statusFilter === s ? "border-brand-300/40 bg-brand-400/20 text-white" : "border-brand-200/10 text-silver-300 hover:text-white"
                          }`}
                        >
                          {s === "all" ? t.all : t.orderStatus[s]}
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={exportOrders}
                      className="inline-flex h-9 items-center gap-2 rounded-full bg-emerald-500/90 px-4 text-xs font-medium text-white transition-colors hover:bg-emerald-500"
                    >
                      <Download className="size-3.5" aria-hidden="true" />
                      {t.exportOrders}
                    </button>
                  </div>
                  <div className="overflow-hidden rounded-2xl border border-brand-200/10">
                    <div className="hidden grid-cols-[80px_1fr_90px_90px_110px] gap-3 bg-ink-850/80 px-4 py-2.5 text-xs text-silver-400 md:grid">
                      <span>{t.order}</span>
                      <span>{t.customer}</span>
                      <span>{t.date}</span>
                      <span>{t.total}</span>
                      <span>{t.status}</span>
                    </div>
                    <ul className="divide-y divide-brand-200/10">
                      {filteredOrders.map((o) => (
                        <li key={o.id} className="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1 px-4 py-3 text-sm md:grid-cols-[80px_1fr_90px_90px_110px]">
                          <span className="font-medium text-white tabular-nums" dir="ltr">
                            {o.id}
                          </span>
                          <span className="text-end text-silver-200 tabular-nums md:order-none md:text-start" dir="ltr">
                            <span className="md:hidden">{money(o.total, t.currency)}</span>
                            <span className="hidden md:inline">{o.customer}</span>
                          </span>
                          <span className="truncate text-xs text-silver-400 md:text-sm md:text-silver-300">
                            <span className="md:hidden">
                              {o.customer} · {o.date}
                            </span>
                            <span className="hidden md:inline">{o.date}</span>
                          </span>
                          <span className="hidden text-silver-200 tabular-nums md:inline" dir="ltr">
                            {money(o.total, t.currency)}
                          </span>
                          <span className="justify-self-end md:justify-self-start">
                            <Badge className={statusStyle[o.status]}>{t.orderStatus[o.status]}</Badge>
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ) : null}

              {tab === "customers" ? (
                <div className="flex flex-col gap-4">
                  <h3 className="font-display text-lg font-semibold text-white">{t.tabs.customers}</h3>
                  <ul className="grid gap-3 sm:grid-cols-2">
                    {customers.map((c) => (
                      <li key={c.name} className="flex items-center gap-3 rounded-2xl border border-brand-200/10 bg-ink-850/60 p-3.5">
                        <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-[linear-gradient(135deg,#2fa9f5,#143060)] text-sm font-semibold text-white">
                          {c.name
                            .split(" ")
                            .map((part) => part.charAt(0))
                            .join("")}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium text-white">{c.name}</p>
                          <p className="text-xs text-silver-400">
                            {t.lastOrder}: {c.last}
                          </p>
                        </div>
                        <div className="text-end">
                          <p className="text-sm font-semibold text-white tabular-nums" dir="ltr">
                            {money(c.spent, t.currency)}
                          </p>
                          <p className="text-xs text-silver-400">
                            <span dir="ltr">{c.orders}</span> {t.ordersCount}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {tab === "mailing" ? (
                <div className="flex flex-col gap-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-2xl border border-brand-200/10 bg-ink-850/60 p-4">
                      <p className="text-xs text-silver-400">{t.subscribers}</p>
                      <p className="mt-1.5 font-display text-2xl font-semibold text-white tabular-nums" dir="ltr">
                        {fmt.format(1284 + subscribers.length)}
                      </p>
                    </div>
                    <div className="rounded-2xl border border-brand-200/10 bg-ink-850/60 p-4">
                      <p className="text-xs text-silver-400">{t.openRate}</p>
                      <p className="mt-1.5 font-display text-2xl font-semibold text-white tabular-nums" dir="ltr">
                        46.8%
                      </p>
                    </div>
                  </div>
                  <form onSubmit={subscribe} noValidate className="rounded-2xl border border-brand-200/10 bg-ink-850/60 p-4">
                    <label htmlFor="demo-email" className="text-sm font-medium text-white">
                      {t.subscribeDemo}
                    </label>
                    <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                      <input
                        id="demo-email"
                        type="email"
                        inputMode="email"
                        autoComplete="off"
                        maxLength={120}
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder={t.subscribePlaceholder}
                        aria-invalid={Boolean(emailError)}
                        aria-describedby={emailError ? "demo-email-error" : undefined}
                        className="h-10 min-w-0 flex-1 rounded-full border border-brand-200/15 bg-ink-950/50 px-4 text-sm text-white placeholder:text-silver-500 focus:border-brand-300/50 focus:outline-none"
                      />
                      <button type="submit" className="h-10 rounded-full bg-brand-500 px-5 text-sm font-medium text-white transition-colors hover:bg-brand-400">
                        {t.subscribeButton}
                      </button>
                    </div>
                    {emailError ? (
                      <p id="demo-email-error" className="mt-2 text-xs text-rose-300">
                        {emailError}
                      </p>
                    ) : null}
                    {subscribers.length ? (
                      <ul className="mt-3 flex flex-wrap gap-2">
                        {subscribers.map((s) => (
                          <li key={s} className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/10 px-3 py-1 text-xs text-emerald-200" dir="ltr">
                            <Check className="size-3" aria-hidden="true" />
                            {s}
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </form>
                  <div className="rounded-2xl border border-brand-200/10 bg-ink-850/60 p-4">
                    <p className="text-sm font-medium text-white">{t.campaigns}</p>
                    <ul className="mt-3 divide-y divide-brand-200/10">
                      {t.campaignNames.map((name, i) => (
                        <li key={name} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                          <span className="flex min-w-0 items-center gap-2 text-silver-200">
                            <Mail className="size-4 shrink-0 text-brand-300" aria-hidden="true" />
                            <span className="truncate">{name}</span>
                          </span>
                          <span className="shrink-0 text-xs text-silver-400 tabular-nums" dir="ltr">
                            {[52.1, 47.3, 41.9][i]}%
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ) : null}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      <AnimatePresence>
        {toast ? (
          <motion.div
            role="status"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            className="absolute start-1/2 bottom-4 z-20 inline-flex -translate-x-1/2 items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-medium whitespace-nowrap text-ink-900 shadow-xl rtl:translate-x-1/2"
          >
            <Check className="size-4 text-emerald-600" aria-hidden="true" />
            {toast}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
