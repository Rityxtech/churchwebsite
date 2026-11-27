"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  Video,
  Image as ImageIcon,
  Calendar,
  BookOpen,
  Landmark,
  HeartHandshake,
  Users,
  LogOut,
  Trash2,
  Upload,
  ExternalLink,
  Shield,
} from "lucide-react";
import { churchConfig } from "@/config/church.config";

type TabId =
  | "sermons"
  | "media"
  | "services"
  | "messages"
  | "accounts"
  | "donations"
  | "staff";

interface SessionInfo {
  userId: number;
  email: string;
  name: string;
  role: "PASTOR_ADMIN" | "CHURCH_WORKER";
}

interface AdminData {
  configured: boolean;
  session: SessionInfo;
  sermons: any[];
  mediaItems: any[];
  services: any[];
  messages: any[];
  bankAccounts: any[];
  donations: any[];
  contactRequests: any[];
  staff: any[];
  auditLogs: any[];
}

export default function AdminDashboardPage() {
  const router = useRouter();
  const [tab, setTab] = useState<TabId>("sermons");
  const [data, setData] = useState<AdminData | null>(null);
  const [loading, setLoading] = useState(true);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  // Form states
  const [sermonForm, setSermonForm] = useState({
    title: "",
    preacher: "",
    series: "",
    description: "",
    videoUrl: "",
    audioUrl: "",
    thumbnailUrl: "",
  });
  const [mediaForm, setMediaForm] = useState({
    title: "",
    mediaType: "image" as "image" | "video",
    url: "",
    caption: "",
    album: "Worship",
  });
  const [serviceForm, setServiceForm] = useState({
    name: "",
    dayOfWeek: "Sundays",
    timeRange: "",
    location: "Main Sanctuary",
    description: "",
  });
  const [messageForm, setMessageForm] = useState({
    title: "",
    author: "",
    body: "",
    category: "announcement" as "announcement" | "devotional" | "pastoral_letter",
  });
  const [bankForm, setBankForm] = useState({
    bankName: "",
    accountName: "",
    accountNumber: "",
    currency: churchConfig.paystack.currency as string,
    purpose: "Tithes & Offerings",
    sortCodeOrSwift: "",
  });
  const [staffForm, setStaffForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "CHURCH_WORKER" as
      | "PASTOR_ADMIN"
      | "CHURCH_WORKER"
      | "COMMUNITY_ADMIN"
      | "MEMBER",
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    const res = await fetch("/api/admin/content");
    if (res.status === 401) {
      router.push("/admin/login");
      return;
    }
    const json = await res.json();
    setData(json);
    setLoading(false);
  }, [router]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
  };

  const handleFileUpload = async (
    file: File,
    onUrl: (url: string) => void
  ) => {
    setUploading(true);
    setStatusMsg(null);
    const form = new FormData();
    form.append("file", file);
    try {
      const res = await fetch("/api/admin/upload", { method: "POST", body: form });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Upload failed");
      onUrl(json.url);
      setStatusMsg("File uploaded to Vercel Blob.");
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const submitResource = async (e: FormEvent, payload: Record<string, unknown>, onReset: () => void) => {
    e.preventDefault();
    setStatusMsg(null);
    const res = await fetch("/api/admin/content", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const json = await res.json();
    if (!res.ok) {
      setStatusMsg(json.error || "Could not save.");
      return;
    }
    onReset();
    setStatusMsg("Saved successfully.");
    await loadData();
  };

  const deleteResource = async (resource: string, id: number) => {
    setStatusMsg(null);
    const res = await fetch("/api/admin/content", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ resource, id }),
    });
    const json = await res.json();
    if (!res.ok) {
      setStatusMsg(json.error || "Could not delete.");
      return;
    }
    setStatusMsg("Deleted.");
    await loadData();
  };

  if (loading || !data) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-sm text-[var(--church-muted)]">Loading church portal...</p>
      </div>
    );
  }

  const isPastor = data.session.role === "PASTOR_ADMIN";

  const tabs: { id: TabId; label: string; icon: any; pastorOnly?: boolean }[] = [
    { id: "sermons", label: "Sermons & Videos", icon: Video },
    { id: "media", label: "Images & Gallery", icon: ImageIcon },
    { id: "services", label: "Services & Events", icon: Calendar },
    { id: "messages", label: "Messages & Devotionals", icon: BookOpen },
    { id: "accounts", label: "Bank Accounts", icon: Landmark, pastorOnly: true },
    { id: "donations", label: "Offerings & Requests", icon: HeartHandshake },
    { id: "staff", label: "Staff & Audit Log", icon: Users, pastorOnly: true },
  ];

  return (
    <div className="min-h-screen bg-[var(--church-secondary)]/35">
      <header className="bg-[var(--church-primary)] text-[var(--church-primary-fg)] px-4 sm:px-8 py-4">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-heading text-xl font-bold">
              {churchConfig.identity.name} — Staff Portal
            </h1>
            <p className="text-xs opacity-80">
              Signed in as {data.session.name} ({isPastor ? "Senior Pastor" : "Church Worker"})
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="px-3.5 py-2 rounded-[var(--church-radius)] bg-white/15 hover:bg-white/25 text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              View Live Site
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="px-3.5 py-2 rounded-[var(--church-radius)] border border-white/25 text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-white/10"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8 space-y-6">
        {!data.configured && (
          <div className="church-card p-4 border-amber-500/50 bg-amber-50 text-amber-900 text-sm">
            <strong>Database not connected yet:</strong> Set <code>DATABASE_URL</code> and{" "}
            <code>BLOB_READ_WRITE_TOKEN</code> in Vercel / <code>.env.local</code>, then run{" "}
            <code>npm run db:push</code> and <code>npm run db:seed</code>.
          </div>
        )}

        <nav aria-label="Admin sections" className="flex flex-wrap gap-2">
          {tabs
            .filter((t) => !t.pastorOnly || isPastor)
            .map((t) => {
              const Icon = t.icon;
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`px-4 py-2.5 rounded-[var(--church-radius)] text-sm font-semibold inline-flex items-center gap-2 border transition-colors ${
                    active
                      ? "bg-[var(--church-primary)] text-[var(--church-primary-fg)] border-[var(--church-primary)]"
                      : "bg-[var(--church-surface)] border-[var(--church-border)] hover:bg-[var(--church-secondary)]"
                  }`}
                >
                  <Icon className="w-4 h-4" aria-hidden="true" />
                  {t.label}
                </button>
              );
            })}
        </nav>

        {statusMsg && (
          <p role="status" className="church-card px-4 py-3 text-sm font-medium text-[var(--church-primary)]">
            {statusMsg}
          </p>
        )}

        {/* SERMONS TAB */}
        {tab === "sermons" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <form
              onSubmit={(e) =>
                submitResource(
                  e,
                  { resource: "sermon", ...sermonForm },
                  () =>
                    setSermonForm({
                      title: "",
                      preacher: "",
                      series: "",
                      description: "",
                      videoUrl: "",
                      audioUrl: "",
                      thumbnailUrl: "",
                    })
                )
              }
              className="lg:col-span-5 church-card p-6 space-y-4"
            >
              <h2 className="font-heading text-xl font-bold">Post Sermon / Video</h2>
              <div>
                <label className="block text-sm font-medium mb-1">Title *</label>
                <input
                  required
                  value={sermonForm.title}
                  onChange={(e) => setSermonForm({ ...sermonForm, title: e.target.value })}
                  className="church-input"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium mb-1">Preacher *</label>
                  <input
                    required
                    value={sermonForm.preacher}
                    onChange={(e) => setSermonForm({ ...sermonForm, preacher: e.target.value })}
                    className="church-input"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Series</label>
                  <input
                    value={sermonForm.series}
                    onChange={(e) => setSermonForm({ ...sermonForm, series: e.target.value })}
                    className="church-input"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Video URL (YouTube/Vimeo/Blob)</label>
                <input
                  value={sermonForm.videoUrl}
                  onChange={(e) => setSermonForm({ ...sermonForm, videoUrl: e.target.value })}
                  className="church-input"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Upload Thumbnail / Video to Vercel Blob</label>
                <label className="flex items-center gap-2 px-4 py-2.5 rounded-[var(--church-radius)] border border-dashed border-[var(--church-border)] cursor-pointer text-sm hover:bg-[var(--church-secondary)]/50">
                  <Upload className="w-4 h-4" aria-hidden="true" />
                  <span>{uploading ? "Uploading..." : "Choose image or video file"}</span>
                  <input
                    type="file"
                    accept="image/*,video/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      handleFileUpload(f, (url) => {
                        if (f.type.startsWith("video/")) {
                          setSermonForm((s) => ({ ...s, videoUrl: url }));
                        } else {
                          setSermonForm((s) => ({ ...s, thumbnailUrl: url }));
                        }
                      });
                    }}
                  />
                </label>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Description *</label>
                <textarea
                  required
                  rows={3}
                  value={sermonForm.description}
                  onChange={(e) => setSermonForm({ ...sermonForm, description: e.target.value })}
                  className="church-input"
                />
              </div>
              <button type="submit" className="church-btn-primary w-full py-3 font-semibold">
                Publish Sermon
              </button>
            </form>

            <div className="lg:col-span-7 space-y-3">
              <h2 className="font-heading text-xl font-bold">Published Sermons ({data.sermons.length})</h2>
              {data.sermons.map((s) => (
                <div key={s.id} className="church-card p-4 flex items-start justify-between gap-4">
                  <div>
                    <p className="font-heading font-bold">{s.title}</p>
                    <p className="text-xs text-[var(--church-muted)]">{s.preacher} • {s.series || "General"}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteResource("sermon", s.id)}
                    aria-label={`Delete ${s.title}`}
                    className="p-2 text-red-600 hover:bg-red-50 rounded"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* MEDIA TAB */}
        {tab === "media" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <form
              onSubmit={(e) =>
                submitResource(e, { resource: "media", ...mediaForm }, () =>
                  setMediaForm({ title: "", mediaType: "image", url: "", caption: "", album: "Worship" })
                )
              }
              className="lg:col-span-5 church-card p-6 space-y-4"
            >
              <h2 className="font-heading text-xl font-bold">Upload Image / Video</h2>
              <div>
                <label className="block text-sm font-medium mb-1">Title *</label>
                <input
                  required
                  value={mediaForm.title}
                  onChange={(e) => setMediaForm({ ...mediaForm, title: e.target.value })}
                  className="church-input"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Type</label>
                <select
                  value={mediaForm.mediaType}
                  onChange={(e) => setMediaForm({ ...mediaForm, mediaType: e.target.value as "image" | "video" })}
                  className="church-input"
                >
                  <option value="image">Image</option>
                  <option value="video">Video</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Upload File (Vercel Blob)</label>
                <input
                  type="file"
                  accept="image/*,video/*"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleFileUpload(f, (url) => setMediaForm((m) => ({ ...m, url })));
                  }}
                  className="text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Media URL *</label>
                <input
                  required
                  type="url"
                  value={mediaForm.url}
                  onChange={(e) => setMediaForm({ ...mediaForm, url: e.target.value })}
                  className="church-input"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Caption</label>
                <input
                  value={mediaForm.caption}
                  onChange={(e) => setMediaForm({ ...mediaForm, caption: e.target.value })}
                  className="church-input"
                />
              </div>
              <button type="submit" className="church-btn-primary w-full py-3 font-semibold">
                Add to Gallery
              </button>
            </form>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {data.mediaItems.map((m) => (
                <div key={m.id} className="church-card overflow-hidden">
                  <div className="aspect-video bg-black/5">
                    {m.mediaType === "video" ? (
                      <video src={m.url} controls className="w-full h-full object-cover" />
                    ) : (
                      <img src={m.url} alt={m.title} className="w-full h-full object-cover" />
                    )}
                  </div>
                  <div className="p-3 flex items-center justify-between">
                    <span className="text-sm font-semibold truncate">{m.title}</span>
                    <button
                      type="button"
                      onClick={() => deleteResource("media", m.id)}
                      className="p-1.5 text-red-600 hover:bg-red-50 rounded"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SERVICES TAB */}
        {tab === "services" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <form
              onSubmit={(e) =>
                submitResource(e, { resource: "service", ...serviceForm }, () =>
                  setServiceForm({ name: "", dayOfWeek: "Sundays", timeRange: "", location: "Main Sanctuary", description: "" })
                )
              }
              className="lg:col-span-5 church-card p-6 space-y-4"
            >
              <h2 className="font-heading text-xl font-bold">Add Church Service / Event</h2>
              <div>
                <label className="block text-sm font-medium mb-1">Service Name *</label>
                <input
                  required
                  value={serviceForm.name}
                  onChange={(e) => setServiceForm({ ...serviceForm, name: e.target.value })}
                  className="church-input"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium mb-1">Day *</label>
                  <input
                    required
                    value={serviceForm.dayOfWeek}
                    onChange={(e) => setServiceForm({ ...serviceForm, dayOfWeek: e.target.value })}
                    className="church-input"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Time *</label>
                  <input
                    required
                    placeholder="9:00 AM – 11:00 AM"
                    value={serviceForm.timeRange}
                    onChange={(e) => setServiceForm({ ...serviceForm, timeRange: e.target.value })}
                    className="church-input"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Location *</label>
                <input
                  required
                  value={serviceForm.location}
                  onChange={(e) => setServiceForm({ ...serviceForm, location: e.target.value })}
                  className="church-input"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Description *</label>
                <textarea
                  required
                  rows={3}
                  value={serviceForm.description}
                  onChange={(e) => setServiceForm({ ...serviceForm, description: e.target.value })}
                  className="church-input"
                />
              </div>
              <button type="submit" className="church-btn-primary w-full py-3 font-semibold">
                Save Service
              </button>
            </form>

            <div className="lg:col-span-7 space-y-3">
              <h2 className="font-heading text-xl font-bold">Services & Events ({data.services.length})</h2>
              {data.services.map((sv) => (
                <div key={sv.id} className="church-card p-4 flex items-start justify-between gap-4">
                  <div>
                    <p className="font-heading font-bold">{sv.name}</p>
                    <p className="text-xs text-[var(--church-muted)]">{sv.dayOfWeek} • {sv.timeRange} • {sv.location}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteResource("service", sv.id)}
                    className="p-2 text-red-600 hover:bg-red-50 rounded"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* MESSAGES TAB */}
        {tab === "messages" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <form
              onSubmit={(e) =>
                submitResource(e, { resource: "message", ...messageForm }, () =>
                  setMessageForm({ title: "", author: "", body: "", category: "announcement" })
                )
              }
              className="lg:col-span-5 church-card p-6 space-y-4"
            >
              <h2 className="font-heading text-xl font-bold">Post Message / Devotional</h2>
              <div>
                <label className="block text-sm font-medium mb-1">Title *</label>
                <input
                  required
                  value={messageForm.title}
                  onChange={(e) => setMessageForm({ ...messageForm, title: e.target.value })}
                  className="church-input"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium mb-1">Author *</label>
                  <input
                    required
                    value={messageForm.author}
                    onChange={(e) => setMessageForm({ ...messageForm, author: e.target.value })}
                    className="church-input"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Category</label>
                  <select
                    value={messageForm.category}
                    onChange={(e) =>
                      setMessageForm({
                        ...messageForm,
                        category: e.target.value as "announcement" | "devotional" | "pastoral_letter",
                      })
                    }
                    className="church-input"
                  >
                    <option value="announcement">Announcement</option>
                    <option value="devotional">Devotional</option>
                    <option value="pastoral_letter">Pastoral Letter</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Message Body *</label>
                <textarea
                  required
                  rows={4}
                  value={messageForm.body}
                  onChange={(e) => setMessageForm({ ...messageForm, body: e.target.value })}
                  className="church-input"
                />
              </div>
              <button type="submit" className="church-btn-primary w-full py-3 font-semibold">
                Publish Message
              </button>
            </form>

            <div className="lg:col-span-7 space-y-3">
              <h2 className="font-heading text-xl font-bold">Published Messages ({data.messages.length})</h2>
              {data.messages.map((msg) => (
                <div key={msg.id} className="church-card p-4 flex items-start justify-between gap-4">
                  <div>
                    <p className="font-heading font-bold">{msg.title}</p>
                    <p className="text-xs text-[var(--church-muted)]">{msg.category} • {msg.author}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteResource("message", msg.id)}
                    className="p-2 text-red-600 hover:bg-red-50 rounded"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* BANK ACCOUNTS TAB (PASTOR ONLY) */}
        {tab === "accounts" && isPastor && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <form
              onSubmit={(e) =>
                submitResource(e, { resource: "bankAccount", ...bankForm }, () =>
                  setBankForm({
                    bankName: "",
                    accountName: "",
                    accountNumber: "",
                    currency: churchConfig.paystack.currency,
                    purpose: "Tithes & Offerings",
                    sortCodeOrSwift: "",
                  })
                )
              }
              className="lg:col-span-5 church-card p-6 space-y-4"
            >
              <div className="flex items-center gap-2 text-xs font-semibold text-[var(--church-accent)] uppercase">
                <Shield className="w-4 h-4" aria-hidden="true" />
                Senior Pastor Protected (Audit Logged)
              </div>
              <h2 className="font-heading text-xl font-bold">Add Church Bank Account</h2>
              <div>
                <label className="block text-sm font-medium mb-1">Bank Name *</label>
                <input
                  required
                  value={bankForm.bankName}
                  onChange={(e) => setBankForm({ ...bankForm, bankName: e.target.value })}
                  className="church-input"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Account Name *</label>
                <input
                  required
                  value={bankForm.accountName}
                  onChange={(e) => setBankForm({ ...bankForm, accountName: e.target.value })}
                  className="church-input"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium mb-1">Account Number *</label>
                  <input
                    required
                    value={bankForm.accountNumber}
                    onChange={(e) => setBankForm({ ...bankForm, accountNumber: e.target.value })}
                    className="church-input"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Currency *</label>
                  <input
                    required
                    value={bankForm.currency}
                    onChange={(e) => setBankForm({ ...bankForm, currency: e.target.value })}
                    className="church-input"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Purpose *</label>
                <input
                  required
                  value={bankForm.purpose}
                  onChange={(e) => setBankForm({ ...bankForm, purpose: e.target.value })}
                  className="church-input"
                />
              </div>
              <button type="submit" className="church-btn-primary w-full py-3 font-semibold">
                Save Bank Account
              </button>
            </form>

            <div className="lg:col-span-7 space-y-3">
              <h2 className="font-heading text-xl font-bold">Active Church Accounts ({data.bankAccounts.length})</h2>
              {data.bankAccounts.map((b) => (
                <div key={b.id} className="church-card p-4 flex items-center justify-between gap-4">
                  <div>
                    <p className="font-heading font-bold">{b.bankName} — {b.accountNumber}</p>
                    <p className="text-xs text-[var(--church-muted)]">{b.accountName} • {b.purpose} ({b.currency})</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteResource("bankAccount", b.id)}
                    className="p-2 text-red-600 hover:bg-red-50 rounded"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* DONATIONS & REQUESTS TAB */}
        {tab === "donations" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="church-card p-6 space-y-4">
              <h2 className="font-heading text-xl font-bold">Verified Online Offerings</h2>
              <div className="space-y-2.5 max-h-[500px] overflow-y-auto">
                {data.donations.length === 0 ? (
                  <p className="text-sm text-[var(--church-muted)]">No online offerings recorded yet.</p>
                ) : (
                  data.donations.map((d) => (
                    <div key={d.id} className="p-3 rounded border border-[var(--church-border)] flex items-center justify-between text-sm">
                      <div>
                        <p className="font-semibold">{d.donorName} ({d.category})</p>
                        <p className="text-xs text-[var(--church-muted)]">{d.reference} • {d.donorEmail}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold">
                          {d.currency} {(d.amountSubunit / 100).toLocaleString()}
                        </p>
                        <span
                          className={`text-[11px] font-semibold uppercase ${
                            d.status === "success" ? "text-emerald-600" : "text-amber-600"
                          }`}
                        >
                          {d.status}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="church-card p-6 space-y-4">
              <h2 className="font-heading text-xl font-bold">Prayer & Contact Requests</h2>
              <div className="space-y-2.5 max-h-[500px] overflow-y-auto">
                {data.contactRequests.length === 0 ? (
                  <p className="text-sm text-[var(--church-muted)]">No messages received yet.</p>
                ) : (
                  data.contactRequests.map((c) => (
                    <div key={c.id} className="p-3 rounded border border-[var(--church-border)] space-y-1 text-sm">
                      <div className="flex items-center justify-between">
                        <p className="font-semibold">{c.name} — {c.subject}</p>
                        {c.isPrayerRequest && (
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-[var(--church-accent)] text-white font-semibold">
                            Prayer
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[var(--church-muted)]">{c.email} {c.phone ? `• ${c.phone}` : ""}</p>
                      <p className="text-sm">{c.message}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* STAFF & AUDIT TAB (PASTOR ONLY) */}
        {tab === "staff" && isPastor && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <form
              onSubmit={(e) =>
                submitResource(e, { resource: "staff", ...staffForm }, () =>
                  setStaffForm({ name: "", email: "", password: "", role: "CHURCH_WORKER" })
                )
              }
              className="lg:col-span-5 church-card p-6 space-y-4"
            >
              <h2 className="font-heading text-xl font-bold">Add Pastor / Church Worker</h2>
              <div>
                <label className="block text-sm font-medium mb-1">Full Name *</label>
                <input
                  required
                  value={staffForm.name}
                  onChange={(e) => setStaffForm({ ...staffForm, name: e.target.value })}
                  className="church-input"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Email *</label>
                <input
                  required
                  type="email"
                  value={staffForm.email}
                  onChange={(e) => setStaffForm({ ...staffForm, email: e.target.value })}
                  className="church-input"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Password (min 8 chars) *</label>
                <input
                  required
                  type="password"
                  minLength={8}
                  value={staffForm.password}
                  onChange={(e) => setStaffForm({ ...staffForm, password: e.target.value })}
                  className="church-input"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Role</label>
                <select
                  value={staffForm.role}
                  onChange={(e) =>
                    setStaffForm({
                      ...staffForm,
                      role: e.target.value as
                        | "PASTOR_ADMIN"
                        | "CHURCH_WORKER"
                        | "COMMUNITY_ADMIN"
                        | "MEMBER",
                    })
                  }
                  className="church-input"
                >
                  <option value="CHURCH_WORKER">Church Worker (Media, Sermons, Services)</option>
                  <option value="COMMUNITY_ADMIN">Community Admin (Create Groups, Rules & Moderate Forum)</option>
                  <option value="MEMBER">Community Member (Post & Reply in Forum)</option>
                  <option value="PASTOR_ADMIN">Senior Pastor (Full Access + Bank Accounts)</option>
                </select>
              </div>
              <button type="submit" className="church-btn-primary w-full py-3 font-semibold">
                Create Staff Account
              </button>
            </form>

            <div className="lg:col-span-7 space-y-6">
              <div className="church-card p-6 space-y-3">
                <h2 className="font-heading text-xl font-bold">Church Staff & Community Roles ({data.staff.length})</h2>
                {data.staff.map((u) => (
                  <div key={u.id} className="p-3 rounded border border-[var(--church-border)] flex flex-wrap items-center justify-between gap-2 text-sm">
                    <div>
                      <p className="font-semibold">{u.name} ({u.role})</p>
                      <p className="text-xs text-[var(--church-muted)]">{u.email}</p>
                    </div>
                    {u.id !== data.session.userId && (
                      <div className="flex items-center gap-2">
                        <select
                          aria-label={`Change role for ${u.name}`}
                          value={u.role}
                          onChange={async (e) => {
                            const res = await fetch("/api/admin/content", {
                              method: "PATCH",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({ userId: u.id, role: e.target.value }),
                            });
                            if (res.ok) {
                              setStatusMsg(`Updated ${u.name}'s role.`);
                              loadData();
                            }
                          }}
                          className="px-2 py-1 rounded border border-[var(--church-border)] text-xs bg-[var(--church-surface)]"
                        >
                          <option value="MEMBER">MEMBER</option>
                          <option value="COMMUNITY_ADMIN">COMMUNITY_ADMIN</option>
                          <option value="CHURCH_WORKER">CHURCH_WORKER</option>
                          <option value="PASTOR_ADMIN">PASTOR_ADMIN</option>
                        </select>
                        <button
                          type="button"
                          onClick={() => deleteResource("staff", u.id)}
                          className="p-1.5 text-red-600 hover:bg-red-50 rounded"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <div className="church-card p-6 space-y-3">
                <h2 className="font-heading text-xl font-bold">Security Audit Log</h2>
                <div className="space-y-2 max-h-60 overflow-y-auto text-xs">
                  {data.auditLogs.map((log) => (
                    <div key={log.id} className="p-2 rounded bg-[var(--church-secondary)]/50">
                      <span className="font-semibold">{log.action}</span> by {log.userEmail}
                      {log.details ? ` — ${log.details}` : ""}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
