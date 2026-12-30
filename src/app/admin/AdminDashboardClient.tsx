"use client";

import { useEffect, useState, useMemo, type FormEvent } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { formatINR } from "@/lib/site";
import {
  validateName,
  validateEmail,
  validatePhone,
  validatePan,
  validateFutureDate,
  validateAmount,
} from "@/lib/validation";
import { ValidationErrorModal } from "@/components/ValidationErrorModal";
import { CURATED_GALLERY } from "@/data/ashrama-curated-gallery";
import type { TodayMealStatusItem } from "@/lib/site-content";
import { compressAndUploadMedia, formatBytes } from "@/lib/media-compress";
import { SmartMediaUploader } from "@/components/admin/SmartMediaUploader";

const AdminTabSkeleton = () => (
  <div className="rounded-3xl bg-white p-8 text-center text-sm font-semibold text-teal-950/60 shadow-xs ring-1 ring-teal-900/10">
    Loading admin workspace module...
  </div>
);

const BusinessPlanModal = dynamic(
  () => import("@/components/BusinessPlanModal").then((m) => m.BusinessPlanModal),
  { ssr: false }
);
const AdminSubscriptionsTab = dynamic(
  () => import("@/components/admin/AdminSubscriptionsTab").then((m) => m.AdminSubscriptionsTab),
  { ssr: false, loading: AdminTabSkeleton }
);
const AdminMarketingHub = dynamic(
  () => import("@/components/admin/AdminMarketingHub").then((m) => m.AdminMarketingHub),
  { ssr: false, loading: AdminTabSkeleton }
);
const AdVisitsFunnelBanner = dynamic(
  () => import("@/components/admin/AdVisitsFunnelBanner").then((m) => m.AdVisitsFunnelBanner),
  { ssr: false, loading: AdminTabSkeleton }
);

type Tab = "analytics" | "crm" | "subscriptions" | "marketing" | "celebrations" | "content" | "media" | "catalogs" | "documents" | "community" | "team";

interface AdminDashboardProps {
  initialSession: {
    user: {
      id?: number;
      displayName: string;
      email: string;
      role: string;
    };
  };
}

const CATEGORIES = [
  "Official Tiers",
  "Annadana",
  "Vidya",
  "Arogya",
  "Ashraya",
  "Celebrations",
  "Annadana (Food)",
  "Vidya (Education)",
  "Arogya (Health)",
  "Essentials & Shelter",
  "Recreation & Sports",
  "Celebrations & Birthday",
  "Infrastructure & Care",
];

const ASHRAMA_PRESET_PHOTOS = [
  { label: "❤️ 25 Brothers Star Hearts (Hero)", url: "/media/hero-star-hearts.jpg" },
  { label: "📚 Evening Study & Teacher Mentorship", url: "/media/real-study-hall-teacher.jpg" },
  { label: "🥛 Warm Milk Mugs & Smiles", url: "/media/real-warm-milk-mugs.jpg" },
  { label: "🎂 Real Birthday Cake Celebration", url: "/media/real-birthday-cake-moment.jpg" },
  { label: "🥳 Birthday Party Hats & Cards", url: "/media/real-birthday-hats-wishes.jpg" },
  { label: "🙏 Morning Prayer Rows", url: "/media/real-prayer-rows-wide.jpg" },
  { label: "🎨 Art & Portraits Showcase", url: "/media/real-art-showcase-1.jpg" },
  { label: "🎒 New School Bags & Kits", url: "/media/real-school-kits-bags.jpg" },
  { label: "🧡 Saffron Uniform Group Thumbs-Up", url: "/media/real-boys-family-saffron.jpg" },
  { label: "🎲 Indoor Ludo & Games", url: "/media/real-ludo-indoor-games.jpg" },
  { label: "🍱 Steel Tiffin & Water Bottles", url: "/media/real-tiffin-bottles-kit.jpg" },
  { label: "🛏️ Warm Winter Blankets", url: "/media/real-warm-blankets-winter.jpg" },
  { label: "🍗 Non-Veg Biryani Feast (₹7,500)", url: "/media/non-veg-biryani-feast.jpg" },
  { label: "🍲 Annadana Hall", url: "/media/real-warm-milk-mugs.jpg" },
  { label: "🎂 Birthday Cake Celebration", url: "/media/real-birthday-cake-moment.jpg" },
  { label: "🙏 Morning Satsang Altar", url: "/media/real-prayer-rows-wide.jpg" },
  { label: "🧘 Yoga & Healthcare", url: "/media/real-prayer-rows-wide.jpg" },
  { label: "🍎 Fresh Fruits & Milk", url: "/media/real-milk-bananas-snack.jpg" },
  { label: "🏡 Ashrama Campus", url: "/media/hero-star-hearts.jpg" },
  { label: "📜 Certificates & Honors", url: "/media/real-notebooks-books-gift.jpg" },
];

const ROLES_INFO: { role: string; label: string; desc: string }[] = [
  { role: "SUPER_ADMIN", label: "Super Admin", desc: "Full root access — manage employee accounts, database, and all settings." },
  { role: "STAFF_ADMIN", label: "Staff Admin", desc: "Operations manager — access CRM, Celebrations, Content, and Volunteers." },
  { role: "FINANCE", label: "Finance Officer", desc: "CRM, donation verification, 80G tax receipts, offline entries & CSV exports." },
  { role: "CONTENT_ADMIN", label: "Content Editor", desc: "Manage website hero text, stories, blog updates, and announcements." },
  { role: "DONATION_ADMIN", label: "Donation Admin", desc: "Monitor donations, manage donor contacts and transaction receipts." },
  { role: "CAMPAIGN_ADMIN", label: "Campaign Admin", desc: "Edit fundraising causes, target amounts, and impact catalog items." },
  { role: "VOLUNTEER_ADMIN", label: "Volunteer Admin", desc: "Review and approve Janaseva Crew applications and community outreach." },
  { role: "MEDIA_REVIEWER", label: "Media Reviewer", desc: "Manage Ashrama gallery photos, video reels, and media showcase." },
  { role: "CSR_ADMIN", label: "CSR Admin", desc: "Manage corporate CSR proposals, grants, and partnership inquiries." },
  { role: "PARTNER_ADMIN", label: "Partner Admin", desc: "Coordinate institutional collaborations and organizational partnerships." },
];

function generateTierOptionId(): string {
  return `opt_${Date.now()}`;
}

export default function AdminDashboardClient({ initialSession }: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<Tab>("analytics");
  const [refreshing, setRefreshing] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [notification, setNotification] = useState("");
  const [valModalOpen, setValModalOpen] = useState(false);
  const [valModalMsg, setValModalMsg] = useState("");

  // Sync tab with URL search parameter on mount & updates
  useEffect(() => {
    if (typeof window === "undefined") return;
    const t = setTimeout(() => {
      const params = new URLSearchParams(window.location.search);
      const tabParam = params.get("tab") as Tab | null;
      const validTabs: Tab[] = [
        "analytics",
        "crm",
        "subscriptions",
        "marketing",
        "celebrations",
        "content",
        "media",
        "catalogs",
        "documents",
        "community",
        "team",
      ];
      if (tabParam && validTabs.includes(tabParam)) {
        setActiveTab(tabParam);
      } else if (params.get("tab") === "whatsapp") {
        setActiveTab("analytics");
      }
    }, 0);
    return () => clearTimeout(t);
  }, []);

  function handleTabChange(tab: Tab) {
    setActiveTab(tab);
    setNotification("");
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.set("tab", tab);
      window.history.replaceState({}, "", url.toString());
    }
  }

  // Unified Workspace Mapping (Customer & Website-First Architecture)
  const primaryModule = useMemo(() => {
    if (activeTab === "crm" || activeTab === "subscriptions" || activeTab === "documents") return "donations";
    if (activeTab === "team") return "team";
    if (
      activeTab === "content" ||
      activeTab === "celebrations" ||
      activeTab === "media" ||
      activeTab === "catalogs" ||
      activeTab === "community" ||
      activeTab === "marketing"
    ) {
      return "ashrama";
    }
    return "overview";
  }, [activeTab]);

  function handleModuleSwitch(module: "overview" | "donations" | "team" | "ashrama") {
    if (module === "overview") handleTabChange("analytics");
    else if (module === "donations") {
      if (activeTab !== "crm" && activeTab !== "subscriptions" && activeTab !== "documents") {
        handleTabChange("crm");
      }
    } else if (module === "team") handleTabChange("team");
    else if (module === "ashrama") {
      if (
        activeTab !== "content" &&
        activeTab !== "celebrations" &&
        activeTab !== "media" &&
        activeTab !== "catalogs" &&
        activeTab !== "community" &&
        activeTab !== "marketing"
      ) {
        handleTabChange("content");
        setContentSubtab("meals");
      }
    }
  }

  function getDonationWhatsAppReceiptUrl(d: any): string | null {
    const cleanPhone = (d.donorPhone || "").replace(/\D/g, "").slice(-10);
    if (!cleanPhone) return null;
    const donorName = d.donorName || "Devotee";
    const formattedAmount = formatINR(d.amount);
    const receiptNo = d.receiptNo || d.publicId || d.id;
    const dateStr = d.createdAt ? new Date(d.createdAt).toLocaleDateString("en-IN") : "Today";
    const modeStr = (d.mode || "Online").toUpperCase();
    const panStr = d.meta?.pan ? `\n• PAN Registered: *${d.meta.pan}*` : "";

    const text = `🙏 *Namaste ${donorName} ji!*

We convey our deepest gratitude from *Janaseva Trust (R.) Ashrama* for your sacred donation of *${formattedAmount}*.

📜 *Official 80G Tax Receipt Details:*
• Receipt No: *${receiptNo}*
• Date: *${dateStr}*
• Payment Mode: *${modeStr}*
• 80G Tax Exemption: *Eligible under Sec 80G of Indian IT Act*${panStr}

Your contribution directly provides nutritious meals, clothing, and schooling for our 25 destitute children and elderly residents.

📥 *Download Official 80G Receipt PDF:*
https://janaseva.org/receipt/${d.publicId || d.id}

May Lord Shiva and the children's prayers bring lasting happiness and peace to you and your family! 🌸🙏`;

    return `https://wa.me/91${cleanPhone}?text=${encodeURIComponent(text)}`;
  }

  function copyToClipboard(key: string, text: string) {
    if (!text || typeof navigator === "undefined" || !navigator.clipboard) return;
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => {
      setCopiedKey((curr) => (curr === key ? null : curr));
    }, 2000);
  }

  // Business Plan & Strategy State
  const [businessPlanOpen, setBusinessPlanOpen] = useState(false);

  // Today Daily Moments & Photo Upload State
  const [dailyPhotoModalOpen, setDailyPhotoModalOpen] = useState(false);
  const [dailyPhotoFile, setDailyPhotoFile] = useState<File | null>(null);
  const [dailyPhotoPreview, setDailyPhotoPreview] = useState("");
  const [dailyPhotoTitle, setDailyPhotoTitle] = useState("");
  const [dailyPhotoBody, setDailyPhotoBody] = useState("");
  const [dailyPhotoCategory, setDailyPhotoCategory] = useState("Kitchen & Annadana");
  const [dailyPhotoUploading, setDailyPhotoUploading] = useState(false);

  // CRM state
  const [donations, setDonations] = useState<any[]>([]);
  const [crmLoading, setCrmLoading] = useState(false);
  const [crmSearch, setCrmSearch] = useState("");
  const [crmStatus, setCrmStatus] = useState("all");
  const [crmPage, setCrmPage] = useState(1);
  const [crmTotalPages, setCrmTotalPages] = useState(1);
  const [crmTotalCount, setCrmTotalCount] = useState(0);
  const [crmTotals, setCrmTotals] = useState({
    totalRaised: 0,
    paidCount: 0,
    totalCount: 0,
    onlineRaised: 0,
    wireRaised: 0,
    offlineRaised: 0,
    panClaimedCount: 0,
  });
  const [selectedDonation, setSelectedDonation] = useState<any | null>(null);
  const [offlineDonationModalOpen, setOfflineDonationModalOpen] = useState(false);
  const [offlineSubmitting, setOfflineSubmitting] = useState(false);

  // Celebrations state
  const [celebrations, setCelebrations] = useState<any[]>([]);
  const [celebLoading, setCelebLoading] = useState(false);
  const [celebSearch, setCelebSearch] = useState("");
  const [celebStatus, setCelebStatus] = useState("all");
  const [celebOccasion, setCelebOccasion] = useState("all");
  const [celebCounts, setCelebCounts] = useState({
    total: 0,
    totalAmount: 0,
    todayCount: 0,
    pendingCount: 0,
    confirmedCount: 0,
    celebratedCount: 0,
  });
  const [newCelebModalOpen, setNewCelebModalOpen] = useState(false);
  const [proofModalCeleb, setProofModalCeleb] = useState<any | null>(null);

  // Analytics state
  const [analyticsData, setAnalyticsData] = useState<any | null>(null);
  const [analyticsLoading, setAnalyticsLoading] = useState(false);
  const [liveTelemetry, setLiveTelemetry] = useState<any | null>(null);
  const [liveAutoRefresh, setLiveAutoRefresh] = useState(false);
  const [lastLivePoll, setLastLivePoll] = useState<Date>(new Date());
  const [liveChannelFilter, setLiveChannelFilter] = useState<string>("all");

  // Site Content CMS state
  const [contentForm, setContentForm] = useState<any | null>(null);
  const [contentLoading, setContentLoading] = useState(false);
  const [contentSaving, setContentSaving] = useState(false);

  // Media Manager state
  const [selectedVideoPreview, setSelectedVideoPreview] = useState<string | null>(null);
  const [selectedImagePreview, setSelectedImagePreview] = useState<{
    url: string;
    title: string;
    kannada?: string;
    desc?: string;
  } | null>(null);
  const [mediaSearchQuery, setMediaSearchQuery] = useState("");
  const [mediaCategoryFilter, setMediaCategoryFilter] = useState("all");
  const [dbMediaList, setDbMediaList] = useState<any[]>([]);
  const [dbMediaLoading, setDbMediaLoading] = useState(false);
  const [publishGalleryModalOpen, setPublishGalleryModalOpen] = useState(false);
  const [galleryTitle, setGalleryTitle] = useState("");
  const [galleryCategory, setGalleryCategory] = useState("Our 25 Boys");

  // Catalogs state
  const [catalogs, setCatalogs] = useState<any[]>([]);
  const [catalogsLoading, setCatalogsLoading] = useState(false);
  const [editingCatalog, setEditingCatalog] = useState<any | null>(null);
  const [newCatalogOpen, setNewCatalogOpen] = useState(false);
  const [newCatalogImageUrl, setNewCatalogImageUrl] = useState("");

  // Documents state
  const [documents, setDocuments] = useState<any[]>([]);
  const [docsLoading, setDocsLoading] = useState(false);
  const [newDocOpen, setNewDocOpen] = useState(false);
  const [editingDocument, setEditingDocument] = useState<any | null>(null);

  // FinTech CRM payment mode filter
  const [crmMode, setCrmMode] = useState("all");

  // Marketing & Campaigns state
  const [campaignsList, setCampaignsList] = useState<any[]>([]);
  const [campaignsLoading, setCampaignsLoading] = useState(false);
  const [newCampaignModalOpen, setNewCampaignModalOpen] = useState(false);
  const [editingCampaign, setEditingCampaign] = useState<any | null>(null);

  // Today Updates list state
  const [todayUpdatesList, setTodayUpdatesList] = useState<any[]>([]);
  const [todayUpdatesLoading, setTodayUpdatesLoading] = useState(false);
  const [editingTodayUpdate, setEditingTodayUpdate] = useState<any | null>(null);

  // Media editing & customization state
  const [editingDbMedia, setEditingDbMedia] = useState<any | null>(null);
  const [customizingCuratedItem, setCustomizingCuratedItem] = useState<any | null>(null);
  const [customizingSaving, setCustomizingSaving] = useState(false);

  // Impact Metrics state
  const [impactMetricsList, setImpactMetricsList] = useState<any[]>([]);
  const [impactMetricsLoading, setImpactMetricsLoading] = useState(false);
  const [editingMetric, setEditingMetric] = useState<any | null>(null);
  const [newMetricModalOpen, setNewMetricModalOpen] = useState(false);

  // Content CMS subtab
  const [contentSubtab, setContentSubtab] = useState<
    | "hero"
    | "shagun"
    | "celebrations"
    | "wishes"
    | "meals"
    | "tiers"
    | "chapters"
    | "community"
    | "trust"
    | "quotes"
    | "faqs"
    | "about_contact"
    | "metrics"
  >("hero");

  // Volunteers state
  const [volunteers, setVolunteers] = useState<any[]>([]);
  const [volunteersLoading, setVolunteersLoading] = useState(false);

  // Team & Employees State
  interface TeamUser {
    id: number;
    email: string;
    displayName: string;
    role: string;
    active: boolean;
    createdAt: string;
  }
  const [teamMembers, setTeamMembers] = useState<TeamUser[]>([]);
  const [teamLoading, setTeamLoading] = useState(false);
  const [currentAdminId, setCurrentAdminId] = useState<number | null>(initialSession.user.id || null);
  const [newMemberModalOpen, setNewMemberModalOpen] = useState(false);
  const [newMemberSubmitting, setNewMemberSubmitting] = useState(false);
  const [newMemberForm, setNewMemberForm] = useState({
    displayName: "",
    email: "",
    password: "",
    role: "STAFF_ADMIN",
  });
  const [resetPassModalUser, setResetPassModalUser] = useState<TeamUser | null>(null);
  const [resetPasswordInput, setResetPasswordInput] = useState("");
  const [resetSubmitting, setResetSubmitting] = useState(false);

  // File Uploader state
  const [uploading, setUploading] = useState(false);
  const [uploadedUrl, setUploadedUrl] = useState<string | null>(null);
  const [uploadCategory, setUploadCategory] = useState("images");

  // Handle direct file upload to /api/admin/upload with automatic photo & video compression
  async function handleFileUpload(file: File, category = "images"): Promise<string | null> {
    setUploading(true);
    try {
      const result = await compressAndUploadMedia(file, category, {
        onStatus: (msg) => setNotification(msg),
      });
      if (result.ok && result.url) {
        const comp = result.compression;
        const savedNote = comp?.wasCompressed
          ? ` (compressed ${formatBytes(comp.originalBytes)} → ${formatBytes(comp.compressedBytes)}, saved ${comp.savedPercent}%)`
          : "";
        setNotification(`Uploaded successfully: ${result.originalName}${savedNote}`);
        setUploadedUrl(result.url);
        return result.url;
      } else {
        setNotification(result.error || "File upload failed.");
        return null;
      }
    } catch {
      setNotification("Network error uploading file.");
      return null;
    } finally {
      setUploading(false);
    }
  }

  // Handle publishing a new daily photo / moment for "Today at Janaseva"
  async function handlePublishDailyPhoto(e: FormEvent) {
    e.preventDefault();
    if (!dailyPhotoTitle.trim()) {
      setNotification("Please enter a title for today's moment.");
      return;
    }
    setDailyPhotoUploading(true);
    try {
      let finalImageUrl = dailyPhotoPreview;

      if (dailyPhotoFile) {
        const uploaded = await handleFileUpload(dailyPhotoFile, "images");
        if (uploaded) {
          finalImageUrl = uploaded;
        }
      }

      const res = await fetch("/api/admin/today-updates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: dailyPhotoTitle.trim(),
          body: dailyPhotoBody.trim() || dailyPhotoTitle.trim(),
          category: dailyPhotoCategory,
          imageUrl: finalImageUrl || null,
          status: "published",
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setNotification("✨ Today's photo published live! It is now the #1 featured moment on the website.");
        setDailyPhotoModalOpen(false);
        setDailyPhotoFile(null);
        setDailyPhotoPreview("");
        setDailyPhotoTitle("");
        setDailyPhotoBody("");
      } else {
        setNotification(data.error || "Failed to publish today update.");
      }
    } catch {
      setNotification("Network error publishing today update.");
    } finally {
      setDailyPhotoUploading(false);
    }
  }

  // Load CRM data with optional override params to eliminate race conditions
  async function loadCrmData(page = crmPage, search = crmSearch, status = crmStatus, mode = crmMode) {
    setCrmLoading(true);
    try {
      const q = encodeURIComponent(search.trim());
      const s = encodeURIComponent(status);
      const m = encodeURIComponent(mode);
      const res = await fetch(`/api/admin/crm/donations?q=${q}&status=${s}&mode=${m}&page=${page}&limit=25`, { cache: "no-store" });
      const data = await res.json();
      if (res.ok) {
        setDonations(data.items || []);
        if (data.pagination) {
          setCrmPage(data.pagination.page);
          setCrmTotalPages(data.pagination.totalPages);
          setCrmTotalCount(data.pagination.totalCount);
        }
        setCrmTotals(
          data.totals || {
            totalRaised: 0,
            paidCount: 0,
            totalCount: 0,
            onlineRaised: 0,
            wireRaised: 0,
            offlineRaised: 0,
            panClaimedCount: 0,
          },
        );
      } else {
        setNotification(data.error || "Failed to load donations.");
      }
    } catch {
      setNotification("Network error loading CRM data.");
    } finally {
      setCrmLoading(false);
    }
  }

  // Delete CRM donation
  async function handleDeleteDonation(id: number) {
    if (!confirm("Are you sure you want to delete this donation transaction? This action cannot be undone.")) return;
    try {
      const res = await fetch(`/api/admin/crm/donations?id=${id}`, { method: "DELETE" });
      const data = await res.json();
      if (res.ok) {
        setNotification("Donation transaction deleted successfully.");
        await loadCrmData();
      } else {
        setNotification(data.error || "Failed to delete donation.");
      }
    } catch {
      setNotification("Network error deleting donation.");
    }
  }

  // Load Marketing Campaigns
  async function loadCampaigns() {
    setCampaignsLoading(true);
    try {
      const res = await fetch("/api/admin/campaigns", { cache: "no-store" });
      const data = await res.json();
      if (res.ok) setCampaignsList(data.campaigns || []);
      else setNotification(data.error || "Failed to load campaigns.");
    } catch {
      setNotification("Network error loading campaigns.");
    } finally {
      setCampaignsLoading(false);
    }
  }

  // Create Campaign
  async function handleCreateCampaign(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const payload = {
      title: fd.get("title"),
      slug: fd.get("slug"),
      occasion: fd.get("occasion"),
      campaignType: fd.get("campaignType"),
      story: fd.get("story"),
      goalAmount: Number(fd.get("goalAmount")),
      coverImage: fd.get("coverImage"),
      endDate: fd.get("endDate"),
      status: "approved",
    };
    try {
      const res = await fetch("/api/admin/campaigns", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.ok) {
        setNotification("✨ Campaign created and approved live!");
        setNewCampaignModalOpen(false);
        await loadCampaigns();
      } else {
        setNotification(data.error || "Failed to create campaign.");
      }
    } catch {
      setNotification("Network error creating campaign.");
    }
  }

  // Patch Campaign
  async function handlePatchCampaign(id: number, patch: any) {
    try {
      const res = await fetch("/api/admin/campaigns", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...patch }),
      });
      const data = await res.json();
      if (res.ok) {
        setNotification("Campaign updated successfully.");
        setEditingCampaign(null);
        await loadCampaigns();
      } else {
        setNotification(data.error || "Failed to update campaign.");
      }
    } catch {
      setNotification("Network error updating campaign.");
    }
  }

  // Delete Campaign
  async function handleDeleteCampaign(id: number) {
    if (!confirm("Are you sure you want to delete this fundraising campaign? This action cannot be undone.")) return;
    try {
      const res = await fetch(`/api/admin/campaigns?id=${id}`, { method: "DELETE" });
      const data = await res.json();
      if (res.ok) {
        setNotification("Campaign deleted successfully.");
        await loadCampaigns();
      } else {
        setNotification(data.error || "Failed to delete campaign.");
      }
    } catch {
      setNotification("Network error deleting campaign.");
    }
  }

  // Load Today Updates List
  async function loadTodayUpdatesList() {
    setTodayUpdatesLoading(true);
    try {
      const res = await fetch("/api/admin/today-updates", { cache: "no-store" });
      const data = await res.json();
      if (res.ok) setTodayUpdatesList(data.updates || []);
    } catch {
      // silent
    } finally {
      setTodayUpdatesLoading(false);
    }
  }

  // Patch Today Update
  async function handlePatchTodayUpdate(id: number, patch: any) {
    try {
      const res = await fetch("/api/admin/today-updates", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...patch }),
      });
      const data = await res.json();
      if (res.ok) {
        setNotification("Today's moment updated successfully.");
        setEditingTodayUpdate(null);
        await loadTodayUpdatesList();
      } else {
        setNotification(data.error || "Failed to update moment.");
      }
    } catch {
      setNotification("Network error updating moment.");
    }
  }

  // Delete Today Update
  async function handleDeleteTodayUpdate(id: number) {
    if (!confirm("Are you sure you want to delete this daily moment from the website?")) return;
    try {
      const res = await fetch(`/api/admin/today-updates?id=${id}`, { method: "DELETE" });
      const data = await res.json();
      if (res.ok) {
        setNotification("Moment deleted from live website.");
        await loadTodayUpdatesList();
      } else {
        setNotification(data.error || "Failed to delete moment.");
      }
    } catch {
      setNotification("Network error deleting moment.");
    }
  }

  // Patch Legal Document
  async function handlePatchDocument(id: number, patch: any) {
    try {
      const res = await fetch("/api/admin/documents", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...patch }),
      });
      const data = await res.json();
      if (res.ok) {
        setNotification("Document updated successfully.");
        setEditingDocument(null);
        await loadDocuments();
      } else {
        setNotification(data.error || "Failed to update document.");
      }
    } catch {
      setNotification("Network error updating document.");
    }
  }

  // Delete Legal Document
  async function handleDeleteDocument(id: number) {
    if (!confirm("Are you sure you want to delete this document from the website?")) return;
    try {
      const res = await fetch(`/api/admin/documents?id=${id}`, { method: "DELETE" });
      const data = await res.json();
      if (res.ok) {
        setNotification("Document deleted successfully.");
        await loadDocuments();
      } else {
        setNotification(data.error || "Failed to delete document.");
      }
    } catch {
      setNotification("Network error deleting document.");
    }
  }

  // Documentary Chapter handlers
  function handleAddChapter() {
    const nextNum = (contentForm?.docChapters?.length || 0) + 1;
    const newChap = {
      id: `chapter_${Date.now()}`,
      number: nextNum < 10 ? `0${nextNum}` : `${nextNum}`,
      title: "New Video Chapter",
      subtitle: "Authentic Life at Janaseva",
      duration: "0:45",
      videoSrc: "/media/ashrama_video.mp4",
      posterSrc: "/media/hero-star-hearts.jpg",
      associatedSlug: "meal",
      associatedItemName: "Child Welfare Support",
      associatedPrice: 100,
      description: "Every boy receives love, care, nutritious food, and dignified opportunity.",
    };
    setContentForm({
      ...contentForm,
      docChapters: [...(contentForm?.docChapters || []), newChap],
    });
  }

  function handleDeleteChapter(index: number) {
    if (!confirm("Are you sure you want to remove this video chapter?")) return;
    const updated = [...(contentForm?.docChapters || [])];
    updated.splice(index, 1);
    setContentForm({ ...contentForm, docChapters: updated });
  }

  // Live Database Media Assets handlers
  async function loadMediaAssets() {
    setDbMediaLoading(true);
    try {
      const res = await fetch("/api/admin/media", { cache: "no-store" });
      const data = await res.json();
      if (res.ok && data.media) {
        setDbMediaList(data.media);
      }
    } catch {
      // silent
    }
    setDbMediaLoading(false);
  }

  async function handlePublishToGallery(e?: FormEvent) {
    if (e) e.preventDefault();
    if (!uploadedUrl || !galleryTitle.trim()) {
      setNotification("Please enter a title or caption for the photo.");
      return;
    }
    try {
      const isVideo = /\.(mp4|webm|mov)$/i.test(uploadedUrl);
      const res = await fetch("/api/admin/media", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: isVideo ? "video" : "image",
          publicUrl: uploadedUrl,
          altText: galleryTitle.trim(),
          caption: galleryTitle.trim(),
          credit: galleryCategory,
          consentStatus: "CONSENTED",
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setNotification("Published directly to live website Ashrama Gallery!");
        setPublishGalleryModalOpen(false);
        setGalleryTitle("");
        await loadMediaAssets();
      } else {
        setNotification(data.error || "Failed to publish media.");
      }
    } catch {
      setNotification("Network error publishing media.");
    }
  }

  async function handleDeleteMediaAsset(id: number) {
    if (!confirm("Are you sure you want to remove this photo/video from the public website gallery?")) return;
    try {
      const res = await fetch(`/api/admin/media?id=${id}`, { method: "DELETE" });
      if (res.ok) {
        setNotification("Removed from website gallery.");
        await loadMediaAssets();
      } else {
        setNotification("Failed to delete media asset.");
      }
    } catch {
      setNotification("Network error deleting media.");
    }
  }

  // Patch / Update existing live DB media asset
  async function handlePatchDbMedia(id: number, patch: Record<string, any>) {
    try {
      const res = await fetch("/api/admin/media", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...patch }),
      });
      const data = await res.json();
      if (res.ok) {
        setNotification("Media text and details updated successfully!");
        setEditingDbMedia(null);
        await loadMediaAssets();
      } else {
        setNotification(data.error || "Failed to update media.");
      }
    } catch {
      setNotification("Network error updating media.");
    }
  }

  // Save customized Curated Gallery item to live DB
  async function handleSaveCustomizedCurated(customized: {
    url: string;
    posterUrl?: string;
    kind: string;
    caption: string;
    altText: string;
    credit: string;
  }) {
    setCustomizingSaving(true);
    try {
      const res = await fetch("/api/admin/media", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: customized.kind || "image",
          publicUrl: customized.url,
          posterUrl: customized.posterUrl || null,
          caption: customized.caption,
          altText: customized.altText,
          credit: customized.credit || "Janaseva Ashrama",
          status: "LIVE",
          consentStatus: "CONSENTED",
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setNotification(`Saved "${customized.caption}" to Live Media Gallery!`);
        setCustomizingCuratedItem(null);
        await loadMediaAssets();
      } else {
        setNotification(data.error || "Failed to customize gallery item.");
      }
    } catch {
      setNotification("Network error saving customized gallery item.");
    } finally {
      setCustomizingSaving(false);
    }
  }

  // Load Impact Metrics
  async function loadImpactMetrics() {
    setImpactMetricsLoading(true);
    try {
      const res = await fetch("/api/admin/metrics", { cache: "no-store" });
      const data = await res.json();
      if (res.ok && data.metrics) {
        setImpactMetricsList(data.metrics);
      }
    } catch {
      // silent
    }
    setImpactMetricsLoading(false);
  }

  // Patch Impact Metric
  async function handlePatchMetric(id: number, patch: Record<string, any>) {
    try {
      const res = await fetch("/api/admin/metrics", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...patch }),
      });
      const data = await res.json();
      if (res.ok) {
        setNotification("Impact metric updated successfully!");
        setEditingMetric(null);
        await loadImpactMetrics();
      } else {
        setNotification(data.error || "Failed to update metric.");
      }
    } catch {
      setNotification("Network error updating metric.");
    }
  }

  // Create Impact Metric
  async function handleCreateMetric(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const key = String(fd.get("key") || "").trim().toLowerCase().replace(/[^a-z0-9_]/g, "_");
    const label = String(fd.get("label") || "").trim();
    const value = Math.floor(Number(fd.get("value")) || 0);
    const unit = String(fd.get("unit") || "").trim() || null;
    const source = String(fd.get("source") || "").trim() || null;
    const periodLabel = String(fd.get("periodLabel") || "").trim() || null;
    const sortOrder = Math.floor(Number(fd.get("sortOrder")) || 0);
    const published = fd.get("published") === "on";

    if (!key || !label) {
      setNotification("Unique key and label are required for impact metrics.");
      return;
    }

    try {
      const res = await fetch("/api/admin/metrics", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          key,
          label,
          value,
          unit,
          source,
          periodLabel,
          sortOrder,
          published,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setNotification("New impact metric created successfully!");
        setNewMetricModalOpen(false);
        await loadImpactMetrics();
      } else {
        setNotification(data.error || "Failed to create metric.");
      }
    } catch {
      setNotification("Network error creating metric.");
    }
  }

  // Delete Impact Metric
  async function handleDeleteMetric(id: number, label: string) {
    if (!confirm(`Are you sure you want to delete impact metric "${label}"?`)) return;
    try {
      const res = await fetch(`/api/admin/metrics?id=${id}`, { method: "DELETE" });
      const data = await res.json();
      if (res.ok) {
        setNotification(`Impact metric "${label}" deleted.`);
        await loadImpactMetrics();
      } else {
        setNotification(data.error || "Failed to delete metric.");
      }
    } catch {
      setNotification("Network error deleting metric.");
    }
  }

  // Seed standard 5 default impact metrics into database
  async function handleSeedDefaultMetrics() {
    const defaults = [
      { key: "resident_boys", label: "Children in Foster Care", value: 25, unit: "Resident Boys", source: "Govt JJ Act KA18CH0242", periodLabel: "Boys Ages 07–18", sortOrder: 1, published: true },
      { key: "meals_served", label: "Annadana Meals Served", value: 27375, unit: "Meals / Year", source: "Ashrama Kitchen Log", periodLabel: "3 Fresh Meals Daily", sortOrder: 2, published: true },
      { key: "school_enrollment", label: "School & Vidya Enrollment", value: 100, unit: "% In School", source: "Bangalore School Records", periodLabel: "100% Attendance", sortOrder: 3, published: true },
      { key: "health_screenings", label: "Pediatric Health Screenings", value: 12, unit: "Doctor Camps", source: "Volunteer Doctor Log", periodLabel: "Continuous Care", sortOrder: 4, published: true },
      { key: "tax_exemption", label: "Section 80G Tax Exemption", value: 50, unit: "% Tax Exemption", source: "IT Dept Form 10AC", periodLabel: "AY 2024-25 to 2026-27", sortOrder: 5, published: true },
    ];
    let createdCount = 0;
    for (const item of defaults) {
      try {
        const res = await fetch("/api/admin/metrics", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(item),
        });
        if (res.ok) createdCount++;
      } catch {}
    }
    setNotification(`Initialized ${createdCount} audited impact metrics in database!`);
    await loadImpactMetrics();
  }

  // Today Live Meals Tracker handlers
  function handleToggleMealStatus(index: number) {
    const updated = [...(contentForm?.todayMealsStatus || [])];
    const current = updated[index];
    const nextStatus = current.status === "served" ? "open" : "served";
    updated[index] = { ...current, status: nextStatus };
    setContentForm({ ...contentForm, todayMealsStatus: updated });
  }

  function handleUpdateMeal(index: number, patch: Partial<TodayMealStatusItem>) {
    const updated = [...(contentForm?.todayMealsStatus || [])];
    updated[index] = { ...updated[index], ...patch };
    setContentForm({ ...contentForm, todayMealsStatus: updated });
  }

  function handleAddMeal() {
    const newMeal: TodayMealStatusItem = {
      id: `meal_${Date.now()}`,
      name: "Evening Milk & Fruit",
      time: "5:30 PM",
      menu: "Fresh Milk & Seasonal Fruits",
      status: "open",
      sponsorName: "",
      amount: 1500,
      ctaText: "Sponsor Seva",
    };
    setContentForm({
      ...contentForm,
      todayMealsStatus: [...(contentForm?.todayMealsStatus || []), newMeal],
    });
  }

  function handleDeleteMeal(index: number) {
    if (!confirm("Are you sure you want to remove this meal slot?")) return;
    const updated = [...(contentForm?.todayMealsStatus || [])];
    updated.splice(index, 1);
    setContentForm({ ...contentForm, todayMealsStatus: updated });
  }

  // Caregiver Voices & Quotes handlers
  function handleAddQuote() {
    const newQuote = {
      quote: "Every child deserves a warm plate and a tomorrow they can believe in.",
      author: "Ashrama Caregiver",
      role: "Staff Elder",
      context: "Daily Seva Reflection",
      tag: "Dignity",
    };
    setContentForm({
      ...contentForm,
      quotes: [...(contentForm?.quotes || []), newQuote],
    });
  }

  function handleUpdateQuote(index: number, patch: any) {
    const updated = [...(contentForm?.quotes || [])];
    updated[index] = { ...updated[index], ...patch };
    setContentForm({ ...contentForm, quotes: updated });
  }

  function handleDeleteQuote(index: number) {
    if (!confirm("Are you sure you want to remove this quote?")) return;
    const updated = [...(contentForm?.quotes || [])];
    updated.splice(index, 1);
    setContentForm({ ...contentForm, quotes: updated });
  }

  // FAQs handlers
  function handleAddFaq() {
    const newFaq = {
      question: "New Frequently Asked Question?",
      answer: "Detailed answer explaining Janaseva Ashrama's operations.",
      category: "general",
    };
    setContentForm({
      ...contentForm,
      faqs: [...(contentForm?.faqs || []), newFaq],
    });
  }

  function handleUpdateFaq(index: number, patch: any) {
    const updated = [...(contentForm?.faqs || [])];
    updated[index] = { ...updated[index], ...patch };
    setContentForm({ ...contentForm, faqs: updated });
  }

  function handleDeleteFaq(index: number) {
    if (!confirm("Are you sure you want to remove this FAQ?")) return;
    const updated = [...(contentForm?.faqs || [])];
    updated.splice(index, 1);
    setContentForm({ ...contentForm, faqs: updated });
  }

  // Official Support Tiers handlers
  function handleUpdateTier(tierIndex: number, patch: any) {
    const updated = [...(contentForm?.supportTiers || [])];
    updated[tierIndex] = { ...updated[tierIndex], ...patch };
    setContentForm({ ...contentForm, supportTiers: updated });
  }

  function handleUpdateTierOption(tierIndex: number, optIndex: number, patch: any) {
    const updated = [...(contentForm?.supportTiers || [])];
    const options = [...(updated[tierIndex]?.options || [])];
    options[optIndex] = { ...options[optIndex], ...patch };
    updated[tierIndex] = { ...updated[tierIndex], options };
    setContentForm({ ...contentForm, supportTiers: updated });
  }

  function handleAddTierOption(tierIndex: number) {
    const updated = [...(contentForm?.supportTiers || [])];
    const options = [...(updated[tierIndex]?.options || [])];
    options.push({
      id: generateTierOptionId(),
      label: "Custom Support Option",
      subLabel: "Direct child care",
      amount: 2500,
      isPopular: false,
    });
    updated[tierIndex] = { ...updated[tierIndex], options };
    setContentForm({ ...contentForm, supportTiers: updated });
  }

  function handleDeleteTierOption(tierIndex: number, optIndex: number) {
    if (!confirm("Are you sure you want to remove this pricing option?")) return;
    const updated = [...(contentForm?.supportTiers || [])];
    const options = [...(updated[tierIndex]?.options || [])];
    options.splice(optIndex, 1);
    updated[tierIndex] = { ...updated[tierIndex], options };
    setContentForm({ ...contentForm, supportTiers: updated });
  }

  // Shagun Tiers handlers
  function handleUpdateShagunTier(index: number, patch: any) {
    const updated = [...(contentForm?.shagunTiers || [])];
    updated[index] = { ...updated[index], ...patch };
    setContentForm({ ...contentForm, shagunTiers: updated });
  }

  function handleAddShagunTier() {
    const newTier = {
      amount: 151,
      name: "Special Punya Seva",
      kannada: "ವಿಶೇಷ ಪುಣ್ಯ ಸೇವೆ",
      meaning: "Special Seva for 1 Resident Child",
      icon: "✨",
      isPopular: false,
    };
    setContentForm({
      ...contentForm,
      shagunTiers: [...(contentForm?.shagunTiers || []), newTier],
    });
  }

  function handleDeleteShagunTier(index: number) {
    if (!confirm("Are you sure you want to remove this Shagun tier?")) return;
    const updated = [...(contentForm?.shagunTiers || [])];
    updated.splice(index, 1);
    setContentForm({ ...contentForm, shagunTiers: updated });
  }

  // Special Celebration Packages handlers
  function handleUpdateCelebrationPackage(index: number, patch: any) {
    const updated = [...(contentForm?.celebrationPackages || [])];
    updated[index] = { ...updated[index], ...patch };
    setContentForm({ ...contentForm, celebrationPackages: updated });
  }

  function handleAddCelebrationPackage() {
    const newPkg = {
      id: `pkg_${Date.now()}`,
      name: "Custom Celebration Feast",
      price: 4500,
      highlight: false,
      menu: ["Steaming Hot Rice", "Special Sambar", "Vegetable Sagu", "Traditional Sweets"],
      servings: "All 25 resident children",
      videoBlessingIncluded: true,
      videoCallOptionEnabled: true,
      videoCost: 0,
    };
    setContentForm({
      ...contentForm,
      celebrationPackages: [...(contentForm?.celebrationPackages || []), newPkg],
    });
  }

  function handleDeleteCelebrationPackage(index: number) {
    if (!confirm("Are you sure you want to remove this Celebration Package?")) return;
    const updated = [...(contentForm?.celebrationPackages || [])];
    updated.splice(index, 1);
    setContentForm({ ...contentForm, celebrationPackages: updated });
  }

  // Delivered WhatsApp Wish Videos handlers
  function handleUpdateWishVideo(index: number, patch: any) {
    const updated = [...(contentForm?.wishVideos || [])];
    updated[index] = { ...updated[index], ...patch };
    setContentForm({ ...contentForm, wishVideos: updated });
  }

  function handleAddWishVideo() {
    const newWish = {
      id: `wish_${Date.now()}`,
      celebrantName: "Celebrant Name",
      occasion: "Birthday Feast",
      donorName: "Kind Well-wisher (Bengaluru)",
      deliveredDate: `Delivered on WhatsApp • ${new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short" })}`,
      packageTitle: "Special Birthday Lunch with Payasam",
      packageCost: 3500,
      videoUrl: "/media/video-chant-prayer.mp4",
      thumbnailUrl: "/media/real-birthday-cake-moment.jpg",
      quote: "Happy Birthday! Thank you for sponsoring our wholesome feast! All 25 of us chanted your name with gratitude!",
    };
    setContentForm({
      ...contentForm,
      wishVideos: [...(contentForm?.wishVideos || []), newWish],
    });
  }

  function handleDeleteWishVideo(index: number) {
    if (!confirm("Are you sure you want to remove this delivered wish video?")) return;
    const updated = [...(contentForm?.wishVideos || [])];
    updated.splice(index, 1);
    setContentForm({ ...contentForm, wishVideos: updated });
  }

  // NGO Field Activities handlers
  function handleUpdateNgoActivity(index: number, patch: any) {
    const updated = [...(contentForm?.ngoActivities || [])];
    updated[index] = { ...updated[index], ...patch };
    setContentForm({ ...contentForm, ngoActivities: updated });
  }

  function handleAddNgoActivity() {
    const newAct = {
      id: `act_${Date.now()}`,
      category: "food" as const,
      categoryLabel: "Annadana & Meals",
      title: "Community Seva Drive",
      subtitle: "Serving with unconditional love",
      cadence: "Weekly Seva Drive",
      image: "/media/real-warm-milk-mugs.jpg",
      metricBadge: "Active Seva",
      emotionalTag: "🍲 Nourishing destitute lives",
      shortDesc: "Caregivers and children serve wholesome food to vulnerable families in Bengaluru.",
      keyPoints: ["Nutritious satvik meals", "Direct ground distribution", "Dignity for all"],
      suggestedAmount: 2500,
      tierName: "Community Sponsorship",
      volunteerRole: "Field Volunteer",
    };
    setContentForm({
      ...contentForm,
      ngoActivities: [...(contentForm?.ngoActivities || []), newAct],
    });
  }

  function handleDeleteNgoActivity(index: number) {
    if (!confirm("Are you sure you want to remove this field activity?")) return;
    const updated = [...(contentForm?.ngoActivities || [])];
    updated.splice(index, 1);
    setContentForm({ ...contentForm, ngoActivities: updated });
  }

  // Bank & Legal Registration handlers
  function handleUpdateBankDetails(patch: any) {
    setContentForm({
      ...contentForm,
      bankDetails: {
        ...(contentForm?.bankDetails || {}),
        ...patch,
      },
    });
  }

  // Load Analytics data
  async function loadAnalytics() {
    setAnalyticsLoading(true);
    try {
      const res = await fetch("/api/admin/analytics", { cache: "no-store" });
      const data = await res.json();
      if (res.ok) {
        setAnalyticsData(data);
        if (data.liveTelemetry) setLiveTelemetry(data.liveTelemetry);
      }
    } catch {
      // silent
    }
    setAnalyticsLoading(false);
  }

  // Fast Real-Time Live Telemetry Poller (4s loop)
  async function fetchLiveTelemetry() {
    try {
      const res = await fetch("/api/admin/analytics/live", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setLiveTelemetry(data);
        setLastLivePoll(new Date());
      }
    } catch {
      // silent
    }
  }

  // Load Site Content CMS data
  async function loadSiteContent() {
    setContentLoading(true);
    try {
      const res = await fetch("/api/admin/site-content", { cache: "no-store" });
      const data = await res.json();
      if (res.ok && data.content) setContentForm(data.content);
    } catch {
      // silent
    }
    setContentLoading(false);
  }

  // Load Catalogs data
  async function loadCatalogs() {
    setCatalogsLoading(true);
    try {
      const res = await fetch("/api/admin/impact-items", { cache: "no-store" });
      const data = await res.json();
      if (res.ok) setCatalogs(data.items || []);
    } catch {
      // silent
    }
    setCatalogsLoading(false);
  }

  // Load Documents data
  async function loadDocuments() {
    setDocsLoading(true);
    try {
      const res = await fetch("/api/admin/documents", { cache: "no-store" });
      const data = await res.json();
      if (res.ok) setDocuments(data.documents || []);
    } catch {
      // silent
    }
    setDocsLoading(false);
  }

  // Load Volunteers data
  async function loadVolunteers() {
    setVolunteersLoading(true);
    try {
      const res = await fetch("/api/admin/volunteers", { cache: "no-store" });
      const data = await res.json();
      if (res.ok) setVolunteers(data.volunteers || []);
    } catch {
      // silent
    }
    setVolunteersLoading(false);
  }

  // Save Site Content CMS data
  async function handleSaveContent(e?: FormEvent, formOverride?: any) {
    if (e) e.preventDefault();
    const payload = formOverride || contentForm;
    if (!payload) return;
    setContentSaving(true);
    setNotification("");
    try {
      const res = await fetch("/api/admin/site-content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.ok) {
        setNotification("Site content and settings saved successfully. Changes are live on the website.");
        if (data.content) setContentForm(data.content);
      } else {
        setNotification(data.error || "Failed to save content.");
      }
    } catch {
      setNotification("Network error saving content.");
    }
    setContentSaving(false);
  }

  // Update Donation status
  async function updateDonationStatus(id: number, nextStatus: string) {
    try {
      const res = await fetch("/api/admin/crm/donations", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status: nextStatus }),
      });
      if (res.ok) {
        setNotification(`Donation #${id} status updated to ${nextStatus}.`);
        if (selectedDonation && selectedDonation.id === id) {
          setSelectedDonation({ ...selectedDonation, status: nextStatus });
        }
        await loadCrmData();
      }
    } catch {
      setNotification("Failed to update donation status.");
    }
  }

  // Patch catalog item
  async function patchCatalogItem(id: number, patch: Record<string, unknown>) {
    try {
      const res = await fetch("/api/admin/impact-items", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...patch }),
      });
      if (res.ok) {
        setNotification("Impact need updated successfully.");
        await loadCatalogs();
        setEditingCatalog(null);
      }
    } catch {
      setNotification("Failed to update item.");
    }
  }

  // Delete catalog item
  async function deleteCatalogItem(id: number, name: string) {
    if (!window.confirm(`Are you sure you want to permanently delete "${name}" from the Impact Needs?`)) return;
    try {
      const res = await fetch(`/api/admin/impact-items?id=${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setNotification(`Impact need "${name}" deleted successfully.`);
        await loadCatalogs();
      } else {
        const data = await res.json();
        setNotification(data.error || "Failed to delete item.");
      }
    } catch {
      setNotification("Failed to delete item.");
    }
  }

  // Create new catalog item
  async function createCatalogItem(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const finalImage = (fd.get("imageUrl") as string) || newCatalogImageUrl || "/media/real-warm-milk-mugs.jpg";
    const payload = {
      name: fd.get("name"),
      description: fd.get("description"),
      category: fd.get("category"),
      unitPrice: Number(fd.get("unitPrice")),
      unitLabel: fd.get("unitLabel"),
      imageUrl: finalImage,
      gallery: fd.get("gallery") || null,
      schemes: fd.get("schemes") || null,
      accountingMeaning: fd.get("accountingMeaning") || null,
      operationalMeaning: fd.get("operationalMeaning") || null,
      todayNeed: fd.get("todayNeed") === "on",
      featured: fd.get("featured") === "on",
      futureFlag: fd.get("futureFlag") === "on",
      sortOrder: Number(fd.get("sortOrder")) || 0,
      financeApproval: "approved",
    };

    try {
      const res = await fetch("/api/admin/impact-items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        setNotification("New impact need created successfully.");
        setNewCatalogOpen(false);
        setNewCatalogImageUrl("");
        await loadCatalogs();
      }
    } catch {
      setNotification("Failed to create impact need.");
    }
  }

  // Create new document
  async function createDocument(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const payload = {
      title: fd.get("title"),
      category: fd.get("category") || "Governance",
      fileUrl: fd.get("fileUrl"),
      version: fd.get("version") || "AY 2024-25",
      status: "published",
    };

    try {
      const res = await fetch("/api/admin/documents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        setNotification("Document published successfully.");
        setNewDocOpen(false);
        await loadDocuments();
      }
    } catch {
      setNotification("Failed to create document.");
    }
  }

  // Update volunteer status
  async function updateVolunteerStatus(id: number, status: string) {
    try {
      const res = await fetch("/api/admin/volunteers", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      if (res.ok) {
        setNotification(`Volunteer #${id} status updated to ${status}.`);
        await loadVolunteers();
      }
    } catch {
      setNotification("Failed to update volunteer.");
    }
  }

  // Load Celebrations data with optional override params to eliminate race conditions
  async function loadCelebrations(search = celebSearch, status = celebStatus, occ = celebOccasion) {
    setCelebLoading(true);
    try {
      const q = encodeURIComponent(search.trim());
      const s = encodeURIComponent(status);
      const occEnc = encodeURIComponent(occ);
      const res = await fetch(`/api/admin/celebrations?q=${q}&status=${s}&occasion=${occEnc}`, { cache: "no-store" });
      const data = await res.json();
      if (res.ok) {
        setCelebrations(data.items || []);
        setCelebCounts(data.counts || {
          total: 0,
          totalAmount: 0,
          todayCount: 0,
          pendingCount: 0,
          confirmedCount: 0,
          celebratedCount: 0,
        });
      } else {
        setNotification(data.error || "Failed to load celebrations.");
      }
    } catch {
      setNotification("Network error loading celebrations.");
    } finally {
      setCelebLoading(false);
    }
  }

  // Update celebration status
  async function updateCelebrationStatus(id: number, status: string) {
    try {
      const res = await fetch("/api/admin/celebrations", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, celebrationStatus: status }),
      });
      if (res.ok) {
        setNotification(`Celebration #${id} status updated to ${status}.`);
        await loadCelebrations();
      }
    } catch {
      setNotification("Failed to update celebration.");
    }
  }

  // Save proof photos / videos for celebration
  async function handleSaveProof(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!proofModalCeleb) return;
    const fd = new FormData(e.currentTarget);
    const photoProofUrl = fd.get("photoProofUrl");
    const videoProofUrl = fd.get("videoProofUrl");
    const wishVideoUrl = fd.get("wishVideoUrl");
    const staffNotes = fd.get("staffNotes");

    try {
      const res = await fetch("/api/admin/celebrations", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: proofModalCeleb.id,
          photoProofUrl,
          videoProofUrl,
          wishVideoUrl,
          staffNotes,
          celebrationStatus: "CELEBRATED",
        }),
      });
      if (res.ok) {
        setNotification("Celebration proof saved successfully!");
        setProofModalCeleb(null);
        await loadCelebrations();
      }
    } catch {
      setNotification("Failed to save proof.");
    }
  }

  // Create walk-in celebration booking
  async function handleCreateWalkInCelebration(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const celebrantName = String(fd.get("celebrantName") || "").trim();
    const celebrationDate = String(fd.get("celebrationDate") || "").trim();
    const donorName = String(fd.get("donorName") || "").trim();
    const donorPhone = String(fd.get("donorPhone") || "").trim();
    const donorEmail = String(fd.get("donorEmail") || "").trim();
    const donorPan = String(fd.get("donorPan") || "").trim().toUpperCase();
    const amount = Number(fd.get("amount")) || 3500;

    const celCheck = validateName(celebrantName, "Celebrant name");
    if (!celCheck.valid) {
      setValModalMsg(celCheck.error!);
      setValModalOpen(true);
      return;
    }
    const dateCheck = validateFutureDate(celebrationDate, "Celebration date");
    if (!dateCheck.valid) {
      setValModalMsg(dateCheck.error!);
      setValModalOpen(true);
      return;
    }
    const donorCheck = validateName(donorName, "Coordinator / Donor name");
    if (!donorCheck.valid) {
      setValModalMsg(donorCheck.error!);
      setValModalOpen(true);
      return;
    }
    const phoneCheck = validatePhone(donorPhone, true, "Mobile number");
    if (!phoneCheck.valid) {
      setValModalMsg(phoneCheck.error!);
      setValModalOpen(true);
      return;
    }
    if (donorEmail) {
      const emailCheck = validateEmail(donorEmail, false);
      if (!emailCheck.valid) {
        setValModalMsg(emailCheck.error!);
        setValModalOpen(true);
        return;
      }
    }
    if (donorPan) {
      const panCheck = validatePan(donorPan, false);
      if (!panCheck.valid) {
        setValModalMsg(panCheck.error!);
        setValModalOpen(true);
        return;
      }
    }
    const amtCheck = validateAmount(amount, 100);
    if (!amtCheck.valid) {
      setValModalMsg(amtCheck.error!);
      setValModalOpen(true);
      return;
    }

    const payload = {
      celebrantName,
      occasion: fd.get("occasion") || "Birthday",
      celebrationDate,
      packageName: fd.get("packageName") || "Special Feast",
      amount,
      visitMode: fd.get("visitMode") || "in_person",
      timeSlot: fd.get("timeSlot") || "morning",
      guestCount: fd.get("guestCount") || "2-4",
      blessingMessage: fd.get("blessingMessage") || "",
      donorName,
      donorPhone,
      donorEmail,
      donorPan,
      paymentStatus: fd.get("paymentStatus") || "paid",
      staffNotes: fd.get("staffNotes") || "Walk-in booking recorded by staff.",
    };

    try {
      const res = await fetch("/api/admin/celebrations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.ok) {
        setNotification(`Celebration booked successfully! Ref: ${data.booking?.reference}`);
        setNewCelebModalOpen(false);
        await loadCelebrations();
      } else {
        setNotification(data.error || "Failed to book celebration.");
        setValModalMsg(data.error || "Failed to book celebration.");
        setValModalOpen(true);
      }
    } catch {
      setNotification("Network error recording celebration.");
    }
  }

  // Record Offline / Gate Donation
  async function handleRecordOfflineDonation(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const donorName = String(fd.get("donorName") || "").trim();
    const donorPhone = String(fd.get("donorPhone") || "").trim();
    const donorEmail = String(fd.get("donorEmail") || "").trim();
    const donorPan = String(fd.get("donorPan") || "").trim().toUpperCase();
    const amount = Number(fd.get("amount")) || 0;

    const nameCheck = validateName(donorName, "Donor name");
    if (!nameCheck.valid) {
      setValModalMsg(nameCheck.error!);
      setValModalOpen(true);
      return;
    }
    const phoneCheck = validatePhone(donorPhone, true, "Mobile number");
    if (!phoneCheck.valid) {
      setValModalMsg(phoneCheck.error!);
      setValModalOpen(true);
      return;
    }
    if (donorEmail) {
      const emailCheck = validateEmail(donorEmail, false);
      if (!emailCheck.valid) {
        setValModalMsg(emailCheck.error!);
        setValModalOpen(true);
        return;
      }
    }
    if (donorPan) {
      const panCheck = validatePan(donorPan, false);
      if (!panCheck.valid) {
        setValModalMsg(panCheck.error!);
        setValModalOpen(true);
        return;
      }
    }
    const amtCheck = validateAmount(amount, 10);
    if (!amtCheck.valid) {
      setValModalMsg(amtCheck.error!);
      setValModalOpen(true);
      return;
    }

    setOfflineSubmitting(true);
    const payload = {
      donorName,
      donorPhone,
      donorEmail,
      donorPan,
      amount,
      paymentMode: fd.get("paymentMode") || "cash",
      purpose: fd.get("purpose") || "General Ashrama Seva",
      notes: fd.get("notes") || "",
    };

    try {
      const res = await fetch("/api/admin/crm/donations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.ok) {
        setNotification(`Offline donation recorded! Receipt No: ${data.donation?.receiptNo}`);
        setOfflineDonationModalOpen(false);
        await loadCrmData();
      } else {
        setNotification(data.error || "Failed to record donation.");
        setValModalMsg(data.error || "Failed to record donation.");
        setValModalOpen(true);
      }
    } catch {
      setNotification("Failed to record offline donation.");
    }
    setOfflineSubmitting(false);
  }

  // Load Team Members
  async function loadTeamMembers() {
    setTeamLoading(true);
    try {
      const res = await fetch("/api/admin/team", { cache: "no-store" });
      const data = await res.json();
      if (res.ok) {
        setTeamMembers(data.users || []);
        if (data.currentUserId) setCurrentAdminId(data.currentUserId);
      } else {
        setNotification(data.error || "Failed to load team members.");
      }
    } catch {
      setNotification("Network error loading team members.");
    } finally {
      setTeamLoading(false);
    }
  }

  // Create Employee Account
  async function handleCreateTeamMember(e: FormEvent) {
    e.preventDefault();
    const nameCheck = validateName(newMemberForm.displayName, "Employee full name");
    if (!nameCheck.valid) {
      setValModalMsg(nameCheck.error!);
      setValModalOpen(true);
      return;
    }
    const emailCheck = validateEmail(newMemberForm.email, true);
    if (!emailCheck.valid) {
      setValModalMsg(emailCheck.error!);
      setValModalOpen(true);
      return;
    }
    if (!newMemberForm.password || newMemberForm.password.length < 8) {
      setValModalMsg("Temporary password must be at least 8 characters long for employee account security.");
      setValModalOpen(true);
      return;
    }

    setNewMemberSubmitting(true);
    try {
      const res = await fetch("/api/admin/team", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newMemberForm),
      });
      const data = await res.json();
      if (res.ok) {
        setNotification(`Team member "${data.user?.displayName}" created successfully!`);
        setNewMemberModalOpen(false);
        setNewMemberForm({ displayName: "", email: "", password: "", role: "STAFF_ADMIN" });
        await loadTeamMembers();
      } else {
        setNotification(data.error || "Failed to create team member.");
        setValModalMsg(data.error || "Failed to create team member.");
        setValModalOpen(true);
      }
    } catch {
      setNotification("Network error creating team member.");
    } finally {
      setNewMemberSubmitting(false);
    }
  }

  // Update Employee Role
  async function handleUpdateRole(id: number, role: string) {
    try {
      const res = await fetch("/api/admin/team", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, role }),
      });
      const data = await res.json();
      if (res.ok) {
        setNotification("Employee role updated successfully.");
        await loadTeamMembers();
      } else {
        setNotification(data.error || "Failed to update role.");
        setValModalMsg(data.error || "Failed to update role.");
        setValModalOpen(true);
      }
    } catch {
      setNotification("Network error updating role.");
    }
  }

  // Toggle Employee Active Status
  async function handleToggleActive(id: number, active: boolean) {
    try {
      const res = await fetch("/api/admin/team", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, active }),
      });
      const data = await res.json();
      if (res.ok) {
        setNotification(active ? "Account activated." : "Account deactivated and sessions revoked.");
        await loadTeamMembers();
      } else {
        setNotification(data.error || "Failed to update account status.");
        setValModalMsg(data.error || "Failed to update account status.");
        setValModalOpen(true);
      }
    } catch {
      setNotification("Network error updating status.");
    }
  }

  // Reset Employee Password
  async function handleResetPassword(e: FormEvent) {
    e.preventDefault();
    if (!resetPassModalUser) return;
    if (!resetPasswordInput || resetPasswordInput.length < 8) {
      setValModalMsg("New password must be at least 8 characters long.");
      setValModalOpen(true);
      return;
    }
    setResetSubmitting(true);
    try {
      const res = await fetch("/api/admin/team", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: resetPassModalUser.id, newPassword: resetPasswordInput }),
      });
      const data = await res.json();
      if (res.ok) {
        setNotification(`Password reset successfully for ${resetPassModalUser.displayName}. Existing sessions revoked.`);
        setResetPassModalUser(null);
        setResetPasswordInput("");
      } else {
        setNotification(data.error || "Failed to reset password.");
        setValModalMsg(data.error || "Failed to reset password.");
        setValModalOpen(true);
      }
    } catch {
      setNotification("Network error resetting password.");
    } finally {
      setResetSubmitting(false);
    }
  }

  // Delete Employee Account
  async function handleDeleteMember(id: number, name: string) {
    if (!window.confirm(`Are you sure you want to permanently delete the employee account for "${name}"?`)) {
      return;
    }
    try {
      const res = await fetch(`/api/admin/team?id=${id}`, { method: "DELETE" });
      const data = await res.json();
      if (res.ok) {
        setNotification(`Employee "${name}" deleted.`);
        await loadTeamMembers();
      } else {
        setNotification(data.error || "Failed to delete employee.");
      }
    } catch {
      setNotification("Network error deleting employee.");
    }
  }

  async function handleRefreshActiveTab() {
    setRefreshing(true);
    try {
      if (activeTab === "analytics") await loadAnalytics();
      else if (activeTab === "crm") await loadCrmData(crmPage);
      else if (activeTab === "celebrations") await loadCelebrations();
      else if (activeTab === "content" || activeTab === "media") {
        await loadSiteContent();
        await loadImpactMetrics();
        if (activeTab === "media") {
          await loadTodayUpdatesList();
          await loadMediaAssets();
        }
      } else if (activeTab === "catalogs") await loadCatalogs();
      else if (activeTab === "documents") await loadDocuments();
      else if (activeTab === "community") {
        await loadVolunteers();
        await loadSiteContent();
      } else if (activeTab === "team") await loadTeamMembers();
      else if (activeTab === "marketing") await loadCampaigns();
      setNotification(`Refreshed ${activeTab.toUpperCase()} data.`);
    } catch {
      setNotification("Failed to refresh data.");
    } finally {
      setRefreshing(false);
    }
  }

  useEffect(() => {
    const t = setTimeout(() => {
      if (activeTab === "crm") void loadCrmData();
      else if (activeTab === "marketing") void loadCampaigns();
      else if (activeTab === "celebrations") void loadCelebrations();
      else if (activeTab === "analytics") void loadAnalytics();
      else if (activeTab === "content" || activeTab === "media") {
        void loadSiteContent();
        void loadImpactMetrics();
        if (activeTab === "media") {
          void loadTodayUpdatesList();
          void loadMediaAssets();
        }
      }
      else if (activeTab === "catalogs") void loadCatalogs();
      else if (activeTab === "documents") void loadDocuments();
      else if (activeTab === "community") {
        void loadVolunteers();
        void loadSiteContent();
      }
      else if (activeTab === "team") void loadTeamMembers();
    }, 0);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab]);

  // Real-time 60-second live visitor polling loop when on analytics tab (paused when tab is hidden)
  useEffect(() => {
    if (activeTab !== "analytics") return;
    const t = setTimeout(() => {
      void fetchLiveTelemetry();
    }, 0);
    if (!liveAutoRefresh) return () => clearTimeout(t);
    const interval = setInterval(() => {
      if (typeof document !== "undefined" && document.visibilityState === "hidden") return;
      void fetchLiveTelemetry();
    }, 60000);
    return () => {
      clearTimeout(t);
      clearInterval(interval);
    };
  }, [activeTab, liveAutoRefresh]);

  return (
    <div className="space-y-6 pb-28 md:pb-12">
      {/* Top Banner Navigation */}
      <div className="rounded-2xl bg-teal-950 p-4 text-white shadow-sm ring-1 ring-white/10">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 shrink-0 rounded-xl bg-saffron flex items-center justify-center font-display font-bold text-teal-950 text-xl shadow-xs">
              JA
            </div>
            <div>
              <h2 className="font-display text-base sm:text-lg font-bold leading-tight">Janaseva Ashrama Management Suite</h2>
              <p className="text-xs text-white/70">
                Logged in: <strong className="text-white">{initialSession.user.displayName}</strong> ({initialSession.user.role})
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            <button
              type="button"
              disabled={refreshing}
              onClick={handleRefreshActiveTab}
              className="rounded-xl bg-white/10 px-3 py-2 text-xs font-bold text-white hover:bg-white/20 transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              title="Refresh data for current tab"
            >
              <span className={refreshing ? "animate-spin" : ""}>🔄</span>
              <span>{refreshing ? "Refreshing..." : "Refresh"}</span>
            </button>
            <button
              type="button"
              onClick={() => setDailyPhotoModalOpen(true)}
              className="rounded-xl bg-saffron text-white px-3.5 py-2 text-xs font-bold hover:bg-saffron-dark transition flex items-center gap-1.5 shadow-2xs cursor-pointer active:scale-95"
            >
              <span>📸</span>
              <span>+ Post Today&apos;s Photo</span>
            </button>
            <Link
              href="/"
              target="_blank"
              className="rounded-xl bg-white/10 px-3 py-2 text-xs font-bold text-white hover:bg-white/20 transition flex items-center gap-1.5"
            >
              <span>Live Site</span>
              <svg className="h-3.5 w-3.5 fill-current" viewBox="0 0 24 24">
                <path d="M14 3v2h3.59l-9.83 9.83 1.41 1.41L19 6.41V10h2V3m-2 16H5V5h7V3H5c-1.11 0-2 .9-2 2v14c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2v-7h-2v7z" />
              </svg>
            </Link>
            <form
              action={async () => {
                await fetch("/api/admin/logout", { method: "POST" });
                window.location.href = "/admin/login";
              }}
              className="ml-auto sm:ml-0"
            >
              <button
                type="submit"
                className="rounded-xl bg-red-600/20 text-red-200 border border-red-500/30 px-3 py-2 text-xs font-bold hover:bg-red-600/30 transition"
              >
                Sign Out
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* ── NEXT-GEN WORKSPACE CONTROLLER (Unified 6-Module Employee Suite) ── */}
      <div className="rounded-2xl bg-white p-2 shadow-xs border border-teal-900/10 space-y-2">
        {/* Primary Workspace Switcher (Thumb-Friendly, High-Contrast) */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar scrollbar-none py-0.5">
          {[
            { id: "overview", label: "📊 Overview" },
            { id: "donations", label: "💳 Donations & 80G" },
            { id: "ashrama", label: "⚙️ Ashrama Ops" },
            ...(initialSession.user.role === "SUPER_ADMIN"
              ? [{ id: "team", label: "👥 Team & Staff" }]
              : []),
          ].map((m) => {
            const isActive = primaryModule === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => handleModuleSwitch(m.id as any)}
                className={`shrink-0 whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-bold transition active:scale-95 cursor-pointer flex items-center gap-1.5 min-h-[38px] ${
                  isActive
                    ? "bg-teal-950 text-white shadow-xs ring-2 ring-saffron"
                    : "bg-cream/40 text-teal-950/80 hover:bg-cream hover:text-teal-950 border border-teal-900/10"
                }`}
              >
                <span>{m.label}</span>
              </button>
            );
          })}
        </div>

        {/* Contextual Sub-Nav Bar: When in Donations Hub */}
        {primaryModule === "donations" && (
          <div className="pt-2 border-t border-teal-900/10 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            <span className="text-[10px] font-black uppercase text-teal-900/60 px-1 hidden sm:inline tracking-wider">
              Donations Hub:
            </span>
            <button
              type="button"
              onClick={() => handleTabChange("crm")}
              className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-bold transition flex items-center gap-1.5 min-h-[34px] cursor-pointer ${
                activeTab === "crm"
                  ? "bg-teal-900 text-white shadow-xs ring-1 ring-saffron"
                  : "bg-teal-50/80 text-teal-900 hover:bg-teal-100 border border-teal-900/10"
              }`}
            >
              <span>💰 All Donations</span>
              <span className="rounded-full bg-teal-950/20 text-[10px] px-1.5 py-0.2 font-mono">{crmTotals.paidCount}</span>
            </button>

            <button
              type="button"
              onClick={() => handleTabChange("subscriptions")}
              className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-bold transition flex items-center gap-1.5 min-h-[34px] cursor-pointer ${
                activeTab === "subscriptions"
                  ? "bg-teal-900 text-white shadow-xs ring-1 ring-saffron"
                  : "bg-teal-50/80 text-teal-900 hover:bg-teal-100 border border-teal-900/10"
              }`}
            >
              <span>🔁 Autopay Donors</span>
              <span className="rounded-full bg-emerald-100 text-emerald-800 text-[10px] px-1.5 py-0.2 font-mono font-bold">Live</span>
            </button>

            <button
              type="button"
              onClick={() => handleTabChange("documents")}
              className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-bold transition flex items-center gap-1.5 min-h-[34px] cursor-pointer ${
                activeTab === "documents"
                  ? "bg-teal-900 text-white shadow-xs ring-1 ring-saffron"
                  : "bg-teal-50/80 text-teal-900 hover:bg-teal-100 border border-teal-900/10"
              }`}
            >
              <span>📜 80G Legal Docs</span>
              <span className="rounded-full bg-amber-100 text-amber-900 text-[10px] px-1.5 py-0.2 font-mono font-bold">Tax</span>
            </button>

            <button
              type="button"
              onClick={() => setOfflineDonationModalOpen(true)}
              className="ml-auto shrink-0 rounded-lg bg-saffron text-white px-3 py-1.5 text-xs font-bold hover:bg-saffron-dark transition shadow-2xs cursor-pointer active:scale-95"
            >
              + Record Cash/UPI
            </button>
          </div>
        )}

        {/* Contextual Sub-Nav Bar: When in Ashrama Ops */}
        {primaryModule === "ashrama" && (
          <div className="pt-2 border-t border-teal-900/10 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            <span className="text-[10px] font-black uppercase text-teal-900/60 px-1 hidden sm:inline tracking-wider">
              Operations:
            </span>
            <button
              type="button"
              onClick={() => {
                handleTabChange("content");
                setContentSubtab("meals");
              }}
              className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-bold transition flex items-center gap-1.5 min-h-[34px] cursor-pointer ${
                activeTab === "content" && contentSubtab === "meals"
                  ? "bg-teal-900 text-white shadow-xs ring-1 ring-saffron"
                  : "bg-teal-50/80 text-teal-900 hover:bg-teal-100 border border-teal-900/10"
              }`}
            >
              <span>🍲 Today Meals</span>
            </button>

            <button
              type="button"
              onClick={() => handleTabChange("celebrations")}
              className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-bold transition flex items-center gap-1.5 min-h-[34px] cursor-pointer ${
                activeTab === "celebrations"
                  ? "bg-teal-900 text-white shadow-xs ring-1 ring-saffron"
                  : "bg-teal-50/80 text-teal-900 hover:bg-teal-100 border border-teal-900/10"
              }`}
            >
              <span>🎂 Birthday Seva</span>
              <span className="rounded-full bg-amber-100 text-amber-900 text-[10px] px-1.5 py-0.2 font-mono font-bold">{celebrations.length}</span>
            </button>

            <button
              type="button"
              onClick={() => handleTabChange("media")}
              className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-bold transition flex items-center gap-1.5 min-h-[34px] cursor-pointer ${
                activeTab === "media"
                  ? "bg-teal-900 text-white shadow-xs ring-1 ring-saffron"
                  : "bg-teal-50/80 text-teal-900 hover:bg-teal-100 border border-teal-900/10"
              }`}
            >
              <span>📸 Photos &amp; Media</span>
            </button>

            <button
              type="button"
              onClick={() => handleTabChange("catalogs")}
              className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-bold transition flex items-center gap-1.5 min-h-[34px] cursor-pointer ${
                activeTab === "catalogs"
                  ? "bg-teal-900 text-white shadow-xs ring-1 ring-saffron"
                  : "bg-teal-50/80 text-teal-900 hover:bg-teal-100 border border-teal-900/10"
              }`}
            >
              <span>🛍️ Seva Basket</span>
            </button>

            <button
              type="button"
              onClick={() => handleTabChange("community")}
              className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-bold transition flex items-center gap-1.5 min-h-[34px] cursor-pointer ${
                activeTab === "community"
                  ? "bg-teal-900 text-white shadow-xs ring-1 ring-saffron"
                  : "bg-teal-50/80 text-teal-900 hover:bg-teal-100 border border-teal-900/10"
              }`}
            >
              <span>🤝 Volunteers</span>
            </button>

            <button
              type="button"
              onClick={() => handleTabChange("marketing")}
              className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-bold transition flex items-center gap-1.5 min-h-[34px] cursor-pointer ${
                activeTab === "marketing"
                  ? "bg-teal-900 text-white shadow-xs ring-1 ring-saffron"
                  : "bg-teal-50/80 text-teal-900 hover:bg-teal-100 border border-teal-900/10"
              }`}
            >
              <span>🤖 Growth &amp; Ads</span>
            </button>

            <button
              type="button"
              onClick={() => {
                handleTabChange("content");
                if (contentSubtab === "meals") setContentSubtab("hero");
              }}
              className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-bold transition flex items-center gap-1.5 min-h-[34px] cursor-pointer ${
                activeTab === "content" && contentSubtab !== "meals"
                  ? "bg-teal-900 text-white shadow-xs ring-1 ring-saffron"
                  : "bg-teal-50/80 text-teal-900 hover:bg-teal-100 border border-teal-900/10"
              }`}
            >
              <span>🎨 Website Customize</span>
            </button>
          </div>
        )}
      </div>

      {/* Notification Banner */}
      {notification && (
        <div className="rounded-xl bg-teal-900/10 border border-teal-900/20 p-3.5 text-xs sm:text-sm font-semibold text-teal-900 flex items-center justify-between">
          <span>{notification}</span>
          <button
            type="button"
            onClick={() => setNotification("")}
            className="text-xs underline font-bold"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* ==================== 1. EXECUTIVE ANALYTICS TAB ==================== */}
      {activeTab === "analytics" && (
        <div className="space-y-6">
          {analyticsLoading ? (
            <p className="text-sm font-semibold text-teal-900/70">Loading executive analytics...</p>
          ) : analyticsData ? (
            <>
              {/* ── EMPLOYEE QUICK ACTIONS DOCK (1-Tap Mobile Actions) ── */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <button
                  type="button"
                  onClick={() => setDailyPhotoModalOpen(true)}
                  className="group flex items-center gap-3 rounded-2xl bg-white p-3 text-left border border-teal-900/10 shadow-xs hover:border-saffron hover:bg-cream/40 transition active:scale-95 cursor-pointer"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-xl text-amber-700">
                    📸
                  </span>
                  <div className="min-w-0">
                    <span className="font-bold text-xs sm:text-sm text-teal-950 block truncate">Post Photo</span>
                    <span className="text-[10px] text-teal-900/60 block truncate">Camera to Website</span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    handleTabChange("content");
                    setContentSubtab("meals");
                  }}
                  className="group flex items-center gap-3 rounded-2xl bg-white p-3 text-left border border-teal-900/10 shadow-xs hover:border-emerald-600 hover:bg-cream/40 transition active:scale-95 cursor-pointer"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-xl text-emerald-700">
                    🍲
                  </span>
                  <div className="min-w-0">
                    <span className="font-bold text-xs sm:text-sm text-teal-950 block truncate">Today Meals</span>
                    <span className="text-[10px] text-teal-900/60 block truncate">Toggle Served / Open</span>
                  </div>
                </button>


                <button
                  type="button"
                  onClick={() => setOfflineDonationModalOpen(true)}
                  className="group flex items-center gap-3 rounded-2xl bg-white p-3 text-left border border-teal-900/10 shadow-xs hover:border-saffron hover:bg-cream/40 transition active:scale-95 cursor-pointer"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-purple-100 text-xl text-purple-700">
                    ➕
                  </span>
                  <div className="min-w-0">
                    <span className="font-bold text-xs sm:text-sm text-teal-950 block truncate">Cash / UPI</span>
                    <span className="text-[10px] text-teal-900/60 block truncate">Record Walk-in</span>
                  </div>
                </button>
              </div>

              {/* ── META PIXEL & PAID AD WEBSITE VISITS FUNNEL ── */}
              <AdVisitsFunnelBanner />

              {/* ── LIVE VISITOR RADAR HEADER & COMMAND BAR ── */}
              <div className="rounded-3xl bg-gradient-to-r from-teal-950 via-teal-900 to-emerald-950 p-6 text-white shadow-lg ring-1 ring-white/15">
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <span className="relative flex h-4 w-4">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-4 w-4 bg-emerald-500"></span>
                    </span>
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-white">
                          Live Website Visitors
                        </h2>
                        <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 font-mono text-xs font-bold text-emerald-300 ring-1 ring-emerald-500/40">
                          LIVE RADAR
                        </span>
                      </div>
                      <p className="text-xs text-white/70 mt-0.5">
                        Real-time visitor telemetry · Syncs every 4s · Last ping: {lastLivePoll.toLocaleTimeString("en-IN")}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setLiveAutoRefresh(!liveAutoRefresh)}
                      className={`rounded-xl px-3 py-1.5 text-xs font-bold transition flex items-center gap-1.5 shadow-xs ${
                        liveAutoRefresh
                          ? "bg-emerald-500 text-teal-950 hover:bg-emerald-400"
                          : "bg-white/10 text-white/80 hover:bg-white/20"
                      }`}
                    >
                      <span className={`inline-block h-2 w-2 rounded-full ${liveAutoRefresh ? "bg-teal-950" : "bg-white/50"}`} />
                      {liveAutoRefresh ? "Auto-Sync ON" : "Auto-Sync Paused"}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        void fetchLiveTelemetry();
                        void loadAnalytics();
                      }}
                      className="rounded-xl bg-white/15 px-3 py-1.5 text-xs font-bold text-white hover:bg-white/25 transition flex items-center gap-1"
                    >
                      <span>🔄</span>
                      <span>Refresh Now</span>
                    </button>

                    <a
                      href="/"
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-xl bg-saffron px-3 py-1.5 text-xs font-bold text-teal-950 hover:bg-amber-400 transition flex items-center gap-1 shadow-xs"
                    >
                      <span>🌐</span>
                      <span>Open Site in New Tab</span>
                    </a>
                  </div>
                </div>

                {/* 5 Real-Time Telemetry KPI Tiles */}
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5 mt-6">
                  <div className="rounded-2xl bg-white/10 p-4 ring-1 ring-white/15 backdrop-blur-xs">
                    <div className="flex items-center justify-between">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-300">Active Right Now</p>
                      <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                    </div>
                    <p className="mt-2 font-display text-3xl font-bold text-white">
                      {liveTelemetry?.activeNow ?? 0}
                    </p>
                    <p className="mt-1 text-[11px] text-white/60">Live in last 2 mins</p>
                  </div>

                  <div className="rounded-2xl bg-white/10 p-4 ring-1 ring-white/15 backdrop-blur-xs">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-white/70">Today&apos;s Visitors</p>
                    <p className="mt-2 font-display text-3xl font-bold text-white">
                      {liveTelemetry?.today?.uniqueVisitors || analyticsData?.funnel?.visits || 0}
                    </p>
                    <p className="mt-1 text-[11px] text-white/60">Unique device sessions</p>
                  </div>

                  <div className="rounded-2xl bg-white/10 p-4 ring-1 ring-white/15 backdrop-blur-xs">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-white/70">Today&apos;s Page Views</p>
                    <p className="mt-2 font-display text-3xl font-bold text-white">
                      {liveTelemetry?.today?.pageViews || 0}
                    </p>
                    <p className="mt-1 text-[11px] text-white/60">Total route hits today</p>
                  </div>

                  <div className="rounded-2xl bg-white/10 p-4 ring-1 ring-white/15 backdrop-blur-xs">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-amber-300">Checkout Starts</p>
                    <p className="mt-2 font-display text-3xl font-bold text-white">
                      {liveTelemetry?.today?.checkouts || analyticsData?.funnel?.checkouts || 0}
                    </p>
                    <p className="mt-1 text-[11px] text-white/60">Donation intents today</p>
                  </div>

                  <div className="rounded-2xl bg-white/10 p-4 ring-1 ring-white/15 backdrop-blur-xs">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-saffron">Verified Raised Today</p>
                    <p className="mt-2 font-display text-2xl sm:text-3xl font-bold text-saffron">
                      {formatINR(analyticsData?.kpis?.todayRaised ?? liveTelemetry?.today?.donationsRaised ?? 0)}
                    </p>
                    <p className="mt-1 text-[11px] text-white/60">
                      {analyticsData?.kpis?.todayDonations ?? liveTelemetry?.today?.donationsCount ?? 0} paid donations
                    </p>
                  </div>
                </div>
              </div>

              {/* ── LIVE VISITOR STREAM TABLE ── */}
              <div className="rounded-3xl bg-white p-5 sm:p-6 shadow-sm ring-1 ring-teal-900/10">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-display text-lg font-bold text-teal-950">Active Visitor Stream</h3>
                      <span className="rounded-full bg-teal-100 px-2 py-0.5 text-[11px] font-mono font-bold text-teal-800">
                        {(liveTelemetry?.liveVisitors || []).length} Recorded Sessions
                      </span>
                    </div>
                    <p className="text-xs text-teal-950/60 mt-0.5">
                      See where users are coming from (WhatsApp, Meta Ads, Google), what page they are on, and their device.
                    </p>
                  </div>

                  {/* Channel Filter Pills */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    {["all", "WhatsApp", "Meta Ads", "Google", "Direct"].map((chan) => (
                      <button
                        key={chan}
                        type="button"
                        onClick={() => setLiveChannelFilter(chan)}
                        className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                          liveChannelFilter === chan
                            ? "bg-teal-900 text-white"
                            : "bg-cream text-teal-950/70 hover:bg-sand/60"
                        }`}
                      >
                        {chan === "all" ? "All Channels" : chan}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Table */}
                {liveTelemetry?.liveVisitors && liveTelemetry.liveVisitors.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-teal-900/10 text-teal-900/70">
                          <th className="py-2.5 font-bold">Status</th>
                          <th className="py-2.5 font-bold">Current Page</th>
                          <th className="py-2.5 font-bold">Channel / Source</th>
                          <th className="py-2.5 font-bold">Device & OS</th>
                          <th className="py-2.5 font-bold">Location</th>
                          <th className="py-2.5 font-bold">Journey Steps</th>
                          <th className="py-2.5 font-bold">Time on Site</th>
                          <th className="py-2.5 font-bold text-right">Last Seen</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-teal-900/5">
                        {liveTelemetry.liveVisitors
                          .filter((v: any) => {
                            if (liveChannelFilter === "all") return true;
                            if (liveChannelFilter === "Google") {
                              return v.trafficSource === "Google Search" || v.trafficSource === "Google Ads";
                            }
                            return v.trafficSource === liveChannelFilter;
                          })
                          .map((v: any) => {
                            const isOnline = v.status === "online";
                            const isIdle = v.status === "idle";

                            return (
                              <tr key={v.sessionId} className="hover:bg-cream/40 transition">
                                <td className="py-3">
                                  <span
                                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                                      isOnline
                                        ? "bg-emerald-100 text-emerald-800 ring-1 ring-emerald-300"
                                        : isIdle
                                        ? "bg-amber-100 text-amber-800 ring-1 ring-amber-300"
                                        : "bg-gray-100 text-gray-700"
                                    }`}
                                  >
                                    <span
                                      className={`h-1.5 w-1.5 rounded-full ${
                                        isOnline ? "bg-emerald-600 animate-pulse" : isIdle ? "bg-amber-600" : "bg-gray-400"
                                      }`}
                                    />
                                    {isOnline ? "Online" : isIdle ? "Idle" : "Left"}
                                  </span>
                                </td>

                                <td className="py-3">
                                  <div className="flex flex-col">
                                    <span className="font-mono font-bold text-teal-900">
                                      {v.currentPath}
                                    </span>
                                    <span className="text-[11px] text-teal-950/60 truncate max-w-[200px]" title={v.pageTitle}>
                                      {v.pageTitle || "Janaseva Ashrama"}
                                    </span>
                                  </div>
                                </td>

                                <td className="py-3">
                                  <div className="flex items-center gap-1.5">
                                    <span className="text-sm">
                                      {v.trafficSource === "WhatsApp" ? "📱" :
                                       v.trafficSource === "Meta Ads" ? "🎯" :
                                       v.trafficSource === "Google Ads" ? "💰" :
                                       v.trafficSource === "Google Search" ? "🔍" :
                                       v.trafficSource === "Instagram" ? "📸" : "🌐"}
                                    </span>
                                    <div className="flex flex-col">
                                      <span className="font-bold text-teal-950">{v.trafficSource}</span>
                                      {v.campaign && (
                                        <span className="text-[10px] text-saffron-dark font-mono truncate max-w-[120px]">
                                          {v.campaign}
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                </td>

                                <td className="py-3 text-teal-950/80">
                                  <div className="flex flex-col">
                                    <span className="font-semibold">
                                      {v.device === "Mobile" ? "📱 Mobile" : v.device === "Tablet" ? "📟 Tablet" : "💻 Desktop"}
                                    </span>
                                    <span className="text-[10px] text-teal-950/50">
                                      {v.os} · {v.browser}
                                    </span>
                                  </div>
                                </td>

                                <td className="py-3 text-teal-950/80">
                                  <div className="flex flex-col">
                                    <span className="font-semibold">{v.city || "Bengaluru"}</span>
                                    <span className="text-[10px] text-teal-950/50">{v.country || "IN"}</span>
                                  </div>
                                </td>

                                <td className="py-3">
                                  <div className="flex flex-wrap items-center gap-1 max-w-[180px]">
                                    {(v.history || []).slice(-3).map((step: any, idx: number) => (
                                      <span
                                        key={idx}
                                        className="rounded bg-sand/40 px-1.5 py-0.5 font-mono text-[9px] text-teal-950"
                                      >
                                        {step.action ? `⚡ ${step.action}` : step.path}
                                      </span>
                                    ))}
                                  </div>
                                </td>

                                <td className="py-3 font-mono text-[11px] text-teal-950/70">
                                  {v.durationSeconds != null
                                    ? v.durationSeconds > 60
                                      ? `${Math.floor(v.durationSeconds / 60)}m ${v.durationSeconds % 60}s`
                                      : `${v.durationSeconds}s`
                                    : "—"}
                                </td>

                                <td className="py-3 text-right">
                                  <span className="font-mono text-[11px] font-semibold text-teal-900">
                                    {v.secondsAgo != null
                                      ? v.secondsAgo < 10
                                        ? "Just now"
                                        : `${v.secondsAgo}s ago`
                                      : "Recently"}
                                  </span>
                                </td>
                              </tr>
                            );
                          })}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="rounded-2xl border-2 border-dashed border-teal-900/15 p-8 text-center bg-cream/30">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-900/10 text-2xl">
                      📡
                    </div>
                    <h4 className="mt-3 font-display text-base font-bold text-teal-950">
                      Ready & Listening for Live Visitors
                    </h4>
                    <p className="mt-1 text-xs text-teal-950/60 max-w-md mx-auto">
                      The live telemetry engine is active. As soon as anyone opens <strong>https://janasevaorphanage.org</strong> or clicks a WhatsApp or Meta ad link, their session will appear here in real-time.
                    </p>
                    <div className="mt-4 flex justify-center gap-3">
                      <a
                        href="/"
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-xl bg-teal-900 px-4 py-2 text-xs font-bold text-white hover:bg-teal-800 transition shadow-xs"
                      >
                        Open Website in New Tab to Test
                      </a>
                      <button
                        type="button"
                        onClick={() => fetchLiveTelemetry()}
                        className="rounded-xl bg-white px-4 py-2 text-xs font-bold text-teal-950 ring-1 ring-teal-900/15 hover:bg-cream transition"
                      >
                        Check for New Pings
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* ── TWO TELEMETRY PANELS: TRAFFIC SOURCES & TOP PAGES ── */}
              <div className="grid gap-6 lg:grid-cols-2">
                {/* Traffic Sources Acquisition */}
                <div className="rounded-3xl bg-white p-5 sm:p-6 shadow-sm ring-1 ring-teal-900/10">
                  <h3 className="font-display text-base font-bold text-teal-900 mb-3 flex items-center justify-between">
                    <span>Traffic Acquisition Channels</span>
                    <span className="text-xs font-normal text-teal-950/50">Active sessions</span>
                  </h3>
                  <div className="space-y-3">
                    {liveTelemetry?.sources && Object.keys(liveTelemetry.sources).length > 0 ? (
                      Object.entries(liveTelemetry.sources).map(([source, count]: [string, any]) => {
                        const total = Object.values(liveTelemetry.sources).reduce((a: any, b: any) => a + b, 0) as number;
                        const pct = total > 0 ? Math.round((count / total) * 100) : 0;
                        return (
                          <div key={source} className="space-y-1">
                            <div className="flex justify-between text-xs">
                              <span className="font-semibold text-teal-950 flex items-center gap-1.5">
                                <span>
                                  {source === "WhatsApp" ? "📱" :
                                   source === "Meta Ads" ? "🎯" :
                                   source === "Google Ads" || source === "Google Search" ? "🔍" :
                                   source === "Instagram" ? "📸" : "🌐"}
                                </span>
                                {source}
                              </span>
                              <span className="font-bold text-teal-900">{count} visitors ({pct}%)</span>
                            </div>
                            <div className="h-2 rounded-full bg-sand/40 overflow-hidden">
                              <div
                                className={`h-full rounded-full transition-all duration-500 ${
                                  source === "WhatsApp" ? "bg-emerald-500" :
                                  source === "Meta Ads" ? "bg-blue-600" :
                                  source.includes("Google") ? "bg-amber-500" : "bg-teal-900"
                                }`}
                                style={{ width: `${Math.max(5, pct)}%` }}
                              />
                            </div>
                          </div>
                        );
                      })
                    ) : (
                      <p className="text-xs text-teal-950/60 py-4 text-center">No traffic recorded yet today.</p>
                    )}
                  </div>
                </div>

                {/* Top Active Pages */}
                <div className="rounded-3xl bg-white p-5 sm:p-6 shadow-sm ring-1 ring-teal-900/10">
                  <h3 className="font-display text-base font-bold text-teal-900 mb-3 flex items-center justify-between">
                    <span>Top Active Pages Visited</span>
                    <span className="text-xs font-normal text-teal-950/50">Page hits</span>
                  </h3>
                  <div className="space-y-2.5">
                    {liveTelemetry?.topPages && liveTelemetry.topPages.length > 0 ? (
                      liveTelemetry.topPages.map((p: any, i: number) => (
                        <div key={i} className="flex items-center justify-between rounded-xl bg-cream p-2.5 text-xs">
                          <div className="flex items-center gap-2">
                            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-teal-900/10 text-[10px] font-bold text-teal-900">
                              {i + 1}
                            </span>
                            <span className="font-mono font-bold text-teal-950">{p.path}</span>
                          </div>
                          <span className="font-bold text-teal-900 rounded-md bg-white px-2 py-0.5 shadow-2xs">
                            {p.count} views
                          </span>
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-teal-950/60 py-4 text-center">No page views recorded yet.</p>
                    )}
                  </div>
                </div>
              </div>

              {/* ── REAL-TIME RECENT EVENT TICKER ── */}
              {liveTelemetry?.recentEvents && liveTelemetry.recentEvents.length > 0 && (
                <div className="rounded-3xl bg-white p-5 sm:p-6 shadow-sm ring-1 ring-teal-900/10">
                  <h3 className="font-display text-base font-bold text-teal-950 mb-3 flex items-center justify-between">
                    <span className="flex items-center gap-2">
                      <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                      Live Activity Ticker
                    </span>
                    <span className="text-xs text-teal-950/50">Chronological feed</span>
                  </h3>
                  <div className="space-y-2 max-h-60 overflow-y-auto pr-1 text-xs">
                    {liveTelemetry.recentEvents.map((evt: any) => (
                      <div
                        key={evt.id}
                        className="flex items-center justify-between rounded-xl bg-cream/60 p-2.5 hover:bg-cream transition"
                      >
                        <div className="flex items-center gap-2.5">
                          <span className="rounded-md bg-teal-900 px-1.5 py-0.5 font-mono text-[10px] font-bold text-white">
                            {evt.event.toUpperCase()}
                          </span>
                          <span className="font-mono text-teal-900 font-bold">{evt.path}</span>
                          <span className="text-[11px] text-teal-950/60 hidden sm:inline">
                            via {evt.source} ({evt.device})
                          </span>
                        </div>
                        <span className="font-mono text-[10px] text-teal-950/50">
                          {new Date(evt.timestamp).toLocaleTimeString("en-IN")}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* ── FINANCIAL & DONOR AUDIT RECONCILIATION ── */}
              <div className="pt-2">
                <h3 className="font-display text-base font-bold text-teal-950 mb-3">
                  Verified Financial & Campaign Metrics
                </h3>
              </div>

              {/* Financial KPI Cards */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-2xl bg-white p-4 ring-1 ring-teal-900/10">
                  <p className="text-xs font-bold uppercase tracking-wider text-teal-900/60">Total Verified Raised</p>
                  <p className="mt-2 font-display text-2xl sm:text-3xl font-bold text-teal-950">
                    {formatINR(analyticsData?.kpis?.totalRaised ?? 0)}
                  </p>
                  <p className="mt-1 text-[11px] text-teal-900/70">100% audited child welfare funds</p>
                </div>

                <div className="rounded-2xl bg-white p-4 ring-1 ring-teal-900/10">
                  <p className="text-xs font-bold uppercase tracking-wider text-teal-900/60">Verified Donors</p>
                  <p className="mt-2 font-display text-2xl sm:text-3xl font-bold text-teal-950">
                    {analyticsData?.kpis?.paidDonors ?? 0}
                  </p>
                  <p className="mt-1 text-[11px] text-teal-900/70">Completed contributions</p>
                </div>

                <div className="rounded-2xl bg-white p-4 ring-1 ring-teal-900/10">
                  <p className="text-xs font-bold uppercase tracking-wider text-teal-900/60">Average Ticket Size</p>
                  <p className="mt-2 font-display text-2xl sm:text-3xl font-bold text-teal-950">
                    {formatINR(analyticsData?.kpis?.averageDonation ?? 0)}
                  </p>
                  <p className="mt-1 text-[11px] text-teal-900/70">Per donor transaction</p>
                </div>

                <div className="rounded-2xl bg-white p-4 ring-1 ring-teal-900/10">
                  <p className="text-xs font-bold uppercase tracking-wider text-teal-900/60">Today Collections</p>
                  <p className="mt-2 font-display text-2xl sm:text-3xl font-bold text-teal-950">
                    {formatINR(analyticsData?.kpis?.todayRaised ?? 0)}
                  </p>
                  <p className="mt-1 text-[11px] text-teal-900/70">{analyticsData?.kpis?.todayDonations ?? 0} donations today</p>
                </div>
              </div>

              {/* Conversion Funnel & Category Breakdown */}
              <div className="grid gap-6 lg:grid-cols-2">
                <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-teal-900/10">
                  <h3 className="font-display text-base font-bold text-teal-900 mb-3">Donor Conversion Funnel</h3>
                  <div className="space-y-3">
                    <div>
                      <div className="flex justify-between text-xs font-semibold text-teal-900 mb-1">
                        <span>1. Total Unique Visits</span>
                        <span>{analyticsData?.funnel?.visits ?? 0}</span>
                      </div>
                      <div className="h-2 rounded bg-sand/60 overflow-hidden">
                        <div className="h-full bg-teal-900" style={{ width: "100%" }} />
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-xs font-semibold text-teal-900 mb-1">
                        <span>2. Viewed Impact Needs</span>
                        <span>{analyticsData?.funnel?.needViews ?? 0}</span>
                      </div>
                      <div className="h-2 rounded bg-sand/60 overflow-hidden">
                        <div
                          className="h-full bg-saffron"
                          style={{
                            width: `${Math.min(
                              100,
                              (analyticsData?.funnel?.visits ?? 0) > 0
                                ? ((analyticsData?.funnel?.needViews ?? 0) / (analyticsData?.funnel?.visits ?? 1)) * 100
                                : 0,
                            )}%`,
                          }}
                        />
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-xs font-semibold text-teal-900 mb-1">
                        <span>3. Started Checkout Basket</span>
                        <span>{analyticsData?.funnel?.checkouts ?? 0}</span>
                      </div>
                      <div className="h-2 rounded bg-sand/60 overflow-hidden">
                        <div
                          className="h-full bg-teal-800"
                          style={{
                            width: `${Math.min(
                              100,
                              (analyticsData?.funnel?.visits ?? 0) > 0
                                ? ((analyticsData?.funnel?.checkouts ?? 0) / (analyticsData?.funnel?.visits ?? 1)) * 100
                                : 0,
                            )}%`,
                          }}
                        />
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-xs font-semibold text-teal-900 mb-1">
                        <span>4. Completed Paid Donations</span>
                        <span className="font-bold text-teal-950">{analyticsData?.funnel?.conversions ?? 0}</span>
                      </div>
                      <div className="h-2 rounded bg-sand/60 overflow-hidden">
                        <div
                          className="h-full bg-emerald-600"
                          style={{
                            width: `${Math.min(
                              100,
                              (analyticsData?.funnel?.visits ?? 0) > 0
                                ? ((analyticsData?.funnel?.conversions ?? 0) / (analyticsData?.funnel?.visits ?? 1)) * 100
                                : 0,
                            )}%`,
                          }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-teal-900/10">
                  <h3 className="font-display text-base font-bold text-teal-900 mb-3">Top Impact Needs Supported</h3>
                  {analyticsData.categoryBreakdown?.length > 0 ? (
                    <div className="space-y-2">
                      {analyticsData.categoryBreakdown.map((cat: any, i: number) => (
                        <div key={i} className="flex items-center justify-between rounded-xl bg-cream p-2.5 text-xs">
                          <span className="font-semibold text-teal-950">{cat.label}</span>
                          <div className="text-right">
                            <span className="font-bold text-teal-900">{formatINR(cat.totalAmount)}</span>
                            <span className="text-[11px] text-teal-950/60 ml-2">({cat.totalQty} units)</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-teal-950/60 py-4 text-center">No paid transactions recorded yet.</p>
                  )}
                </div>
              </div>

              {/* Recent Transaction Log */}
              <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-teal-900/10">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-display text-base font-bold text-teal-900">Recent Contribution Activity</h3>
                  <button
                    type="button"
                    onClick={() => setActiveTab("crm")}
                    className="text-xs font-bold text-saffron-dark hover:underline"
                  >
                    View Full CRM Ledger &rarr;
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-teal-900/10 text-teal-900/70">
                        <th className="py-2">Receipt / ID</th>
                        <th className="py-2">Donor</th>
                        <th className="py-2">Amount</th>
                        <th className="py-2">Status</th>
                        <th className="py-2">Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-teal-900/5">
                      {analyticsData.recentTransactions?.map((tx: any) => (
                        <tr key={tx.id} className="hover:bg-cream/50">
                          <td className="py-2.5 font-mono text-teal-950/70">{tx.receiptNo || tx.publicId}</td>
                          <td className="py-2.5 font-semibold text-teal-950">{tx.donorName}</td>
                          <td className="py-2.5 font-bold text-teal-900">{formatINR(tx.amount)}</td>
                          <td className="py-2.5">
                            <span
                              className={`rounded-lg px-2 py-0.5 font-mono text-[10px] font-bold ${
                                tx.status === "paid"
                                  ? "bg-emerald-100 text-emerald-800"
                                  : tx.status === "demo"
                                  ? "bg-amber-100 text-amber-800"
                                  : "bg-gray-100 text-gray-700"
                              }`}
                            >
                              {tx.status.toUpperCase()}
                            </span>
                          </td>
                          <td className="py-2.5 text-teal-950/60">
                            {tx.createdAt ? new Date(tx.createdAt).toLocaleDateString("en-IN") : ""}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          ) : (
            <p className="text-sm text-teal-900/70">Failed to load analytics.</p>
          )}
        </div>
      )}

      {/* ==================== 2. DONOR CRM & TRANSACTIONS TAB ==================== */}
      {activeTab === "crm" && (
        <div className="space-y-5">
          {/* Summary Metric Counters (FinTech Reconciliation Ledger) */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            <div className="rounded-2xl bg-white p-3.5 ring-1 ring-teal-900/10">
              <p className="text-[10px] font-bold text-teal-900/60 uppercase">Verified Total</p>
              <p className="mt-1 font-display text-xl font-bold text-emerald-800">{formatINR(crmTotals.totalRaised)}</p>
              <p className="text-[10px] text-teal-950/60 mt-0.5">{crmTotals.paidCount} paid donors</p>
            </div>
            <div className="rounded-2xl bg-white p-3.5 ring-1 ring-teal-900/10">
              <p className="text-[10px] font-bold text-teal-900/60 uppercase">Gateway Online</p>
              <p className="mt-1 font-display text-xl font-bold text-teal-950">{formatINR((crmTotals as any).onlineRaised || 0)}</p>
              <p className="text-[10px] text-teal-950/60 mt-0.5">Razorpay instant</p>
            </div>
            <div className="rounded-2xl bg-white p-3.5 ring-1 ring-teal-900/10">
              <p className="text-[10px] font-bold text-teal-900/60 uppercase">Axis Bank Wire</p>
              <p className="mt-1 font-display text-xl font-bold text-teal-950">{formatINR((crmTotals as any).wireRaised || 0)}</p>
              <p className="text-[10px] text-teal-950/60 mt-0.5">NEFT / IMPS direct</p>
            </div>
            <div className="rounded-2xl bg-white p-3.5 ring-1 ring-teal-900/10">
              <p className="text-[10px] font-bold text-teal-900/60 uppercase">Cash / Walk-in</p>
              <p className="mt-1 font-display text-xl font-bold text-teal-950">{formatINR((crmTotals as any).offlineRaised || 0)}</p>
              <p className="text-[10px] text-teal-950/60 mt-0.5">Physical receipt</p>
            </div>
            <div className="rounded-2xl bg-white p-3.5 ring-1 ring-teal-900/10">
              <p className="text-[10px] font-bold text-teal-900/60 uppercase">80G Tax Claims</p>
              <p className="mt-1 font-display text-xl font-bold text-saffron-dark">{(crmTotals as any).panClaimedCount || 0}</p>
              <p className="text-[10px] text-teal-950/60 mt-0.5">Valid PAN on file</p>
            </div>
            <div className="rounded-2xl bg-white p-3.5 ring-1 ring-teal-900/10 flex flex-col justify-between gap-1">
              <p className="text-[10px] font-bold text-teal-900/60 uppercase">Tax Compliance</p>
              <div className="flex flex-col gap-1">
                <a
                  href="/api/admin/crm/export?format=form10bd"
                  download
                  className="rounded-lg bg-emerald-800 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-emerald-700 transition text-center"
                  title="Indian CBDT Form 10BD Statement of Donation CSV"
                >
                  Form 10BD CSV
                </a>
                <a
                  href="/api/admin/crm/export"
                  download
                  className="rounded-lg bg-teal-900/15 border border-teal-900/20 px-2.5 py-1 text-[11px] font-bold text-teal-900 hover:bg-teal-900/25 transition text-center"
                >
                  Full Ledger CSV
                </a>
              </div>
            </div>
          </div>

          {/* CRM Search & Filters */}
          <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-teal-900/10 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
            <div className="flex-1 relative">
              <input
                type="text"
                value={crmSearch}
                onChange={(e) => setCrmSearch(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") void loadCrmData(1, crmSearch, crmStatus, crmMode);
                }}
                placeholder="Search donors by name, email, phone, receipt number, or PAN card..."
                className="w-full rounded-xl border border-teal-900/15 pl-3.5 pr-8 py-2 text-xs sm:text-sm text-teal-950 focus:border-teal-900 focus:outline-none"
              />
              {crmSearch && (
                <button
                  type="button"
                  onClick={() => {
                    setCrmSearch("");
                    void loadCrmData(1, "", crmStatus, crmMode);
                  }}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-gray-400 hover:text-gray-700 cursor-pointer"
                  title="Clear search"
                >
                  ✕
                </button>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={crmStatus}
                onChange={(e) => {
                  const val = e.target.value;
                  setCrmStatus(val);
                  void loadCrmData(1, crmSearch, val, crmMode);
                }}
                className="rounded-xl border border-teal-900/15 px-3 py-2 text-xs font-bold text-teal-950 bg-white"
              >
                <option value="all">All Statuses</option>
                <option value="paid">Paid (Verified)</option>
                <option value="created">Created / Pending</option>
                <option value="demo">Demo Test</option>
                <option value="refunded">Refunded</option>
              </select>
              <select
                value={crmMode}
                onChange={(e) => {
                  const val = e.target.value;
                  setCrmMode(val);
                  void loadCrmData(1, crmSearch, crmStatus, val);
                }}
                className="rounded-xl border border-teal-900/15 px-3 py-2 text-xs font-bold text-teal-950 bg-white"
              >
                <option value="all">All Payment Modes</option>
                <option value="razorpay">Razorpay Online</option>
                <option value="bank_wire">Axis Bank Wire</option>
                <option value="cash">Cash / Walk-in</option>
                <option value="upi">Direct UPI</option>
              </select>
              <button
                type="button"
                onClick={() => void loadCrmData(1, crmSearch, crmStatus, crmMode)}
                className="rounded-xl bg-teal-950 px-4 py-2 text-xs font-bold text-white hover:bg-teal-900 transition cursor-pointer"
              >
                Search
              </button>
              <button
                type="button"
                onClick={() => setOfflineDonationModalOpen(true)}
                className="rounded-xl bg-saffron px-4 py-2 text-xs font-bold text-white hover:bg-saffron-dark transition shadow-sm whitespace-nowrap cursor-pointer"
              >
                + Record Walk-In Donation
              </button>
            </div>
          </div>

          {/* CRM Data Table */}
          <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-teal-900/10">
            <h3 className="font-display text-base font-bold text-teal-900 mb-3">Donor Directory & Payment Ledger</h3>
            {crmLoading ? (
              <p className="text-xs font-semibold text-teal-900/60 py-4">Filtering donor records...</p>
            ) : donations.length === 0 ? (
              <p className="text-xs text-teal-900/60 py-6 text-center">No donations match the current filter.</p>
            ) : (
              <>
                {/* Desktop View: Wide Data Table */}
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-teal-900/10 text-teal-900/70 font-semibold">
                        <th className="py-2.5">Date</th>
                        <th className="py-2.5">Receipt / Ref</th>
                        <th className="py-2.5">Donor Name</th>
                        <th className="py-2.5">Contact</th>
                        <th className="py-2.5">Amount &amp; Mode</th>
                        <th className="py-2.5">Dedication</th>
                        <th className="py-2.5">Status</th>
                        <th className="py-2.5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-teal-900/5">
                      {donations.map((d) => {
                        const meta = d.meta || {};
                        const dedication = meta.dedication || {};
                        return (
                          <tr key={d.id} className="hover:bg-cream/40">
                            <td className="py-3 text-teal-950/70">
                              {d.createdAt ? new Date(d.createdAt).toLocaleDateString("en-IN") : "-"}
                            </td>
                            <td className="py-3 font-mono font-bold text-teal-950">
                              <div className="flex items-center gap-1.5">
                                <span>{d.receiptNo || d.publicId}</span>
                                <button
                                  type="button"
                                  onClick={() => copyToClipboard(`rec_${d.id}`, d.receiptNo || d.publicId)}
                                  className="text-gray-400 hover:text-teal-900 text-[11px] cursor-pointer"
                                  title="Copy Receipt / Reference"
                                >
                                  {copiedKey === `rec_${d.id}` ? "✓" : "📋"}
                                </button>
                              </div>
                            </td>
                            <td className="py-3">
                              <span className="font-bold text-teal-950 block">{d.donorName}</span>
                              {meta.pan && (
                                <span className="font-mono text-[10px] text-teal-800 font-bold">PAN: {meta.pan}</span>
                              )}
                            </td>
                            <td className="py-3 text-teal-950/70">
                              <div className="flex items-center gap-1.5">
                                <span className="block truncate max-w-[150px]">{d.donorEmail}</span>
                                {d.donorEmail && (
                                  <button
                                    type="button"
                                    onClick={() => copyToClipboard(`em_${d.id}`, d.donorEmail)}
                                    className="text-gray-400 hover:text-teal-900 text-[11px] cursor-pointer"
                                    title="Copy Email"
                                  >
                                    {copiedKey === `em_${d.id}` ? "✓" : "📋"}
                                  </button>
                                )}
                              </div>
                              {d.donorPhone && (
                                <div className="flex items-center gap-1.5 mt-0.5">
                                  <span className="text-[11px] font-mono">{d.donorPhone}</span>
                                  <button
                                    type="button"
                                    onClick={() => copyToClipboard(`ph_${d.id}`, d.donorPhone)}
                                    className="text-gray-400 hover:text-teal-900 text-[11px] cursor-pointer"
                                    title="Copy Phone"
                                  >
                                    {copiedKey === `ph_${d.id}` ? "✓" : "📋"}
                                  </button>
                                  {getDonationWhatsAppReceiptUrl(d) ? (
                                    <a
                                      href={getDonationWhatsAppReceiptUrl(d)!}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="rounded bg-[#25D366] text-white px-1.5 py-0.5 text-[10px] font-bold hover:brightness-105 transition cursor-pointer flex items-center gap-0.5"
                                      title="Send 80G Receipt on WhatsApp"
                                    >
                                      <span>💬</span> 80G
                                    </a>
                                  ) : (
                                    <a
                                      href={`https://wa.me/${d.donorPhone.replace(/[^0-9]/g, "")}`}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="text-[11px] hover:scale-110 transition cursor-pointer"
                                      title="Message on WhatsApp"
                                    >
                                      💬
                                    </a>
                                  )}
                                </div>
                              )}
                            </td>
                            <td className="py-3 font-bold text-teal-900 text-sm">
                              <div>{formatINR(d.amount)}</div>
                              <span className="rounded bg-teal-900/10 px-1.5 py-0.2 text-[9px] font-mono text-teal-950 uppercase font-semibold">
                                {d.mode || "razorpay"}
                              </span>
                            </td>
                            <td className="py-3 text-teal-950/70 max-w-[140px] truncate">
                              {dedication.occasion || "Direct Seva"}
                            </td>
                            <td className="py-3">
                              <span
                                className={`rounded-lg px-2 py-0.5 font-mono text-[10px] font-bold ${
                                  d.status === "paid"
                                      ? "bg-emerald-100 text-emerald-800"
                                      : d.status === "demo"
                                      ? "bg-amber-100 text-amber-800"
                                      : "bg-gray-100 text-gray-700"
                                }`}
                              >
                                {d.status.toUpperCase()}
                              </span>
                            </td>
                            <td className="py-3 text-right space-x-1 whitespace-nowrap">
                              <a
                                href={`/receipt/${d.publicId || d.id}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="rounded-lg bg-teal-50 border border-teal-900/15 px-2 py-1 text-[11px] font-bold text-teal-900 hover:bg-teal-100 transition inline-block"
                                title="View 80G Receipt PDF"
                              >
                                📄 PDF
                              </a>
                              <button
                                type="button"
                                onClick={() => setSelectedDonation(d)}
                                className="rounded-lg bg-teal-900 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-teal-800 transition cursor-pointer"
                              >
                                Details
                              </button>
                              {d.status !== "paid" && (
                                <button
                                  type="button"
                                  onClick={() => updateDonationStatus(d.id, "paid")}
                                  className="rounded-lg bg-emerald-700 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-emerald-800 transition cursor-pointer"
                                >
                                  Mark Paid
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => handleDeleteDonation(d.id)}
                                className="rounded-lg bg-red-600/15 border border-red-500/25 px-2 py-1 text-[11px] font-bold text-red-700 hover:bg-red-600/25 transition cursor-pointer"
                                title="Delete record"
                              >
                                Delete
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Mobile View: High-Legibility Touch Cards */}
                <div className="md:hidden space-y-3">
                  {donations.map((d) => {
                    const meta = d.meta || {};
                    const dedication = meta.dedication || {};
                    const waReceiptUrl = getDonationWhatsAppReceiptUrl(d);
                    return (
                      <div
                        key={d.id}
                        className="rounded-2xl border border-teal-900/10 bg-white p-3.5 shadow-2xs space-y-2.5 transition"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <span className="font-bold text-teal-950 text-sm block truncate">{d.donorName}</span>
                            <span className="text-[11px] text-teal-900/60 font-mono">
                              {d.createdAt ? new Date(d.createdAt).toLocaleDateString("en-IN") : "-"} · {d.receiptNo || d.publicId}
                            </span>
                          </div>
                          <div className="text-right shrink-0">
                            <span className="font-bold text-teal-900 text-sm block">{formatINR(d.amount)}</span>
                            <span
                              className={`inline-block rounded-md px-1.5 py-0.5 font-mono text-[9px] font-bold ${
                                d.status === "paid"
                                  ? "bg-emerald-100 text-emerald-800"
                                  : d.status === "demo"
                                  ? "bg-amber-100 text-amber-800"
                                  : "bg-gray-100 text-gray-700"
                              }`}
                            >
                              {d.status.toUpperCase()}
                            </span>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-teal-950/70 border-t border-teal-900/5 pt-2">
                          {d.donorPhone && (
                            <div className="flex items-center gap-1.5">
                              <a href={`tel:${d.donorPhone}`} className="text-teal-950 font-bold flex items-center gap-1">
                                <span>📞</span> {d.donorPhone}
                              </a>
                              <button
                                type="button"
                                onClick={() => copyToClipboard(`ph_m_${d.id}`, d.donorPhone)}
                                className="text-gray-400 hover:text-teal-900 text-[10px] cursor-pointer"
                                title="Copy Phone"
                              >
                                {copiedKey === `ph_m_${d.id}` ? "✓" : "📋"}
                              </button>
                            </div>
                          )}
                          {d.donorEmail && (
                            <div className="flex items-center gap-1">
                              <a href={`mailto:${d.donorEmail}`} className="text-teal-800 truncate max-w-[170px]">
                                ✉️ {d.donorEmail}
                              </a>
                              <button
                                type="button"
                                onClick={() => copyToClipboard(`em_m_${d.id}`, d.donorEmail)}
                                className="text-gray-400 hover:text-teal-900 text-[10px] cursor-pointer"
                                title="Copy Email"
                              >
                                {copiedKey === `em_m_${d.id}` ? "✓" : "📋"}
                              </button>
                            </div>
                          )}
                          {meta.pan && (
                            <span className="font-mono text-[10px] font-bold text-teal-900 bg-teal-50 px-1.5 py-0.5 rounded border border-teal-900/10">
                              PAN: {meta.pan}
                            </span>
                          )}
                        </div>

                        <div className="flex items-center justify-between text-xs text-teal-900/70 border-t border-teal-900/5 pt-1.5">
                          <span>{dedication.occasion ? `🎯 ${dedication.occasion}` : `Mode: ${(d.mode || "razorpay").toUpperCase()}`}</span>
                          {meta.utr && <span className="font-mono text-[10px] text-teal-950/60">UTR: {meta.utr}</span>}
                        </div>

                        {/* 1-Tap Interconnected Actions */}
                        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-teal-900/5 pt-2">
                          <div className="flex items-center gap-1.5">
                            {waReceiptUrl && (
                              <a
                                href={waReceiptUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 rounded-xl bg-[#25D366] text-white px-2.5 py-1.5 text-xs font-black shadow-2xs hover:brightness-105 active:scale-95 transition"
                                title="Send official 80G Receipt directly on WhatsApp"
                              >
                                <span>💬</span>
                                <span>Send 80G</span>
                              </a>
                            )}
                            <a
                              href={`/receipt/${d.publicId || d.id}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 rounded-xl bg-teal-50 border border-teal-900/15 text-teal-950 px-2 py-1.5 text-xs font-bold hover:bg-teal-100 active:scale-95 transition"
                              title="Download or View 80G PDF Receipt"
                            >
                              <span>📄</span>
                              <span>PDF</span>
                            </a>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            {d.status !== "paid" && (
                              <button
                                type="button"
                                onClick={() => updateDonationStatus(d.id, "paid")}
                                className="rounded-xl bg-emerald-700 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-800 active:scale-95 transition cursor-pointer"
                              >
                                ✓ Paid
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => setSelectedDonation(d)}
                              className="rounded-xl bg-teal-950 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-teal-900 cursor-pointer"
                            >
                              Details
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteDonation(d.id)}
                              className="rounded-xl bg-red-100 text-red-700 px-2 py-1.5 text-xs font-bold hover:bg-red-200 cursor-pointer"
                              title="Delete record"
                            >
                              ✕
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Pagination Controls */}
                {crmTotalPages > 1 && (
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-teal-900/10 pt-4 mt-3">
                    <p className="text-xs text-teal-950/60 font-semibold">
                      Showing page <span className="text-teal-950 font-bold">{crmPage}</span> of{" "}
                      <span className="text-teal-950 font-bold">{crmTotalPages}</span> ({crmTotalCount} total donations)
                    </p>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={crmPage <= 1 || crmLoading}
                        onClick={() => void loadCrmData(crmPage - 1)}
                        className="rounded-lg border border-teal-900/20 px-3 py-1.5 text-xs font-bold text-teal-950 hover:bg-teal-50 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                      >
                        &larr; Previous
                      </button>
                      <span className="text-xs font-bold text-teal-900 px-2">Page {crmPage}</span>
                      <button
                        type="button"
                        disabled={crmPage >= crmTotalPages || crmLoading}
                        onClick={() => void loadCrmData(crmPage + 1)}
                        className="rounded-lg border border-teal-900/20 px-3 py-1.5 text-xs font-bold text-teal-950 hover:bg-teal-50 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                      >
                        Next &rarr;
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Donor Detail Modal */}
          {selectedDonation && (
            <div className="fixed inset-0 z-[100] flex flex-col justify-end sm:justify-center sm:items-center p-0 sm:p-4 bg-teal-950/70 backdrop-blur-xs animate-fadeIn">
              <div className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-white p-5 sm:p-6 shadow-2xl ring-1 ring-teal-900/10">
                <div className="sm:hidden mx-auto w-12 h-1.5 rounded-full bg-teal-900/20 mb-3 shrink-0" />
                <div className="flex items-center justify-between border-b border-teal-900/10 pb-3">
                  <div>
                    <h4 className="font-display text-lg font-bold text-teal-950">
                      Donation #{selectedDonation.id} Details
                    </h4>
                    <p className="font-mono text-xs text-teal-900/60">{selectedDonation.publicId}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedDonation(null)}
                    className="rounded-lg bg-gray-100 px-3 py-1 text-xs font-bold text-gray-700 hover:bg-gray-200"
                  >
                    Close
                  </button>
                </div>

                <div className="mt-4 space-y-4 text-xs">
                  <div className="grid grid-cols-2 gap-3 rounded-2xl bg-cream p-4">
                    <div>
                      <p className="font-semibold text-teal-900/60 uppercase text-[10px]">Donor Name</p>
                      <p className="font-bold text-teal-950 text-sm mt-0.5">{selectedDonation.donorName}</p>
                    </div>
                    <div>
                      <p className="font-semibold text-teal-900/60 uppercase text-[10px]">Amount</p>
                      <p className="font-bold text-emerald-800 text-sm mt-0.5">
                        {formatINR(selectedDonation.amount)}
                      </p>
                    </div>
                    <div>
                      <p className="font-semibold text-teal-900/60 uppercase text-[10px]">Email</p>
                      <p className="text-teal-950 mt-0.5">{selectedDonation.donorEmail}</p>
                    </div>
                    <div>
                      <p className="font-semibold text-teal-900/60 uppercase text-[10px]">Phone</p>
                      <p className="text-teal-950 mt-0.5">{selectedDonation.donorPhone || "N/A"}</p>
                    </div>
                    <div>
                      <p className="font-semibold text-teal-900/60 uppercase text-[10px]">PAN (80G Tax)</p>
                      <p className="font-mono text-teal-950 mt-0.5">
                        {selectedDonation.meta?.pan || "Not provided"}
                      </p>
                    </div>
                    <div>
                      <p className="font-semibold text-teal-900/60 uppercase text-[10px]">Payment Status</p>
                      <p className="font-bold uppercase text-teal-950 mt-0.5">{selectedDonation.status}</p>
                    </div>
                  </div>

                  {/* Impact Items Breakdown */}
                  {selectedDonation.lines?.length > 0 && (
                    <div>
                      <p className="font-bold text-teal-900 mb-2">Supported Impact Needs</p>
                      <div className="space-y-1.5">
                        {selectedDonation.lines.map((l: any, i: number) => (
                          <div key={i} className="flex justify-between rounded-xl bg-sand/30 p-2 text-xs">
                            <span className="font-semibold text-teal-950">
                              {l.label} <span className="text-teal-900/60">x {l.qty}</span>
                            </span>
                            <span className="font-bold text-teal-900">
                              {formatINR(l.unitPrice * l.qty)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Dedication info */}
                  {selectedDonation.meta?.dedication && (
                    <div className="rounded-2xl border border-teal-900/10 p-3 bg-white">
                      <p className="font-bold text-teal-900 mb-1">Occasion / Dedication</p>
                      <p className="text-teal-950">
                        Occasion: <strong>{selectedDonation.meta.dedication.occasion || "Direct Impact"}</strong>
                      </p>
                      {selectedDonation.meta.dedication.honoreeName && (
                        <p className="text-teal-950 mt-1">
                          In Honour Of: <strong>{selectedDonation.meta.dedication.honoreeName}</strong>
                        </p>
                      )}
                      {selectedDonation.meta.dedication.message && (
                        <p className="text-teal-950/80 italic mt-1 bg-cream p-2 rounded-lg">
                          &ldquo;{selectedDonation.meta.dedication.message}&rdquo;
                        </p>
                      )}
                    </div>
                  )}

                  {/* Receipt Link */}
                  {selectedDonation.status === "paid" && (
                    <div className="pt-2 flex justify-between items-center">
                      <Link
                        href={`/receipt/${selectedDonation.publicId}`}
                        target="_blank"
                        className="rounded-xl bg-saffron px-4 py-2 text-xs font-bold text-white hover:bg-saffron-dark transition inline-block"
                      >
                        View Official 80G Receipt &rarr;
                      </Link>
                      <span className="text-[11px] text-teal-900/60 font-mono">
                        Receipt No: {selectedDonation.receiptNo}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
          {/* Offline Donation Modal */}
          {offlineDonationModalOpen && (
            <div className="fixed inset-0 z-[100] flex flex-col justify-end sm:justify-center sm:items-center p-0 sm:p-4 bg-teal-950/70 backdrop-blur-xs animate-fadeIn">
              <div className="w-full max-w-lg rounded-t-3xl sm:rounded-3xl bg-white p-5 sm:p-6 shadow-2xl ring-1 ring-teal-900/10 max-h-[92vh] overflow-y-auto">
                <div className="sm:hidden mx-auto w-12 h-1.5 rounded-full bg-teal-900/20 mb-3 shrink-0" />
                <div className="flex items-center justify-between border-b border-teal-900/10 pb-3">
                  <div>
                    <h3 className="font-display text-lg font-bold text-teal-950">
                      Record Walk-In / Offline Donation
                    </h3>
                    <p className="text-xs text-teal-900/60">
                      Instantly records cash, UPI QR, or cheque donations with an official 80G receipt.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setOfflineDonationModalOpen(false)}
                    className="rounded-lg bg-cream px-2.5 py-1 text-xs font-bold text-teal-950 hover:bg-sand"
                  >
                    Close
                  </button>
                </div>

                <form onSubmit={handleRecordOfflineDonation} className="mt-4 space-y-3.5">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-bold text-teal-900/70 mb-1">Donor Name *</label>
                      <input
                        type="text"
                        name="donorName"
                        required
                        placeholder="Full Name (Letters only)"
                        onInput={(e) => {
                          e.currentTarget.value = e.currentTarget.value.replace(/[^a-zA-Z\s.'-]/g, "");
                        }}
                        className="w-full rounded-xl border border-teal-900/15 px-3 py-2 text-xs font-semibold"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-teal-900/70 mb-1">Mobile Number *</label>
                      <input
                        type="tel"
                        name="donorPhone"
                        required
                        inputMode="numeric"
                        maxLength={15}
                        placeholder="10-digit mobile"
                        onInput={(e) => {
                          e.currentTarget.value = e.currentTarget.value.replace(/[^0-9]/g, "");
                        }}
                        className="w-full rounded-xl border border-teal-900/15 px-3 py-2 text-xs font-semibold"
                      />
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-bold text-teal-900/70 mb-1">Email Address</label>
                      <input
                        type="email"
                        name="donorEmail"
                        placeholder="For 80G PDF receipt"
                        className="w-full rounded-xl border border-teal-900/15 px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-teal-900/70 mb-1">PAN Number (80G Tax Exemption)</label>
                      <input
                        type="text"
                        name="donorPan"
                        maxLength={10}
                        placeholder="ABCDE1234F"
                        onInput={(e) => {
                          e.currentTarget.value = e.currentTarget.value.toUpperCase().replace(/[^A-Z0-9]/g, "");
                        }}
                        className="w-full rounded-xl border border-teal-900/15 px-3 py-2 text-xs font-mono uppercase"
                      />
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-bold text-teal-900/70 mb-1">Amount (INR) *</label>
                      <input
                        type="number"
                        name="amount"
                        required
                        min="10"
                        step="10"
                        placeholder="5000"
                        className="w-full rounded-xl border border-teal-900/15 px-3 py-2 text-xs font-bold text-teal-950"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-teal-900/70 mb-1">Payment Mode</label>
                      <select
                        name="paymentMode"
                        className="w-full rounded-xl border border-teal-900/15 px-3 py-2 text-xs font-bold bg-white"
                      >
                        <option value="cash">Cash (Received at Ashrama)</option>
                        <option value="upi">UPI QR (PhonePe / GPay / Paytm)</option>
                        <option value="cheque">Bank Cheque / DD</option>
                        <option value="bank_transfer">Direct NEFT / IMPS Transfer</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-teal-900/70 mb-1">Seva Purpose / Category</label>
                    <select
                      name="purpose"
                      className="w-full rounded-xl border border-teal-900/15 px-3 py-2 text-xs font-semibold bg-white"
                    >
                      <option value="Annadana Daily Meals">Annadana Daily Meals</option>
                      <option value="Special Day Birthday Feast">Special Day Birthday Feast</option>
                      <option value="Vidya & Child Education Kit">Vidya &amp; Child Education Kit</option>
                      <option value="Arogya Healthcare & Medicines">Arogya Healthcare &amp; Medicines</option>
                      <option value="Monthly Pantry Staples">Monthly Pantry Staples</option>
                      <option value="General Public Charitable Trust">General Public Charitable Trust</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-teal-900/70 mb-1">Staff Remarks / Receipt Note</label>
                    <textarea
                      name="notes"
                      rows={2}
                      placeholder="e.g. Received at Ashrama gate from visitor family."
                      className="w-full rounded-xl border border-teal-900/15 px-3 py-1.5 text-xs"
                    />
                  </div>

                  <div className="pt-2 flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setOfflineDonationModalOpen(false)}
                      className="rounded-xl border border-teal-900/20 px-4 py-2 text-xs font-bold text-teal-900 hover:bg-cream"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={offlineSubmitting}
                      className="rounded-xl bg-saffron px-5 py-2 text-xs font-bold text-white hover:bg-saffron-dark transition disabled:opacity-50"
                    >
                      {offlineSubmitting ? "Generating Receipt..." : "Record & Issue Official Receipt"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      )}


      {/* ==================== RECURRING AUTO-PAY & MRR TAB ==================== */}
      {activeTab === "subscriptions" && (
        <AdminSubscriptionsTab />
      )}

      {/* ==================== MARKETING & CAMPAIGNS HUB TAB ==================== */}
      {activeTab === "marketing" && (
        <div className="space-y-6">
          <AdVisitsFunnelBanner />
          <AdminMarketingHub
            campaignsList={campaignsList}
            campaignsLoading={campaignsLoading}
            loadCampaigns={loadCampaigns}
            handlePatchCampaign={handlePatchCampaign}
            handleDeleteCampaign={handleDeleteCampaign}
            setEditingCampaign={setEditingCampaign}
            setNewCampaignModalOpen={setNewCampaignModalOpen}
            setNotification={setNotification}
          />

          {/* CREATE CAMPAIGN MODAL */}
          {newCampaignModalOpen && (
            <div className="fixed inset-0 z-[100] flex flex-col justify-end sm:justify-center sm:items-center p-0 sm:p-4 bg-teal-950/70 backdrop-blur-xs animate-fadeIn">
              <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-white p-5 sm:p-6 shadow-2xl ring-1 ring-teal-900/10">
                <div className="sm:hidden mx-auto w-12 h-1.5 rounded-full bg-teal-900/20 mb-3 shrink-0" />
                <div className="flex items-center justify-between border-b pb-3 mb-4">
                  <h4 className="font-display text-base font-bold text-teal-950">
                    + Launch New Fundraising Campaign
                  </h4>
                  <button
                    type="button"
                    onClick={() => setNewCampaignModalOpen(false)}
                    className="font-bold text-gray-500 hover:text-black cursor-pointer"
                  >
                    ✕
                  </button>
                </div>

                <form onSubmit={handleCreateCampaign} className="space-y-3">
                  <div>
                    <label className="block text-xs font-bold text-teal-900/70 mb-1">
                      Campaign Title *
                    </label>
                    <input
                      name="title"
                      required
                      placeholder="e.g. Deepavali Sweets & New Clothes for 25 Boys"
                      className="w-full rounded-xl border p-2.5 text-xs font-semibold text-teal-950"
                    />
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-bold text-teal-900/70 mb-1">
                        Occasion / Theme:
                      </label>
                      <input
                        name="occasion"
                        defaultValue="Festival Celebration"
                        className="w-full rounded-xl border p-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-teal-900/70 mb-1">
                        Campaign Type:
                      </label>
                      <select name="campaignType" className="w-full rounded-xl border p-2 text-xs">
                        <option value="annadana">Annadana (Food & Feasts)</option>
                        <option value="education">Vidya (Education & Schooling)</option>
                        <option value="clothes">Cloth Sets & Essentials</option>
                        <option value="medical">Arogya (Healthcare)</option>
                        <option value="birthday">Birthday Milestone</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-bold text-teal-900/70 mb-1">
                        Goal Amount (₹) *
                      </label>
                      <input
                        name="goalAmount"
                        type="number"
                        defaultValue={25000}
                        required
                        className="w-full rounded-xl border p-2 text-xs font-mono font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-teal-900/70 mb-1">
                        Custom URL Slug (optional):
                      </label>
                      <input
                        name="slug"
                        placeholder="e.g. deepavali-sweets-2026"
                        className="w-full rounded-xl border p-2 text-xs font-mono"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-teal-900/70 mb-1">
                      Cover Image URL:
                    </label>
                    <input
                      name="coverImage"
                      defaultValue="/media/real-warm-milk-mugs.jpg"
                      className="w-full rounded-xl border p-2 text-xs font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-teal-900/70 mb-1">
                      Story &amp; Purpose Appeal *
                    </label>
                    <textarea
                      name="story"
                      rows={4}
                      required
                      placeholder="Explain why this support matters to our 25 resident boys..."
                      className="w-full rounded-xl border p-2.5 text-xs text-teal-950"
                    />
                  </div>

                  <div className="pt-2 flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setNewCampaignModalOpen(false)}
                      className="rounded-xl px-4 py-2 text-xs font-bold text-gray-700 bg-gray-100 hover:bg-gray-200 cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="rounded-xl bg-saffron px-5 py-2 text-xs font-bold text-white hover:bg-saffron-dark cursor-pointer transition"
                    >
                      Publish Campaign Live
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* EDIT CAMPAIGN MODAL */}
          {editingCampaign && (
            <div className="fixed inset-0 z-[100] flex flex-col justify-end sm:justify-center sm:items-center p-0 sm:p-4 bg-teal-950/70 backdrop-blur-xs animate-fadeIn">
              <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-white p-5 sm:p-6 shadow-2xl ring-1 ring-teal-900/10">
                <div className="sm:hidden mx-auto w-12 h-1.5 rounded-full bg-teal-900/20 mb-3 shrink-0" />
                <div className="flex items-center justify-between border-b pb-3 mb-4">
                  <h4 className="font-display text-base font-bold text-teal-950">
                    Edit: {editingCampaign.title}
                  </h4>
                  <button
                    type="button"
                    onClick={() => setEditingCampaign(null)}
                    className="font-bold text-gray-500 hover:text-black cursor-pointer"
                  >
                    ✕
                  </button>
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const fd = new FormData(e.currentTarget);
                    void handlePatchCampaign(editingCampaign.id, {
                      title: fd.get("title"),
                      occasion: fd.get("occasion"),
                      goalAmount: Number(fd.get("goalAmount")),
                      coverImage: fd.get("coverImage"),
                      story: fd.get("story"),
                      status: fd.get("status"),
                    });
                  }}
                  className="space-y-3"
                >
                  <div>
                    <label className="block text-xs font-bold text-teal-900/70 mb-1">Title:</label>
                    <input
                      name="title"
                      defaultValue={editingCampaign.title}
                      required
                      className="w-full rounded-xl border p-2 text-xs font-bold text-teal-950"
                    />
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-bold text-teal-900/70 mb-1">Occasion:</label>
                      <input
                        name="occasion"
                        defaultValue={editingCampaign.occasion}
                        className="w-full rounded-xl border p-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-teal-900/70 mb-1">Goal Amount (₹):</label>
                      <input
                        name="goalAmount"
                        type="number"
                        defaultValue={editingCampaign.goalAmount}
                        required
                        className="w-full rounded-xl border p-2 text-xs font-mono font-bold"
                      />
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-bold text-teal-900/70 mb-1">Status:</label>
                      <select name="status" defaultValue={editingCampaign.status} className="w-full rounded-xl border p-2 text-xs">
                        <option value="approved">Approved &amp; Live</option>
                        <option value="paused">Paused</option>
                        <option value="archived">Archived</option>
                        <option value="pending">Pending Review</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-teal-900/70 mb-1">Cover Image URL:</label>
                      <input
                        name="coverImage"
                        defaultValue={editingCampaign.coverImage}
                        className="w-full rounded-xl border p-2 text-xs font-mono"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-teal-900/70 mb-1">Story / Content:</label>
                    <textarea
                      name="story"
                      rows={4}
                      defaultValue={editingCampaign.story}
                      className="w-full rounded-xl border p-2 text-xs leading-relaxed"
                    />
                  </div>

                  <div className="pt-2 flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingCampaign(null)}
                      className="rounded-xl px-4 py-2 text-xs font-bold text-gray-700 bg-gray-100 hover:bg-gray-200 cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="rounded-xl bg-saffron px-5 py-2 text-xs font-bold text-white hover:bg-saffron-dark cursor-pointer transition"
                    >
                      Save Changes
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ==================== SPECIAL DAY CELEBRATIONS TAB ==================== */}
      {activeTab === "celebrations" && (
        <div className="space-y-6">
          {/* Top 4 KPI Cards */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-2xl bg-white p-4 ring-1 ring-teal-900/10">
              <p className="text-xs font-bold uppercase tracking-wider text-teal-900/60">Total Celebrations</p>
              <p className="mt-2 font-display text-2xl sm:text-3xl font-bold text-teal-950">{celebCounts.total}</p>
              <p className="mt-1 text-[11px] text-teal-900/70">Sponsored special feasts</p>
            </div>
            <div className="rounded-2xl bg-white p-4 ring-1 ring-teal-900/10">
              <p className="text-xs font-bold uppercase tracking-wider text-teal-900/60">Scheduled Today</p>
              <p className="mt-2 font-display text-2xl sm:text-3xl font-bold text-teal-950">{celebCounts.todayCount}</p>
              <p className="mt-1 text-[11px] text-teal-900/70">Celebrations today</p>
            </div>
            <div className="rounded-2xl bg-white p-4 ring-1 ring-teal-900/10">
              <p className="text-xs font-bold uppercase tracking-wider text-teal-900/60">Upcoming Confirmed</p>
              <p className="mt-2 font-display text-2xl sm:text-3xl font-bold text-teal-950">{celebCounts.confirmedCount}</p>
              <p className="mt-1 text-[11px] text-teal-900/70">Ready for kitchen prep</p>
            </div>
            <div className="rounded-2xl bg-white p-4 ring-1 ring-teal-900/10">
              <p className="text-xs font-bold uppercase tracking-wider text-teal-900/60">Total Seva Value</p>
              <p className="mt-2 font-display text-2xl sm:text-3xl font-bold text-teal-950">{formatINR(celebCounts.totalAmount)}</p>
              <p className="mt-1 text-[11px] text-teal-900/70">Direct feast sponsorships</p>
            </div>
          </div>

          {/* Search, Filter & Walk-in Action Bar */}
          <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-teal-900/10 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="flex-1 relative">
              <input
                type="text"
                value={celebSearch}
                onChange={(e) => setCelebSearch(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") void loadCelebrations(celebSearch, celebStatus, celebOccasion);
                }}
                placeholder="Search celebrations by celebrant name, donor, mobile, or reference..."
                className="w-full rounded-xl border border-teal-900/15 pl-3.5 pr-8 py-2 text-xs sm:text-sm text-teal-950 focus:border-teal-900 focus:outline-none"
              />
              {celebSearch && (
                <button
                  type="button"
                  onClick={() => {
                    setCelebSearch("");
                    void loadCelebrations("", celebStatus, celebOccasion);
                  }}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-teal-900/40 hover:text-teal-900 font-bold p-1"
                  title="Clear search"
                >
                  ✕
                </button>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={celebStatus}
                onChange={(e) => {
                  const val = e.target.value;
                  setCelebStatus(val);
                  void loadCelebrations(celebSearch, val, celebOccasion);
                }}
                className="rounded-xl border border-teal-900/15 px-3 py-2 text-xs font-bold text-teal-950 bg-white"
              >
                <option value="all">All Statuses</option>
                <option value="CONFIRMED">CONFIRMED</option>
                <option value="FOOD_PREPARED">FOOD PREPARED</option>
                <option value="CELEBRATED">CELEBRATED</option>
                <option value="PHOTOS_SENT">PHOTOS SENT</option>
                <option value="PENDING">PENDING</option>
                <option value="CANCELLED">CANCELLED</option>
              </select>

              <select
                value={celebOccasion}
                onChange={(e) => {
                  const val = e.target.value;
                  setCelebOccasion(val);
                  void loadCelebrations(celebSearch, celebStatus, val);
                }}
                className="rounded-xl border border-teal-900/15 px-3 py-2 text-xs font-bold text-teal-950 bg-white"
              >
                <option value="all">All Occasions</option>
                <option value="Birthday">Birthday</option>
                <option value="Wedding Anniversary">Anniversary</option>
                <option value="Memorial">Memorial</option>
                <option value="Milestone">Milestone</option>
                <option value="Festival">Festival</option>
              </select>

              <button
                type="button"
                onClick={() => void loadCelebrations(celebSearch, celebStatus, celebOccasion)}
                className="rounded-xl bg-teal-950 px-4 py-2 text-xs font-bold text-white hover:bg-teal-900 transition"
              >
                Filter
              </button>

              <button
                type="button"
                onClick={() => setNewCelebModalOpen(true)}
                className="rounded-xl bg-saffron px-4 py-2 text-xs font-bold text-white hover:bg-saffron-dark transition shadow-sm whitespace-nowrap"
              >
                + New Celebration Booking
              </button>
            </div>
          </div>

          {/* Celebrations Table */}
          <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-teal-900/10">
            <h3 className="font-display text-base font-bold text-teal-900 mb-3">Celebration Bookings &amp; Kitchen Schedule</h3>
            {celebLoading ? (
              <p className="text-xs font-semibold text-teal-900/60 py-4">Filtering celebrations...</p>
            ) : celebrations.length === 0 ? (
              <p className="text-xs text-teal-900/60 py-6 text-center">No celebration bookings match this filter.</p>
            ) : (
              <>
                {/* Desktop View: Wide Data Table */}
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-teal-900/10 text-teal-900/70 font-semibold">
                        <th className="py-2.5">Date &amp; Ref</th>
                        <th className="py-2.5">Celebrant &amp; Occasion</th>
                        <th className="py-2.5">Package &amp; Amount</th>
                        <th className="py-2.5">Attendance Mode</th>
                        <th className="py-2.5">Donor / WhatsApp</th>
                        <th className="py-2.5">Status</th>
                        <th className="py-2.5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-teal-900/5">
                      {celebrations.map((c) => (
                        <tr key={c.id} className="hover:bg-cream/40">
                          <td className="py-3">
                            <span className="font-bold text-teal-950 block">{c.celebrationDate}</span>
                            <div className="flex items-center gap-1 font-mono text-[10px] text-teal-900/60">
                              <span>{c.reference}</span>
                              <button
                                type="button"
                                onClick={() => copyToClipboard(`celeb-ref-${c.id}`, c.reference)}
                                className="hover:text-teal-900 transition"
                                title="Copy booking reference"
                              >
                                {copiedKey === `celeb-ref-${c.id}` ? "✓" : "📋"}
                              </button>
                            </div>
                          </td>
                          <td className="py-3">
                            <span className="font-bold text-teal-950 block">{c.celebrantName}</span>
                            <div className="flex flex-wrap items-center gap-1 mt-0.5">
                              <span className="rounded bg-gold/20 px-1.5 py-0.5 text-[10px] font-bold text-teal-950 inline-block">
                                {c.occasion}
                              </span>
                              {c.wishVideoUrl ? (
                                <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-800 inline-block">
                                  🎥 Wish Video Attached
                                </span>
                              ) : (
                                <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800 inline-block">
                                  ⏳ Wish Video Pending
                                </span>
                              )}
                            </div>
                            {c.blessingMessage && (
                              <p className="text-[10px] text-teal-950/60 mt-0.5 max-w-xs truncate italic">
                                &ldquo;{c.blessingMessage}&rdquo;
                              </p>
                            )}
                          </td>
                          <td className="py-3">
                            <span className="font-bold text-teal-900 block">{formatINR(c.amount)}</span>
                            <span className="text-[11px] text-teal-950/70">{c.packageName}</span>
                          </td>
                          <td className="py-3">
                            <span className="font-semibold text-teal-950 block">
                              {c.visitMode === "in_person" ? "In-Person Visit" : "Remote Seva"}
                            </span>
                            {c.visitMode === "in_person" && (
                              <span className="text-[10px] text-teal-950/60">
                                {c.timeSlot === "morning" ? "Morning (11:30 AM)" : c.timeSlot === "evening" ? "Evening (4:30 PM)" : c.timeSlot} &bull; {c.guestCount} guests
                              </span>
                            )}
                          </td>
                          <td className="py-3">
                            <span className="font-bold text-teal-950 block">{c.donorName}</span>
                            <div className="flex items-center gap-1.5 mt-0.5">
                              <a
                                href={`https://wa.me/91${c.donorPhone.replace(/\D/g, "").slice(-10)}?text=${encodeURIComponent(`Namaste ${c.donorName}! Regarding your celebration booking for ${c.celebrantName} at Janaseva Ashrama on ${c.celebrationDate}...`)}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="font-mono text-[11px] text-emerald-700 hover:underline inline-flex items-center gap-1 font-bold"
                              >
                                <span>💬 {c.donorPhone}</span>
                              </a>
                              <button
                                type="button"
                                onClick={() => copyToClipboard(`celeb-phone-${c.id}`, c.donorPhone)}
                                className="text-[10px] text-teal-900/50 hover:text-teal-900 transition"
                                title="Copy mobile number"
                              >
                                {copiedKey === `celeb-phone-${c.id}` ? "✓" : "📋"}
                              </button>
                            </div>
                          </td>
                          <td className="py-3">
                            <select
                              value={c.celebrationStatus}
                              onChange={(e) => updateCelebrationStatus(c.id, e.target.value)}
                              className="rounded-lg border border-teal-900/15 bg-cream px-2 py-1 text-[11px] font-bold text-teal-950"
                            >
                              <option value="PENDING">PENDING</option>
                              <option value="CONFIRMED">CONFIRMED</option>
                              <option value="FOOD_PREPARED">FOOD PREPARED</option>
                              <option value="CELEBRATED">CELEBRATED</option>
                              <option value="PHOTOS_SENT">PHOTOS SENT</option>
                              <option value="CANCELLED">CANCELLED</option>
                            </select>
                          </td>
                          <td className="py-3 text-right space-x-1">
                            <button
                              type="button"
                              onClick={() => setProofModalCeleb(c)}
                              className="rounded-lg bg-teal-900 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-teal-800 transition"
                            >
                              {c.photoProofUrl ? "View/Edit Proof" : "Attach Proof"}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Mobile View: High-Legibility Touch Cards */}
                <div className="md:hidden space-y-3">
                  {celebrations.map((c) => (
                    <div
                      key={c.id}
                      className="rounded-2xl border border-teal-900/10 bg-white p-3.5 shadow-2xs space-y-2.5 transition"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <span className="font-bold text-teal-950 text-sm block truncate">{c.celebrantName}</span>
                          <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
                            <span className="rounded bg-gold/20 px-1.5 py-0.5 text-[10px] font-bold text-teal-950">
                              {c.occasion}
                            </span>
                            <span className="text-[11px] text-teal-900/60 font-semibold">
                              📅 {c.celebrationDate}
                            </span>
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <span className="font-bold text-teal-900 text-sm block">{formatINR(c.amount)}</span>
                          <span className="text-[10px] text-teal-950/60 block">{c.packageName}</span>
                        </div>
                      </div>

                      <div className="text-xs text-teal-950/70 border-t border-teal-900/5 pt-2 space-y-1">
                        <div className="flex items-center justify-between">
                          <span>Donor: <strong className="text-teal-950">{c.donorName}</strong></span>
                          {c.donorPhone && (
                            <div className="flex items-center gap-1.5">
                              <a
                                href={`https://wa.me/91${c.donorPhone.replace(/\D/g, "").slice(-10)}?text=${encodeURIComponent(`Namaste ${c.donorName}! Regarding your celebration booking for ${c.celebrantName} at Janaseva Ashrama on ${c.celebrationDate}...`)}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="font-mono text-[11px] text-emerald-700 hover:underline inline-flex items-center gap-1 font-bold"
                              >
                                <span>💬 WhatsApp</span>
                              </a>
                              <button
                                type="button"
                                onClick={() => copyToClipboard(`m-celeb-phone-${c.id}`, c.donorPhone)}
                                className="text-[10px] text-teal-900/50 hover:text-teal-900 transition"
                                title="Copy mobile number"
                              >
                                {copiedKey === `m-celeb-phone-${c.id}` ? "✓" : "📋"}
                              </button>
                            </div>
                          )}
                        </div>
                        {c.visitMode === "in_person" && (
                          <div className="text-[11px] text-teal-900/70">
                            🏛️ In-Person · {c.timeSlot === "morning" ? "Morning (11:30 AM)" : c.timeSlot === "evening" ? "Evening (4:30 PM)" : c.timeSlot} · {c.guestCount} guests
                          </div>
                        )}
                        {c.blessingMessage && (
                          <p className="text-[11px] italic text-teal-900/70 truncate">&ldquo;{c.blessingMessage}&rdquo;</p>
                        )}
                      </div>

                      <div className="flex items-center justify-between gap-2 border-t border-teal-900/5 pt-2">
                        <select
                          value={c.celebrationStatus}
                          onChange={(e) => updateCelebrationStatus(c.id, e.target.value)}
                          className="rounded-lg border border-teal-900/15 bg-cream px-2 py-1 text-xs font-bold text-teal-950"
                        >
                          <option value="PENDING">PENDING</option>
                          <option value="CONFIRMED">CONFIRMED</option>
                          <option value="FOOD_PREPARED">FOOD PREPARED</option>
                          <option value="CELEBRATED">CELEBRATED</option>
                          <option value="PHOTOS_SENT">PHOTOS SENT</option>
                          <option value="CANCELLED">CANCELLED</option>
                        </select>
                        <button
                          type="button"
                          onClick={() => setProofModalCeleb(c)}
                          className="rounded-lg bg-teal-900 px-3 py-1 text-xs font-bold text-white hover:bg-teal-800 transition cursor-pointer"
                        >
                          {c.photoProofUrl ? "Proof Attached ✓" : "+ Attach Proof"}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* New Walk-In Celebration Modal */}
          {newCelebModalOpen && (
            <div className="fixed inset-0 z-[100] flex flex-col justify-end sm:justify-center sm:items-center p-0 sm:p-4 bg-teal-950/70 backdrop-blur-xs animate-fadeIn">
              <div className="w-full max-w-lg rounded-t-3xl sm:rounded-3xl bg-white p-5 sm:p-6 shadow-2xl ring-1 ring-teal-900/10 max-h-[92vh] overflow-y-auto">
                <div className="sm:hidden mx-auto w-12 h-1.5 rounded-full bg-teal-900/20 mb-3 shrink-0" />
                <div className="flex items-center justify-between border-b border-teal-900/10 pb-3">
                  <div>
                    <h3 className="font-display text-lg font-bold text-teal-950">
                      Record Walk-In / Phone Celebration Booking
                    </h3>
                    <p className="text-xs text-teal-900/60">
                      Adds an offline celebration directly to the Ashrama schedule.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setNewCelebModalOpen(false)}
                    className="rounded-lg bg-cream px-2.5 py-1 text-xs font-bold text-teal-950 hover:bg-sand"
                  >
                    Close
                  </button>
                </div>

                <form onSubmit={handleCreateWalkInCelebration} className="mt-4 space-y-3.5">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-bold text-teal-900/70 mb-1">Celebrant Name *</label>
                      <input
                        type="text"
                        name="celebrantName"
                        required
                        placeholder="e.g. Master Anish (Letters only)"
                        onInput={(e) => {
                          e.currentTarget.value = e.currentTarget.value.replace(/[^a-zA-Z\s.'-]/g, "");
                        }}
                        className="w-full rounded-xl border border-teal-900/15 px-3 py-2 text-xs font-semibold"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-teal-900/70 mb-1">Occasion</label>
                      <select
                        name="occasion"
                        className="w-full rounded-xl border border-teal-900/15 px-3 py-2 text-xs font-semibold bg-white"
                      >
                        <option value="Birthday">Birthday</option>
                        <option value="Wedding Anniversary">Wedding Anniversary</option>
                        <option value="Memorial (Shraddha)">Memorial (Shraddha)</option>
                        <option value="Academic Milestone">Academic Milestone</option>
                        <option value="Festival Seva">Festival Seva</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-bold text-teal-900/70 mb-1">Celebration Date *</label>
                      <input
                        type="date"
                        name="celebrationDate"
                        required
                        className="w-full rounded-xl border border-teal-900/15 px-3 py-2 text-xs font-semibold"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-teal-900/70 mb-1">Package Name</label>
                      <select
                        name="packageName"
                        className="w-full rounded-xl border border-teal-900/15 px-3 py-2 text-xs font-semibold bg-white"
                      >
                        <option value="Festive Special Lunch with Payasam">Festive Special Lunch (₹3,500)</option>
                        <option value="Grand Birthday Feast & Cake Cutting">Grand Birthday Feast &amp; Cake (₹5,500)</option>
                        <option value="Evening Celebration & Fruit Basket">Evening Snacks &amp; Fruits (₹2,500)</option>
                        <option value="Morning Energy Breakfast">Morning Energy Breakfast (₹1,500)</option>
                        <option value="Grand Full-Day Nourishment & Care">Full-Day Ashrama Care (₹8,500)</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-bold text-teal-900/70 mb-1">Amount (INR) *</label>
                      <input
                        type="number"
                        name="amount"
                        defaultValue={3500}
                        required
                        className="w-full rounded-xl border border-teal-900/15 px-3 py-2 text-xs font-bold text-teal-950"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-teal-900/70 mb-1">Attendance Mode</label>
                      <select
                        name="visitMode"
                        className="w-full rounded-xl border border-teal-900/15 px-3 py-2 text-xs font-semibold bg-white"
                      >
                        <option value="in_person">In-Person Visit</option>
                        <option value="remote">Remote Seva (Receive Photos)</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-bold text-teal-900/70 mb-1">Time Slot</label>
                      <select
                        name="timeSlot"
                        className="w-full rounded-xl border border-teal-900/15 px-3 py-2 text-xs bg-white"
                      >
                        <option value="morning">Morning (11:30 AM - 1:00 PM)</option>
                        <option value="evening">Evening (4:30 PM - 8:00 PM)</option>
                        <option value="full_day">Full Day Attendance</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-teal-900/70 mb-1">Family Members Attending</label>
                      <select
                        name="guestCount"
                        className="w-full rounded-xl border border-teal-900/15 px-3 py-2 text-xs bg-white"
                      >
                        <option value="1-2">1 to 2 persons</option>
                        <option value="2-4">2 to 4 family members</option>
                        <option value="5-10">5 to 10 persons</option>
                        <option value="10+">10+ persons</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-bold text-teal-900/70 mb-1">Donor Name *</label>
                      <input
                        type="text"
                        name="donorName"
                        required
                        placeholder="Contact person (Letters only)"
                        onInput={(e) => {
                          e.currentTarget.value = e.currentTarget.value.replace(/[^a-zA-Z\s.'-]/g, "");
                        }}
                        className="w-full rounded-xl border border-teal-900/15 px-3 py-2 text-xs font-semibold"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-teal-900/70 mb-1">Donor WhatsApp Phone *</label>
                      <input
                        type="tel"
                        name="donorPhone"
                        required
                        inputMode="numeric"
                        maxLength={15}
                        placeholder="10-digit mobile"
                        onInput={(e) => {
                          e.currentTarget.value = e.currentTarget.value.replace(/[^0-9]/g, "");
                        }}
                        className="w-full rounded-xl border border-teal-900/15 px-3 py-2 text-xs font-semibold"
                      />
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-bold text-teal-900/70 mb-1">Donor Email</label>
                      <input
                        type="email"
                        name="donorEmail"
                        placeholder="For 80G receipt"
                        className="w-full rounded-xl border border-teal-900/15 px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-teal-900/70 mb-1">Donor PAN</label>
                      <input
                        type="text"
                        name="donorPan"
                        maxLength={10}
                        placeholder="Optional"
                        onInput={(e) => {
                          e.currentTarget.value = e.currentTarget.value.toUpperCase().replace(/[^A-Z0-9]/g, "");
                        }}
                        className="w-full rounded-xl border border-teal-900/15 px-3 py-2 text-xs uppercase font-mono"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-teal-900/70 mb-1">Staff Notes / Message</label>
                    <input
                      type="text"
                      name="staffNotes"
                      placeholder="e.g. Bringing eggless chocolate cake. Wants to serve payasam."
                      className="w-full rounded-xl border border-teal-900/15 px-3 py-1.5 text-xs"
                    />
                  </div>

                  <div className="pt-2 flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setNewCelebModalOpen(false)}
                      className="rounded-xl border border-teal-900/20 px-4 py-2 text-xs font-bold text-teal-900 hover:bg-cream"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="rounded-xl bg-saffron px-5 py-2 text-xs font-bold text-white hover:bg-saffron-dark transition"
                    >
                      Save Celebration Booking
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Attach / View Proof Modal */}
          {proofModalCeleb && (
            <div className="fixed inset-0 z-[100] flex flex-col justify-end sm:justify-center sm:items-center p-0 sm:p-4 bg-teal-950/70 backdrop-blur-xs animate-fadeIn">
              <div className="w-full max-w-lg rounded-t-3xl sm:rounded-3xl bg-white p-5 sm:p-6 shadow-2xl ring-1 ring-teal-900/10 max-h-[92vh] overflow-y-auto">
                <div className="sm:hidden mx-auto w-12 h-1.5 rounded-full bg-teal-900/20 mb-3 shrink-0" />
                <div className="flex items-center justify-between border-b border-teal-900/10 pb-3">
                  <div>
                    <h3 className="font-display text-lg font-bold text-teal-950">
                      Attach Celebration Proof: {proofModalCeleb.celebrantName}
                    </h3>
                    <p className="text-xs text-teal-900/60 font-mono">
                      Ref: {proofModalCeleb.reference} &bull; Date: {proofModalCeleb.celebrationDate}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setProofModalCeleb(null)}
                    className="rounded-lg bg-cream px-2.5 py-1 text-xs font-bold text-teal-950 hover:bg-sand"
                  >
                    Close
                  </button>
                </div>

                <form onSubmit={handleSaveProof} className="mt-4 space-y-3.5">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-xs font-bold text-teal-900/70">Photo Proof URL:</label>
                      <label className="cursor-pointer text-[11px] font-bold text-teal-800 hover:text-saffron transition underline">
                        <span>📁 Upload Photo</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={async (e) => {
                            const f = e.target.files?.[0];
                            if (f) {
                              const url = await handleFileUpload(f, "celebrations");
                              if (url) setProofModalCeleb({ ...proofModalCeleb, photoProofUrl: url });
                            }
                          }}
                        />
                      </label>
                    </div>
                    <input
                      type="text"
                      name="photoProofUrl"
                      value={proofModalCeleb.photoProofUrl || ""}
                      onChange={(e) => setProofModalCeleb({ ...proofModalCeleb, photoProofUrl: e.target.value })}
                      placeholder="e.g. /uploads/celebrations/cake.jpg"
                      className="w-full rounded-xl border border-teal-900/15 px-3 py-2 text-xs font-mono"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-xs font-bold text-teal-900/70">Video Proof URL:</label>
                      <label className="cursor-pointer text-[11px] font-bold text-teal-800 hover:text-saffron transition underline">
                        <span>📁 Upload Video</span>
                        <input
                          type="file"
                          accept="video/mp4,video/webm"
                          className="hidden"
                          onChange={async (e) => {
                            const f = e.target.files?.[0];
                            if (f) {
                              const url = await handleFileUpload(f, "celebrations");
                              if (url) setProofModalCeleb({ ...proofModalCeleb, videoProofUrl: url });
                            }
                          }}
                        />
                      </label>
                    </div>
                    <input
                      type="text"
                      name="videoProofUrl"
                      value={proofModalCeleb.videoProofUrl || ""}
                      onChange={(e) => setProofModalCeleb({ ...proofModalCeleb, videoProofUrl: e.target.value })}
                      placeholder="e.g. /uploads/celebrations/ashrama_video.mp4"
                      className="w-full rounded-xl border border-teal-900/15 px-3 py-2 text-xs font-mono"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-xs font-bold text-teal-900/70">
                        Personalized Child Wish Video URL (Delivered to Donor):
                      </label>
                      <label className="cursor-pointer text-[11px] font-bold text-teal-800 hover:text-saffron transition underline">
                        <span>📁 Upload Wish Video</span>
                        <input
                          type="file"
                          accept="video/mp4,video/webm"
                          className="hidden"
                          onChange={async (e) => {
                            const f = e.target.files?.[0];
                            if (f) {
                              const url = await handleFileUpload(f, "celebrations");
                              if (url) setProofModalCeleb({ ...proofModalCeleb, wishVideoUrl: url });
                            }
                          }}
                        />
                      </label>
                    </div>
                    <input
                      type="text"
                      name="wishVideoUrl"
                      value={proofModalCeleb.wishVideoUrl || ""}
                      onChange={(e) => setProofModalCeleb({ ...proofModalCeleb, wishVideoUrl: e.target.value })}
                      placeholder="e.g. /uploads/celebrations/greeting_video.mp4"
                      className="w-full rounded-xl border border-teal-900/15 px-3 py-2 text-xs font-mono"
                    />
                    <p className="mt-0.5 text-[11px] text-teal-900/60">
                      Link or uploaded video greeting recorded by the 25 children for this celebrant.
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-teal-900/70 mb-1">Staff Note on Celebration:</label>
                    <textarea
                      name="staffNotes"
                      defaultValue={proofModalCeleb.staffNotes || ""}
                      rows={2}
                      placeholder="e.g. Cake cut at 5:00 PM with all children. Payasam distributed."
                      className="w-full rounded-xl border border-teal-900/15 px-3 py-1.5 text-xs"
                    />
                  </div>

                  {proofModalCeleb.photoProofUrl && (
                    <div className="rounded-xl overflow-hidden border border-teal-900/10 max-h-40">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={proofModalCeleb.photoProofUrl} alt="Proof preview" className="w-full h-full object-cover" />
                    </div>
                  )}

                  <div className="pt-2 flex flex-wrap justify-between items-center gap-2">
                    <div className="flex flex-wrap gap-2">
                      <a
                        href={`https://wa.me/91${proofModalCeleb.donorPhone.replace(/\D/g, "").slice(-10)}?text=${encodeURIComponent(`Namaste ${proofModalCeleb.donorName}! Here are the photos & video blessings from today's celebration for ${proofModalCeleb.celebrantName} at Janaseva Ashrama! Thank you for nourishing 25 children.`)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-xl bg-emerald-600 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-700 transition"
                      >
                        WhatsApp Photos
                      </a>

                      {proofModalCeleb.wishVideoUrl && (
                        <a
                          href={`https://wa.me/91${proofModalCeleb.donorPhone.replace(/\D/g, "").slice(-10)}?text=${encodeURIComponent(`Namaste ${proofModalCeleb.donorName}! Here is the heartfelt Wish Video recorded by the children of Janaseva Ashrama for ${proofModalCeleb.celebrantName}! Watch here: ${proofModalCeleb.wishVideoUrl} Wishing you joy and blessings!`)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="rounded-xl bg-teal-900 px-3 py-2 text-xs font-bold text-white hover:bg-teal-800 transition"
                        >
                          WhatsApp Wish Video
                        </a>
                      )}
                    </div>

                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setProofModalCeleb(null)}
                        className="rounded-xl border border-teal-900/20 px-3 py-2 text-xs font-bold text-teal-900"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="rounded-xl bg-saffron px-4 py-2 text-xs font-bold text-white hover:bg-saffron-dark transition"
                      >
                        Save Proof &amp; Mark Celebrated
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ==================== 3. WEBSITE CUSTOMIZE & TODAY MEALS TAB ==================== */}
      {activeTab === "content" && (
        <div className="space-y-6 pb-20 sm:pb-0">
          {/* Subtab Navigator — shown only in Website Customize (hidden in standalone Today Meals view) */}
          {contentSubtab !== "meals" && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-3 rounded-2xl ring-1 ring-teal-900/10 shadow-2xs">
              <div className="flex overflow-x-auto no-scrollbar scrollbar-none gap-1.5 py-1 -mx-1 px-1 sm:mx-0 sm:px-0 sm:flex-wrap">
                {[
                  { id: "hero", label: "🌟 Hero & Video" },
                  { id: "shagun", label: "🪙 Divine Shagun & Daily Seva" },
                  { id: "celebrations", label: "🎂 Celebrations & Video" },
                  { id: "wishes", label: "🎬 Blessing Videos Showcase" },
                  { id: "tiers", label: "🏷️ 5 Official Support Tiers" },
                  { id: "chapters", label: "🎞️ Documentary Chapters" },
                  { id: "community", label: "🤝 Activities & Volunteers" },
                  { id: "trust", label: "🛡️ Bank Details & Official Reg" },
                  { id: "quotes", label: "💬 Caregiver Voices & Quotes" },
                  { id: "faqs", label: "❓ FAQs Manager" },
                  { id: "about_contact", label: "🏛️ Mission & Contact Info" },
                  { id: "metrics", label: "📊 Key Impact Numbers & Metrics" },
                ].map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setContentSubtab(st.id as any)}
                    className={`shrink-0 whitespace-nowrap rounded-xl px-3 py-1.5 text-xs font-bold transition cursor-pointer active:scale-95 ${
                      contentSubtab === st.id
                        ? "bg-teal-950 text-white shadow-xs"
                        : "bg-cream/40 text-teal-950/70 hover:bg-cream border border-teal-900/10"
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                disabled={contentSaving || !contentForm}
                onClick={() => void handleSaveContent()}
                className="inline-flex shrink-0 rounded-xl bg-saffron px-3.5 py-2 text-xs font-bold text-white shadow-xs hover:bg-saffron-dark transition disabled:opacity-50 cursor-pointer active:scale-95"
              >
                {contentSaving ? "Saving..." : "💾 Save Changes"}
              </button>
            </div>
          )}

          {contentLoading || !contentForm ? (
            <p className="text-sm font-semibold text-teal-900/70">Loading website content...</p>
          ) : (
            <form onSubmit={handleSaveContent} className="space-y-6">
              {/* SUBTAB 1: HERO COPY */}
              {contentSubtab === "hero" && (
                <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-teal-900/10 space-y-4">
                  <div>
                    <h3 className="font-display text-base font-bold text-teal-900">
                      Hero Section Copy & Calls-To-Action
                    </h3>
                    <p className="text-xs text-teal-950/60">
                      Directly controls the main opening headline and buttons shown to all visitors.
                    </p>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-bold text-teal-900/70 mb-1">
                        Main Hero Headline:
                      </label>
                      <input
                        type="text"
                        required
                        value={contentForm.heroHeadline || ""}
                        onChange={(e) => setContentForm({ ...contentForm, heroHeadline: e.target.value })}
                        className="w-full rounded-xl border border-teal-900/15 px-3.5 py-2.5 text-sm font-bold text-teal-950"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-xs font-bold text-teal-900/70 mb-1">
                        Supporting Subtitle / Paragraph:
                      </label>
                      <textarea
                        rows={2}
                        value={contentForm.heroSubheadline || ""}
                        onChange={(e) => setContentForm({ ...contentForm, heroSubheadline: e.target.value })}
                        className="w-full rounded-xl border border-teal-900/15 px-3.5 py-2.5 text-xs text-teal-950"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-teal-900/70 mb-1">
                        Primary Button Text (Make an Impact):
                      </label>
                      <input
                        type="text"
                        value={contentForm.heroPrimaryCta || ""}
                        onChange={(e) => setContentForm({ ...contentForm, heroPrimaryCta: e.target.value })}
                        className="w-full rounded-xl border border-teal-900/15 px-3 py-2 text-xs font-semibold text-teal-950"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-teal-900/70 mb-1">
                        Secondary Button Text (See Today):
                      </label>
                      <input
                        type="text"
                        value={contentForm.heroSecondaryCta || ""}
                        onChange={(e) => setContentForm({ ...contentForm, heroSecondaryCta: e.target.value })}
                        className="w-full rounded-xl border border-teal-900/15 px-3 py-2 text-xs font-semibold text-teal-950"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* SUBTAB: SHAGUN & DAILY SEVA AMOUNTS */}
              {contentSubtab === "shagun" && (
                <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-teal-900/10 space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-teal-900/10 pb-3">
                    <div>
                      <h3 className="font-display text-base font-bold text-teal-900">
                        🪙 Divine Shagun &amp; Quick Seva Amounts (₹11 to ₹5,001)
                      </h3>
                      <p className="text-xs text-teal-950/60">
                        Controls the fast giving presets and micro-donation options (Milk ₹11, Fruits ₹21, Breakfast ₹51, Punya Meal ₹101, etc.).
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleAddShagunTier}
                      className="rounded-xl bg-teal-900 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-teal-800 transition cursor-pointer shrink-0"
                    >
                      + Add Seva Tier
                    </button>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {(contentForm.shagunTiers || []).map((st: any, idx: number) => (
                      <div
                        key={idx}
                        className={`rounded-2xl border p-3.5 space-y-2.5 transition ${
                          st.isPopular
                            ? "bg-amber-50/70 border-amber-300 ring-1 ring-amber-300"
                            : "bg-cream/30 border-teal-900/10"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-xs font-bold text-teal-900 flex items-center gap-1.5">
                            <span className="text-base">{st.icon || "✨"}</span>
                            <span>Preset #{idx + 1}</span>
                          </span>
                          <div className="flex items-center gap-2">
                            <label className="flex items-center gap-1 text-[10px] font-bold text-teal-950 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={!!st.isPopular}
                                onChange={(e) => handleUpdateShagunTier(idx, { isPopular: e.target.checked })}
                                className="rounded text-saffron"
                              />
                              <span>Popular</span>
                            </label>
                            <button
                              type="button"
                              onClick={() => handleDeleteShagunTier(idx)}
                              className="text-[11px] font-bold text-red-600 hover:text-red-800 transition"
                            >
                              ✕
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="block text-[10px] font-bold text-teal-900/70 mb-0.5">Amount (₹)</label>
                            <input
                              type="number"
                              value={st.amount || ""}
                              onChange={(e) => handleUpdateShagunTier(idx, { amount: parseInt(e.target.value, 10) || 0 })}
                              className="w-full rounded-xl border border-teal-900/15 bg-white px-2.5 py-1 text-xs font-black text-teal-950"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-bold text-teal-900/70 mb-0.5">Icon Emoji</label>
                            <input
                              type="text"
                              value={st.icon || ""}
                              onChange={(e) => handleUpdateShagunTier(idx, { icon: e.target.value })}
                              className="w-full rounded-xl border border-teal-900/15 bg-white px-2.5 py-1 text-xs font-bold text-center"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-[10px] font-bold text-teal-900/70 mb-0.5">Tier Title (English)</label>
                          <input
                            type="text"
                            value={st.name || ""}
                            onChange={(e) => handleUpdateShagunTier(idx, { name: e.target.value })}
                            className="w-full rounded-xl border border-teal-900/15 bg-white px-2.5 py-1 text-xs font-bold text-teal-950"
                          />
                        </div>

                        <div>
                          <label className="block text-[10px] font-bold text-teal-900/70 mb-0.5">Kannada Text</label>
                          <input
                            type="text"
                            value={st.kannada || ""}
                            onChange={(e) => handleUpdateShagunTier(idx, { kannada: e.target.value })}
                            className="w-full rounded-xl border border-teal-900/15 bg-white px-2.5 py-1 text-xs font-bold text-teal-900"
                          />
                        </div>

                        <div>
                          <label className="block text-[10px] font-bold text-teal-900/70 mb-0.5">Impact Meaning</label>
                          <input
                            type="text"
                            value={st.meaning || ""}
                            onChange={(e) => handleUpdateShagunTier(idx, { meaning: e.target.value })}
                            className="w-full rounded-xl border border-teal-900/15 bg-white px-2.5 py-1 text-[11px] text-teal-950/80"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* SUBTAB: CELEBRATION PACKAGES & WHATSAPP VIDEO COST */}
              {contentSubtab === "celebrations" && (
                <div className="space-y-6">
                  {/* WhatsApp Video Blessing & Call Fee Card */}
                  <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-teal-900/10 space-y-4">
                    <div className="border-b border-teal-900/10 pb-3">
                      <div className="inline-flex items-center gap-2 rounded-md bg-emerald-500/15 px-2.5 py-1 text-xs font-bold text-emerald-800 uppercase tracking-wider mb-1">
                        <span>📱 WhatsApp Video Blessing &amp; Live Video Call Settings</span>
                      </div>
                      <h3 className="font-display text-base font-bold text-teal-900">
                        WhatsApp Blessing Delivery &amp; Pricing Configuration
                      </h3>
                      <p className="text-xs text-teal-950/60">
                        Configure the exact cost (₹0 for Free or custom fee) and wording for personal celebration video songs recorded by the 25 boys.
                      </p>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="block text-xs font-bold text-teal-900/80 mb-1">
                          WhatsApp Video Blessing Cost (₹):
                        </label>
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            min="0"
                            value={contentForm.celebrationVideoCost ?? 0}
                            onChange={(e) => setContentForm({ ...contentForm, celebrationVideoCost: parseInt(e.target.value, 10) || 0 })}
                            className="w-full rounded-xl border border-teal-900/15 px-3 py-2 text-xs font-black text-teal-950"
                          />
                          <span className="text-[11px] font-bold text-emerald-700 shrink-0">
                            {(contentForm.celebrationVideoCost === 0 || !contentForm.celebrationVideoCost) ? "✓ Free Included" : "Custom Fee"}
                          </span>
                        </div>
                        <p className="text-[10px] text-teal-950/60 mt-1">Enter 0 to mark as &ldquo;Included Free with Every Feast Booking&rdquo;.</p>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-teal-900/80 mb-1">
                          Live Video Call Option Fee (₹):
                        </label>
                        <input
                          type="number"
                          min="0"
                          value={contentForm.celebrationVideoCallCost ?? 0}
                          onChange={(e) => setContentForm({ ...contentForm, celebrationVideoCallCost: parseInt(e.target.value, 10) || 0 })}
                          className="w-full rounded-xl border border-teal-900/15 px-3 py-2 text-xs font-black text-teal-950"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block text-xs font-bold text-teal-900/80 mb-1">
                          Video Blessing Feature Title:
                        </label>
                        <input
                          type="text"
                          value={contentForm.celebrationVideoHeading || ""}
                          onChange={(e) => setContentForm({ ...contentForm, celebrationVideoHeading: e.target.value })}
                          className="w-full rounded-xl border border-teal-900/15 px-3 py-2 text-xs font-bold text-teal-950"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block text-xs font-bold text-teal-900/80 mb-1">
                          WhatsApp Proof Delivery Note / Description:
                        </label>
                        <textarea
                          rows={2}
                          value={contentForm.celebrationVideoDescription || ""}
                          onChange={(e) => setContentForm({ ...contentForm, celebrationVideoDescription: e.target.value })}
                          className="w-full rounded-xl border border-teal-900/15 px-3 py-2 text-xs text-teal-950"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Celebration Feast Packages List Card */}
                  <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-teal-900/10 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-teal-900/10 pb-3">
                      <div>
                        <h3 className="font-display text-base font-bold text-teal-900">
                          Special Celebration Feast Packages (Birthday &amp; Milestone Sevas)
                        </h3>
                        <p className="text-xs text-teal-950/60">
                          Editable packages shown on /celebrate-birthday, /celebrate-special-day, and homepage trending section.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={handleAddCelebrationPackage}
                        className="rounded-xl bg-teal-900 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-teal-800 transition cursor-pointer shrink-0"
                      >
                        + Add Feast Package
                      </button>
                    </div>

                    <div className="space-y-4">
                      {(contentForm.celebrationPackages || []).map((pkg: any, idx: number) => (
                        <div
                          key={pkg.id || idx}
                          className={`rounded-2xl border p-4 space-y-3 transition ${
                            pkg.highlight
                              ? "bg-amber-50/50 border-amber-300 ring-1 ring-amber-300"
                              : "bg-cream/20 border-teal-900/10"
                          }`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-teal-900/10 pb-2">
                            <div className="flex items-center gap-2">
                              <span className="font-display text-sm font-bold text-teal-900">
                                Package #{idx + 1}: {pkg.name}
                              </span>
                              {pkg.highlight && (
                                <span className="rounded-md bg-saffron px-2 py-0.5 text-[9px] font-bold text-white uppercase">
                                  Popular Choice
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-3">
                              <label className="flex items-center gap-1.5 text-xs font-bold text-teal-950 cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={!!pkg.highlight}
                                  onChange={(e) => handleUpdateCelebrationPackage(idx, { highlight: e.target.checked })}
                                  className="rounded text-saffron"
                                />
                                <span>Featured</span>
                              </label>
                              <button
                                type="button"
                                onClick={() => handleDeleteCelebrationPackage(idx)}
                                className="rounded-lg bg-red-100 px-2.5 py-1 text-xs font-bold text-red-600 hover:bg-red-200 transition"
                              >
                                Delete Package
                              </button>
                            </div>
                          </div>

                          <div className="grid gap-3 sm:grid-cols-3">
                            <div className="sm:col-span-2">
                              <label className="block text-[11px] font-bold text-teal-900/70 mb-1">Package Name</label>
                              <input
                                type="text"
                                value={pkg.name || ""}
                                onChange={(e) => handleUpdateCelebrationPackage(idx, { name: e.target.value })}
                                className="w-full rounded-xl border border-teal-900/15 bg-white px-3 py-1.5 text-xs font-bold text-teal-950"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-bold text-teal-900/70 mb-1">Package Price / Cost (₹)</label>
                              <input
                                type="number"
                                value={pkg.price || ""}
                                onChange={(e) => handleUpdateCelebrationPackage(idx, { price: parseInt(e.target.value, 10) || 0 })}
                                className="w-full rounded-xl border border-teal-900/15 bg-white px-3 py-1.5 text-xs font-black text-saffron-dark"
                              />
                            </div>
                          </div>

                          <div>
                            <label className="block text-[11px] font-bold text-teal-900/70 mb-1">Servings Scope</label>
                            <input
                              type="text"
                              value={pkg.servings || ""}
                              onChange={(e) => handleUpdateCelebrationPackage(idx, { servings: e.target.value })}
                              placeholder="e.g. All 25 resident children"
                              className="w-full rounded-xl border border-teal-900/15 bg-white px-3 py-1.5 text-xs font-medium text-teal-950"
                            />
                          </div>

                          <div>
                            <label className="block text-[11px] font-bold text-teal-900/70 mb-1">
                              Menu Items (Comma-separated or newline-separated):
                            </label>
                            <textarea
                              rows={2}
                              value={Array.isArray(pkg.menu) ? pkg.menu.join(", ") : (pkg.menu || "")}
                              onChange={(e) => {
                                const items = e.target.value.split(/,\s*|\n/).map((s) => s.trim()).filter(Boolean);
                                handleUpdateCelebrationPackage(idx, { menu: items });
                              }}
                              className="w-full rounded-xl border border-teal-900/15 bg-white px-3 py-1.5 text-xs text-teal-950"
                            />
                          </div>

                          <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-teal-950">
                            <label className="flex items-center gap-1.5 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={pkg.videoBlessingIncluded !== false}
                                onChange={(e) => handleUpdateCelebrationPackage(idx, { videoBlessingIncluded: e.target.checked })}
                                className="rounded text-teal-900"
                              />
                              <span>Includes WhatsApp Video Song Blessing</span>
                            </label>
                            <label className="flex items-center gap-1.5 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={pkg.videoCallOptionEnabled !== false}
                                onChange={(e) => handleUpdateCelebrationPackage(idx, { videoCallOptionEnabled: e.target.checked })}
                                className="rounded text-teal-900"
                              />
                              <span>Live Video Call with Boys Option</span>
                            </label>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* SUBTAB: DELIVERED WHATSAPP WISH VIDEOS */}
              {contentSubtab === "wishes" && (
                <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-teal-900/10 space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-teal-900/10 pb-3">
                    <div>
                      <h3 className="font-display text-base font-bold text-teal-900">
                        Delivered WhatsApp Wish Videos Showcase
                      </h3>
                      <p className="text-xs text-teal-950/60">
                        Real celebration recordings of the boys singing &amp; praying sent to donors. Shown in the WhatsApp Proof Carousel on /celebrate-birthday and homepage.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleAddWishVideo}
                      className="rounded-xl bg-teal-900 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-teal-800 transition cursor-pointer shrink-0"
                    >
                      + Register Wish Video
                    </button>
                  </div>

                  <div className="space-y-4">
                    {(contentForm.wishVideos || []).map((wish: any, idx: number) => (
                      <div
                        key={wish.id || idx}
                        className="rounded-2xl border border-teal-900/15 bg-cream/30 p-4 space-y-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-teal-900/10 pb-2">
                          <span className="font-display text-sm font-bold text-teal-900">
                            Video #{idx + 1}: {wish.celebrantName} ({wish.occasion})
                          </span>
                          <button
                            type="button"
                            onClick={() => handleDeleteWishVideo(idx)}
                            className="rounded-lg bg-red-100 px-2.5 py-1 text-xs font-bold text-red-600 hover:bg-red-200 transition"
                          >
                            Delete Video
                          </button>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-3">
                          <div>
                            <label className="block text-[11px] font-bold text-teal-900/70 mb-1">Celebrant Name / Milestone</label>
                            <input
                              type="text"
                              value={wish.celebrantName || ""}
                              onChange={(e) => handleUpdateWishVideo(idx, { celebrantName: e.target.value })}
                              className="w-full rounded-xl border border-teal-900/15 bg-white px-3 py-1.5 text-xs font-bold text-teal-950"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-bold text-teal-900/70 mb-1">Occasion Type</label>
                            <input
                              type="text"
                              value={wish.occasion || ""}
                              onChange={(e) => handleUpdateWishVideo(idx, { occasion: e.target.value })}
                              className="w-full rounded-xl border border-teal-900/15 bg-white px-3 py-1.5 text-xs font-bold text-teal-950"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-bold text-teal-900/70 mb-1">Donor Name &amp; City</label>
                            <input
                              type="text"
                              value={wish.donorName || ""}
                              onChange={(e) => handleUpdateWishVideo(idx, { donorName: e.target.value })}
                              className="w-full rounded-xl border border-teal-900/15 bg-white px-3 py-1.5 text-xs font-medium text-teal-950"
                            />
                          </div>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-3">
                          <div>
                            <label className="block text-[11px] font-bold text-teal-900/70 mb-1">Delivered Tag / Date</label>
                            <input
                              type="text"
                              value={wish.deliveredDate || ""}
                              onChange={(e) => handleUpdateWishVideo(idx, { deliveredDate: e.target.value })}
                              placeholder="Delivered on WhatsApp • 28 Sep"
                              className="w-full rounded-xl border border-teal-900/15 bg-white px-3 py-1.5 text-xs font-medium text-teal-950"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-bold text-teal-900/70 mb-1">Package Sponsoring</label>
                            <input
                              type="text"
                              value={wish.packageTitle || ""}
                              onChange={(e) => handleUpdateWishVideo(idx, { packageTitle: e.target.value })}
                              className="w-full rounded-xl border border-teal-900/15 bg-white px-3 py-1.5 text-xs font-medium text-teal-950"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-bold text-teal-900/70 mb-1">Package Cost (₹)</label>
                            <input
                              type="number"
                              value={wish.packageCost || ""}
                              onChange={(e) => handleUpdateWishVideo(idx, { packageCost: parseInt(e.target.value, 10) || 0 })}
                              className="w-full rounded-xl border border-teal-900/15 bg-white px-3 py-1.5 text-xs font-black text-saffron-dark"
                            />
                          </div>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2">
                          <div>
                            <label className="block text-[11px] font-bold text-teal-900/70 mb-1">Video File URL (.mp4)</label>
                            <div className="flex gap-2">
                              <input
                                type="text"
                                value={wish.videoUrl || ""}
                                onChange={(e) => handleUpdateWishVideo(idx, { videoUrl: e.target.value })}
                                className="flex-1 rounded-xl border border-teal-900/15 bg-white px-3 py-1.5 text-xs font-mono"
                              />
                              <label className="rounded-xl bg-teal-900 px-3 py-1.5 text-[11px] font-bold text-white cursor-pointer hover:bg-teal-800 transition shrink-0 flex items-center">
                                <input
                                  type="file"
                                  accept="video/mp4,video/webm"
                                  className="hidden"
                                  onChange={async (e) => {
                                    const f = e.target.files?.[0];
                                    if (f) {
                                      const u = await handleFileUpload(f, "videos");
                                      if (u) handleUpdateWishVideo(idx, { videoUrl: u });
                                    }
                                  }}
                                />
                                <span>📁 Upload MP4</span>
                              </label>
                            </div>
                          </div>

                          <div>
                            <label className="block text-[11px] font-bold text-teal-900/70 mb-1">Poster Thumbnail URL (.jpg)</label>
                            <div className="flex gap-2">
                              <input
                                type="text"
                                value={wish.thumbnailUrl || ""}
                                onChange={(e) => handleUpdateWishVideo(idx, { thumbnailUrl: e.target.value })}
                                className="flex-1 rounded-xl border border-teal-900/15 bg-white px-3 py-1.5 text-xs font-mono"
                              />
                              <label className="rounded-xl bg-teal-900 px-3 py-1.5 text-[11px] font-bold text-white cursor-pointer hover:bg-teal-800 transition shrink-0 flex items-center">
                                <input
                                  type="file"
                                  accept="image/*"
                                  className="hidden"
                                  onChange={async (e) => {
                                    const f = e.target.files?.[0];
                                    if (f) {
                                      const u = await handleFileUpload(f, "images");
                                      if (u) handleUpdateWishVideo(idx, { thumbnailUrl: u });
                                    }
                                  }}
                                />
                                <span>📁 Upload Poster</span>
                              </label>
                            </div>
                          </div>
                        </div>

                        <div>
                          <label className="block text-[11px] font-bold text-teal-900/70 mb-1">WhatsApp Speech Bubble Quote</label>
                          <textarea
                            rows={2}
                            value={wish.quote || ""}
                            onChange={(e) => handleUpdateWishVideo(idx, { quote: e.target.value })}
                            className="w-full rounded-xl border border-teal-900/15 bg-white px-3 py-1.5 text-xs text-teal-950"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* SUBTAB 2: LIVE MEALS STATUS TRACKER */}
              {contentSubtab === "meals" && (
                <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-teal-900/10 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-teal-900/10 pb-3">
                    <div>
                      <h3 className="font-display text-base font-bold text-teal-900">
                        Today Live Meals Status Tracker
                      </h3>
                      <p className="text-xs text-teal-950/60">
                        Control real-time daily Annadana meal cards shown on homepage &amp; /today. Toggle between &ldquo;Served ✓&rdquo; and &ldquo;Open for Seva ⏳&rdquo;.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleAddMeal}
                      className="rounded-xl bg-teal-900 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-teal-800 transition cursor-pointer shrink-0"
                    >
                      + Add Meal Slot
                    </button>
                  </div>

                  <div className="grid gap-4 md:grid-cols-2">
                    {(contentForm.todayMealsStatus || []).map((meal: TodayMealStatusItem, idx: number) => {
                      const isServed = meal.status === "served";
                      return (
                        <div
                          key={meal.id || idx}
                          className={`rounded-2xl border p-4 transition space-y-3 ${
                            isServed
                              ? "bg-emerald-50/60 border-emerald-300 ring-1 ring-emerald-200"
                              : "bg-amber-50/60 border-amber-300 ring-1 ring-amber-200"
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-mono text-xs font-bold uppercase text-teal-900">
                              Slot {idx + 1} &bull; {meal.time || "Scheduled"}
                            </span>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleToggleMealStatus(idx)}
                                className={`rounded-full px-3 py-1 text-xs font-black uppercase transition cursor-pointer shadow-2xs ${
                                  isServed
                                    ? "bg-emerald-600 text-white hover:bg-emerald-700"
                                    : "bg-saffron text-white hover:bg-saffron-dark animate-pulse"
                                }`}
                              >
                                {isServed ? "Served ✓" : "Open for Seva ⏳"}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteMeal(idx)}
                                className="rounded-lg bg-red-100 p-1 text-red-600 hover:bg-red-200 transition cursor-pointer"
                                title="Delete meal slot"
                              >
                                ✕
                              </button>
                            </div>
                          </div>

                          <div className="grid gap-2 sm:grid-cols-2">
                            <div>
                              <label className="block text-[11px] font-bold text-teal-900/70 mb-0.5">Meal Name</label>
                              <input
                                type="text"
                                value={meal.name || ""}
                                onChange={(e) => handleUpdateMeal(idx, { name: e.target.value })}
                                className="w-full rounded-xl border border-teal-900/15 bg-white px-2.5 py-1.5 text-xs font-bold text-teal-950"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-bold text-teal-900/70 mb-0.5">Time</label>
                              <input
                                type="text"
                                value={meal.time || ""}
                                onChange={(e) => handleUpdateMeal(idx, { time: e.target.value })}
                                className="w-full rounded-xl border border-teal-900/15 bg-white px-2.5 py-1.5 text-xs font-medium text-teal-950"
                              />
                            </div>
                          </div>

                          <div>
                            <label className="block text-[11px] font-bold text-teal-900/70 mb-0.5">Today Menu</label>
                            <input
                              type="text"
                              value={meal.menu || ""}
                              onChange={(e) => handleUpdateMeal(idx, { menu: e.target.value })}
                              placeholder="e.g. Idli, Sambar, Coconut Chutney & Hot Milk"
                              className="w-full rounded-xl border border-teal-900/15 bg-white px-2.5 py-1.5 text-xs text-teal-950"
                            />
                          </div>

                          <div className="grid gap-2 sm:grid-cols-2">
                            <div>
                              <label className="block text-[11px] font-bold text-teal-900/70 mb-0.5">
                                Sponsor Name (if served)
                              </label>
                              <input
                                type="text"
                                value={meal.sponsorName || ""}
                                onChange={(e) => handleUpdateMeal(idx, { sponsorName: e.target.value })}
                                placeholder="e.g. Smt. Shailaja & Family"
                                className="w-full rounded-xl border border-teal-900/15 bg-white px-2.5 py-1.5 text-xs text-teal-950"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-bold text-teal-900/70 mb-0.5">
                                Shagun Amount (₹)
                              </label>
                              <input
                                type="number"
                                value={meal.amount || 0}
                                onChange={(e) => handleUpdateMeal(idx, { amount: Number(e.target.value) })}
                                className="w-full rounded-xl border border-teal-900/15 bg-white px-2.5 py-1.5 text-xs font-bold font-mono text-teal-950"
                              />
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* SUBTAB 3: 5 OFFICIAL SUPPORT TIERS & PRICING */}
              {contentSubtab === "tiers" && (
                <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-teal-900/10 space-y-5">
                  <div className="border-b border-teal-900/10 pb-3">
                    <h3 className="font-display text-base font-bold text-teal-900">
                      Exact 5 Official Support Tiers &amp; Pricing Schemes
                    </h3>
                    <p className="text-xs text-teal-950/60">
                      Customize titles, Kannada subtitles, descriptions, and preset pricing options for Annadana, Vidya, Cloth, Health, and Shelter.
                    </p>
                  </div>

                  <div className="space-y-5">
                    {(contentForm.supportTiers || []).map((tier: any, tierIdx: number) => (
                      <div
                        key={tier.id || tierIdx}
                        className="rounded-2xl border border-teal-900/15 bg-cream/30 p-4 space-y-4"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-teal-900/10 pb-2">
                          <div className="flex items-center gap-2">
                            <span className="text-xl">{tier.icon || "🌟"}</span>
                            <span className="font-display text-xs font-bold uppercase tracking-wider text-saffron-dark">
                              Tier {tierIdx + 1}: {tier.title}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleAddTierOption(tierIdx)}
                            className="rounded-lg bg-teal-900/10 px-2.5 py-1 text-[11px] font-bold text-teal-900 hover:bg-teal-900/20 transition cursor-pointer"
                          >
                            + Add Option
                          </button>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2">
                          <div>
                            <label className="block text-[11px] font-bold text-teal-900/70 mb-0.5">Tier Title (English)</label>
                            <input
                              type="text"
                              value={tier.title || ""}
                              onChange={(e) => handleUpdateTier(tierIdx, { title: e.target.value })}
                              className="w-full rounded-xl border border-teal-900/15 bg-white px-2.5 py-1.5 text-xs font-bold text-teal-950"
                            />
                          </div>

                          <div>
                            <label className="block text-[11px] font-bold text-teal-900/70 mb-0.5">Kannada Title</label>
                            <input
                              type="text"
                              value={tier.kannadaTitle || ""}
                              onChange={(e) => handleUpdateTier(tierIdx, { kannadaTitle: e.target.value })}
                              className="w-full rounded-xl border border-teal-900/15 bg-white px-2.5 py-1.5 text-xs font-bold text-teal-950 font-kannada"
                            />
                          </div>

                          <div className="sm:col-span-2">
                            <label className="block text-[11px] font-bold text-teal-900/70 mb-0.5">Impact Description</label>
                            <textarea
                              rows={2}
                              value={tier.desc || ""}
                              onChange={(e) => handleUpdateTier(tierIdx, { desc: e.target.value })}
                              className="w-full rounded-xl border border-teal-900/15 bg-white px-2.5 py-1.5 text-xs text-teal-950"
                            />
                          </div>

                          <div className="sm:col-span-2 space-y-1.5">
                            <label className="block text-[11px] font-bold text-teal-900/70">
                              Tier Background Photo / Image URL:
                            </label>
                            <div className="flex items-center gap-2">
                              <input
                                type="text"
                                value={tier.imageUrl || ""}
                                placeholder="/media/real-warm-milk-mugs.jpg or https://..."
                                onChange={(e) => handleUpdateTier(tierIdx, { imageUrl: e.target.value })}
                                className="w-full rounded-xl border border-teal-900/15 bg-white px-2.5 py-1.5 text-xs text-teal-950 font-mono"
                              />
                              <label className="shrink-0 cursor-pointer rounded-xl bg-teal-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-teal-800 transition flex items-center shadow-xs">
                                Upload Photo
                                <input
                                  type="file"
                                  accept="image/*"
                                  className="hidden"
                                  onChange={async (e) => {
                                    const f = e.target.files?.[0];
                                    if (f) {
                                      const url = await handleFileUpload(f, "images");
                                      if (url) handleUpdateTier(tierIdx, { imageUrl: url });
                                    }
                                  }}
                                />
                              </label>
                            </div>
                            {tier.imageUrl && (
                              <div className="mt-1 flex items-center gap-2">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  src={tier.imageUrl}
                                  alt={tier.title}
                                  className="h-14 w-24 rounded-lg object-cover border border-teal-900/20 shadow-2xs"
                                />
                                <span className="text-[10px] text-teal-900/60 font-mono truncate">
                                  {tier.imageUrl}
                                </span>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Pricing Options */}
                        <div className="space-y-2 pt-2 border-t border-teal-900/10">
                          <span className="block text-[11px] font-bold uppercase tracking-wider text-teal-900/60">
                            Preset Donation Options:
                          </span>
                          <div className="grid gap-2 sm:grid-cols-3">
                            {(tier.options || []).map((opt: any, optIdx: number) => (
                              <div
                                key={opt.id || optIdx}
                                className="rounded-xl border border-teal-900/10 bg-white p-2.5 space-y-1.5 text-xs shadow-2xs"
                              >
                                <div className="flex items-center justify-between">
                                  <label className="flex items-center gap-1 text-[10px] font-bold text-teal-900">
                                    <input
                                      type="checkbox"
                                      checked={!!opt.isPopular}
                                      onChange={(e) => handleUpdateTierOption(tierIdx, optIdx, { isPopular: e.target.checked })}
                                      className="rounded"
                                    />
                                    Popular
                                  </label>
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteTierOption(tierIdx, optIdx)}
                                    className="text-red-500 hover:text-red-700 text-xs font-bold"
                                    title="Delete option"
                                  >
                                    ✕
                                  </button>
                                </div>
                                <input
                                  type="text"
                                  value={opt.label || ""}
                                  placeholder="Option Label"
                                  onChange={(e) => handleUpdateTierOption(tierIdx, optIdx, { label: e.target.value })}
                                  className="w-full rounded-lg border px-2 py-1 text-xs font-semibold"
                                />
                                <input
                                  type="text"
                                  value={opt.subLabel || ""}
                                  placeholder="Sub-label description"
                                  onChange={(e) => handleUpdateTierOption(tierIdx, optIdx, { subLabel: e.target.value })}
                                  className="w-full rounded-lg border px-2 py-1 text-[11px]"
                                />
                                <div className="flex items-center gap-1">
                                  <span className="font-bold text-teal-900">₹</span>
                                  <input
                                    type="number"
                                    value={opt.amount || 0}
                                    onChange={(e) => handleUpdateTierOption(tierIdx, optIdx, { amount: Number(e.target.value) })}
                                    className="w-full rounded-lg border px-2 py-1 font-mono font-bold text-xs"
                                  />
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* SUBTAB: DOCUMENTARY CHAPTERS */}
              {contentSubtab === "chapters" && (
                <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-teal-900/10 space-y-4">
                  <div className="border-b border-teal-900/10 pb-3">
                    <h3 className="font-display text-base font-bold text-teal-900">
                      Documentary Video Chapters (5 Authentic Ashrama Stories)
                    </h3>
                    <p className="text-xs text-teal-950/60">
                      Controls the 5 video chapters shown on the homepage (Dawn, Kitchen, Vidya, Play, Night Shanti).
                    </p>
                  </div>

                  <div className="space-y-4">
                    {(contentForm.docChapters || []).map((ch: any, idx: number) => (
                      <div
                        key={ch.id || idx}
                        className="rounded-2xl border border-teal-900/15 bg-cream/30 p-4 space-y-3"
                      >
                        <div className="flex items-center justify-between border-b border-teal-900/10 pb-2">
                          <span className="font-display text-sm font-bold text-teal-900">
                            Chapter {ch.number || idx + 1}: {ch.title}
                          </span>
                          <span className="font-mono text-xs text-saffron font-bold">
                            Duration: {ch.duration || "0:45"}
                          </span>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-3">
                          <div className="sm:col-span-2">
                            <label className="block text-[11px] font-bold text-teal-900/70 mb-1">Chapter Title</label>
                            <input
                              type="text"
                              value={ch.title || ""}
                              onChange={(e) => {
                                const chs = [...contentForm.docChapters];
                                chs[idx] = { ...chs[idx], title: e.target.value };
                                setContentForm({ ...contentForm, docChapters: chs });
                              }}
                              className="w-full rounded-xl border border-teal-900/15 bg-white px-3 py-1.5 text-xs font-bold text-teal-950"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-bold text-teal-900/70 mb-1">Duration Tag</label>
                            <input
                              type="text"
                              value={ch.duration || ""}
                              onChange={(e) => {
                                const chs = [...contentForm.docChapters];
                                chs[idx] = { ...chs[idx], duration: e.target.value };
                                setContentForm({ ...contentForm, docChapters: chs });
                              }}
                              className="w-full rounded-xl border border-teal-900/15 bg-white px-3 py-1.5 text-xs font-mono"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-[11px] font-bold text-teal-900/70 mb-1">Subtitle</label>
                          <input
                            type="text"
                            value={ch.subtitle || ""}
                            onChange={(e) => {
                              const chs = [...contentForm.docChapters];
                              chs[idx] = { ...chs[idx], subtitle: e.target.value };
                              setContentForm({ ...contentForm, docChapters: chs });
                            }}
                            className="w-full rounded-xl border border-teal-900/15 bg-white px-3 py-1.5 text-xs text-teal-950"
                          />
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2">
                          <div>
                            <label className="block text-[11px] font-bold text-teal-900/70 mb-1">Video File URL (.mp4)</label>
                            <div className="flex gap-2">
                              <input
                                type="text"
                                value={ch.videoSrc || ""}
                                onChange={(e) => {
                                  const chs = [...contentForm.docChapters];
                                  chs[idx] = { ...chs[idx], videoSrc: e.target.value };
                                  setContentForm({ ...contentForm, docChapters: chs });
                                }}
                                className="flex-1 rounded-xl border border-teal-900/15 bg-white px-3 py-1.5 text-xs font-mono"
                              />
                              <label className="rounded-xl bg-teal-900 px-3 py-1.5 text-[11px] font-bold text-white cursor-pointer hover:bg-teal-800 transition shrink-0 flex items-center">
                                <input
                                  type="file"
                                  accept="video/mp4,video/webm"
                                  className="hidden"
                                  onChange={async (e) => {
                                    const f = e.target.files?.[0];
                                    if (f) {
                                      const u = await handleFileUpload(f, "videos");
                                      if (u) {
                                        const chs = [...contentForm.docChapters];
                                        chs[idx] = { ...chs[idx], videoSrc: u };
                                        setContentForm({ ...contentForm, docChapters: chs });
                                      }
                                    }
                                  }}
                                />
                                <span>📁 Upload MP4</span>
                              </label>
                            </div>
                          </div>

                          <div>
                            <label className="block text-[11px] font-bold text-teal-900/70 mb-1">Poster Image URL (.jpg)</label>
                            <div className="flex gap-2">
                              <input
                                type="text"
                                value={ch.posterSrc || ""}
                                onChange={(e) => {
                                  const chs = [...contentForm.docChapters];
                                  chs[idx] = { ...chs[idx], posterSrc: e.target.value };
                                  setContentForm({ ...contentForm, docChapters: chs });
                                }}
                                className="flex-1 rounded-xl border border-teal-900/15 bg-white px-3 py-1.5 text-xs font-mono"
                              />
                              <label className="rounded-xl bg-teal-900 px-3 py-1.5 text-[11px] font-bold text-white cursor-pointer hover:bg-teal-800 transition shrink-0 flex items-center">
                                <input
                                  type="file"
                                  accept="image/*"
                                  className="hidden"
                                  onChange={async (e) => {
                                    const f = e.target.files?.[0];
                                    if (f) {
                                      const u = await handleFileUpload(f, "images");
                                      if (u) {
                                        const chs = [...contentForm.docChapters];
                                        chs[idx] = { ...chs[idx], posterSrc: u };
                                        setContentForm({ ...contentForm, docChapters: chs });
                                      }
                                    }
                                  }}
                                />
                                <span>📁 Upload Poster</span>
                              </label>
                            </div>
                          </div>
                        </div>

                        <div>
                          <label className="block text-[11px] font-bold text-teal-900/70 mb-1">Chapter Story Description</label>
                          <textarea
                            rows={2}
                            value={ch.description || ""}
                            onChange={(e) => {
                              const chs = [...contentForm.docChapters];
                              chs[idx] = { ...chs[idx], description: e.target.value };
                              setContentForm({ ...contentForm, docChapters: chs });
                            }}
                            className="w-full rounded-xl border border-teal-900/15 bg-white px-3 py-1.5 text-xs text-teal-950"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* SUBTAB: COMMUNITY & VOLUNTEERS */}
              {contentSubtab === "community" && (
                <div className="space-y-6">
                  {/* VOLUNTEER & CREATOR MEDIA */}
                  <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-teal-900/10 space-y-4">
                    <div className="border-b border-teal-900/10 pb-3">
                      <h3 className="font-display text-base font-bold text-teal-900">
                        Volunteers &amp; Creator Pipeline Media
                      </h3>
                      <p className="text-xs text-teal-950/60">
                        Controls the video reels and photos featured in &ldquo;Share Your Talent &amp; Reach&rdquo; on the homepage.
                      </p>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="rounded-2xl border border-teal-900/15 bg-cream/30 p-3.5 space-y-2">
                        <label className="block text-xs font-bold text-teal-900">Volunteer Story Video URL (.mp4)</label>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={contentForm.volunteerVideoUrl || ""}
                            onChange={(e) => setContentForm({ ...contentForm, volunteerVideoUrl: e.target.value })}
                            className="flex-1 rounded-xl border border-teal-900/15 bg-white px-3 py-1.5 text-xs font-mono"
                          />
                          <label className="rounded-xl bg-teal-900 px-3 py-1.5 text-[11px] font-bold text-white cursor-pointer hover:bg-teal-800 transition shrink-0 flex items-center">
                            <input
                              type="file"
                              accept="video/mp4,video/webm"
                              className="hidden"
                              onChange={async (e) => {
                                const f = e.target.files?.[0];
                                if (f) {
                                  const u = await handleFileUpload(f, "videos");
                                  if (u) setContentForm({ ...contentForm, volunteerVideoUrl: u });
                                }
                              }}
                            />
                            <span>📁 Upload MP4</span>
                          </label>
                        </div>
                      </div>

                      <div className="rounded-2xl border border-teal-900/15 bg-cream/30 p-3.5 space-y-2">
                        <label className="block text-xs font-bold text-teal-900">Volunteer Card Photo URL (.jpg)</label>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={contentForm.volunteerPhotoUrl || ""}
                            onChange={(e) => setContentForm({ ...contentForm, volunteerPhotoUrl: e.target.value })}
                            className="flex-1 rounded-xl border border-teal-900/15 bg-white px-3 py-1.5 text-xs font-mono"
                          />
                          <label className="rounded-xl bg-teal-900 px-3 py-1.5 text-[11px] font-bold text-white cursor-pointer hover:bg-teal-800 transition shrink-0 flex items-center">
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={async (e) => {
                                const f = e.target.files?.[0];
                                if (f) {
                                  const u = await handleFileUpload(f, "images");
                                  if (u) setContentForm({ ...contentForm, volunteerPhotoUrl: u });
                                }
                              }}
                            />
                            <span>📁 Upload Photo</span>
                          </label>
                        </div>
                      </div>

                      <div className="rounded-2xl border border-teal-900/15 bg-cream/30 p-3.5 space-y-2">
                        <label className="block text-xs font-bold text-teal-900">Creator Video Reel URL (.mp4)</label>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={contentForm.creatorReelUrl || ""}
                            onChange={(e) => setContentForm({ ...contentForm, creatorReelUrl: e.target.value })}
                            className="flex-1 rounded-xl border border-teal-900/15 bg-white px-3 py-1.5 text-xs font-mono"
                          />
                          <label className="rounded-xl bg-teal-900 px-3 py-1.5 text-[11px] font-bold text-white cursor-pointer hover:bg-teal-800 transition shrink-0 flex items-center">
                            <input
                              type="file"
                              accept="video/mp4,video/webm"
                              className="hidden"
                              onChange={async (e) => {
                                const f = e.target.files?.[0];
                                if (f) {
                                  const u = await handleFileUpload(f, "videos");
                                  if (u) setContentForm({ ...contentForm, creatorReelUrl: u });
                                }
                              }}
                            />
                            <span>📁 Upload MP4</span>
                          </label>
                        </div>
                      </div>

                      <div className="rounded-2xl border border-teal-900/15 bg-cream/30 p-3.5 space-y-2">
                        <label className="block text-xs font-bold text-teal-900">Creator Card Photo URL (.jpg)</label>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={contentForm.creatorPhotoUrl || ""}
                            onChange={(e) => setContentForm({ ...contentForm, creatorPhotoUrl: e.target.value })}
                            className="flex-1 rounded-xl border border-teal-900/15 bg-white px-3 py-1.5 text-xs font-mono"
                          />
                          <label className="rounded-xl bg-teal-900 px-3 py-1.5 text-[11px] font-bold text-white cursor-pointer hover:bg-teal-800 transition shrink-0 flex items-center">
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={async (e) => {
                                const f = e.target.files?.[0];
                                if (f) {
                                  const u = await handleFileUpload(f, "images");
                                  if (u) setContentForm({ ...contentForm, creatorPhotoUrl: u });
                                }
                              }}
                            />
                            <span>📁 Upload Photo</span>
                          </label>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* ON-GROUND NGO FIELD INITIATIVES */}
                  <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-teal-900/10 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-teal-900/10 pb-3">
                      <div>
                        <h3 className="font-display text-base font-bold text-teal-900">
                          On-Ground Seva: Field Initiatives &amp; Drives
                        </h3>
                        <p className="text-xs text-teal-950/60">
                          Community drives (Annadana meals, Health camps, Vidya classes, Sports club) shown in &ldquo;Hands That Serve&rdquo;.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={handleAddNgoActivity}
                        className="rounded-xl bg-teal-900 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-teal-800 transition cursor-pointer shrink-0"
                      >
                        + Add Field Initiative
                      </button>
                    </div>

                    <div className="space-y-4">
                      {(contentForm.ngoActivities || []).map((act: any, idx: number) => (
                        <div
                          key={act.id || idx}
                          className="rounded-2xl border border-teal-900/15 bg-cream/30 p-4 space-y-3"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-teal-900/10 pb-2">
                            <span className="font-display text-sm font-bold text-teal-900">
                              Initiative #{idx + 1}: {act.title}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleDeleteNgoActivity(idx)}
                              className="rounded-lg bg-red-100 px-2.5 py-1 text-xs font-bold text-red-600 hover:bg-red-200 transition"
                            >
                              Delete
                            </button>
                          </div>

                          <div className="grid gap-3 sm:grid-cols-3">
                            <div className="sm:col-span-2">
                              <label className="block text-[11px] font-bold text-teal-900/70 mb-1">Title</label>
                              <input
                                type="text"
                                value={act.title || ""}
                                onChange={(e) => handleUpdateNgoActivity(idx, { title: e.target.value })}
                                className="w-full rounded-xl border border-teal-900/15 bg-white px-3 py-1.5 text-xs font-bold text-teal-950"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-bold text-teal-900/70 mb-1">Suggested Seva Amount (₹)</label>
                              <input
                                type="number"
                                value={act.suggestedAmount || ""}
                                onChange={(e) => handleUpdateNgoActivity(idx, { suggestedAmount: parseInt(e.target.value, 10) || 0 })}
                                className="w-full rounded-xl border border-teal-900/15 bg-white px-3 py-1.5 text-xs font-black text-saffron-dark"
                              />
                            </div>
                          </div>

                          <div className="grid gap-3 sm:grid-cols-3">
                            <div>
                              <label className="block text-[11px] font-bold text-teal-900/70 mb-1">Cadence / Timing</label>
                              <input
                                type="text"
                                value={act.cadence || ""}
                                onChange={(e) => handleUpdateNgoActivity(idx, { cadence: e.target.value })}
                                className="w-full rounded-xl border border-teal-900/15 bg-white px-3 py-1.5 text-xs text-teal-950"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-bold text-teal-900/70 mb-1">Metric Badge</label>
                              <input
                                type="text"
                                value={act.metricBadge || ""}
                                onChange={(e) => handleUpdateNgoActivity(idx, { metricBadge: e.target.value })}
                                className="w-full rounded-xl border border-teal-900/15 bg-white px-3 py-1.5 text-xs text-teal-950"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-bold text-teal-900/70 mb-1">Volunteer Role Title</label>
                              <input
                                type="text"
                                value={act.volunteerRole || ""}
                                onChange={(e) => handleUpdateNgoActivity(idx, { volunteerRole: e.target.value })}
                                className="w-full rounded-xl border border-teal-900/15 bg-white px-3 py-1.5 text-xs text-teal-950"
                              />
                            </div>
                          </div>

                          <div>
                            <label className="block text-[11px] font-bold text-teal-900/70 mb-1">Short Description</label>
                            <textarea
                              rows={2}
                              value={act.shortDesc || ""}
                              onChange={(e) => handleUpdateNgoActivity(idx, { shortDesc: e.target.value })}
                              className="w-full rounded-xl border border-teal-900/15 bg-white px-3 py-1.5 text-xs text-teal-950"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* SUBTAB: BANK DETAILS & OFFICIAL REGISTRATIONS */}
              {contentSubtab === "trust" && (
                <div className="space-y-6">
                  {/* DIRECT WIRE & BANK DETAILS */}
                  <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-teal-900/10 space-y-4">
                    <div className="border-b border-teal-900/10 pb-3">
                      <div className="inline-flex items-center gap-2 rounded-md bg-teal-900/10 px-2.5 py-1 text-xs font-bold text-teal-900 uppercase tracking-wider mb-1">
                        <span>🏛️ Axis Bank Official Account</span>
                      </div>
                      <h3 className="font-display text-base font-bold text-teal-900">
                        Official Direct Wire &amp; Bank Details
                      </h3>
                      <p className="text-xs text-teal-950/60">
                        Displayed in donation drawer, checkout bank transfer tab, and transparency center.
                      </p>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className="block text-xs font-bold text-teal-900/70 mb-1">Bank Name:</label>
                        <input
                          type="text"
                          value={contentForm.bankDetails?.bankName || ""}
                          onChange={(e) => handleUpdateBankDetails({ bankName: e.target.value })}
                          className="w-full rounded-xl border border-teal-900/15 px-3 py-2 text-xs font-bold text-teal-950"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-teal-900/70 mb-1">Account Number:</label>
                        <input
                          type="text"
                          value={contentForm.bankDetails?.accountNumber || ""}
                          onChange={(e) => handleUpdateBankDetails({ accountNumber: e.target.value })}
                          className="w-full rounded-xl border border-teal-900/15 px-3 py-2 text-xs font-mono font-bold text-teal-950"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-teal-900/70 mb-1">IFSC Code:</label>
                        <input
                          type="text"
                          value={contentForm.bankDetails?.ifsc || ""}
                          onChange={(e) => handleUpdateBankDetails({ ifsc: e.target.value })}
                          className="w-full rounded-xl border border-teal-900/15 px-3 py-2 text-xs font-mono font-bold text-teal-950"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-teal-900/70 mb-1">Branch Name:</label>
                        <input
                          type="text"
                          value={contentForm.bankDetails?.branch || ""}
                          onChange={(e) => handleUpdateBankDetails({ branch: e.target.value })}
                          className="w-full rounded-xl border border-teal-900/15 px-3 py-2 text-xs font-bold text-teal-950"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-bold text-teal-900/70 mb-1">Account Holder Full Legal Name:</label>
                        <input
                          type="text"
                          value={contentForm.bankDetails?.accountHolder || ""}
                          onChange={(e) => handleUpdateBankDetails({ accountHolder: e.target.value })}
                          className="w-full rounded-xl border border-teal-900/15 px-3 py-2 text-xs font-bold text-teal-950"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-teal-900/70 mb-1">Official UPI VPA ID:</label>
                        <input
                          type="text"
                          value={contentForm.bankDetails?.upiVpa || ""}
                          onChange={(e) => handleUpdateBankDetails({ upiVpa: e.target.value })}
                          className="w-full rounded-xl border border-teal-900/15 px-3 py-2 text-xs font-mono font-bold text-teal-950"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-teal-900/70 mb-1">Account Type:</label>
                        <input
                          type="text"
                          value={contentForm.bankDetails?.accountType || ""}
                          onChange={(e) => handleUpdateBankDetails({ accountType: e.target.value })}
                          className="w-full rounded-xl border border-teal-900/15 px-3 py-2 text-xs font-bold text-teal-950"
                        />
                      </div>
                    </div>
                  </div>

                  {/* OFFICIAL GOVERNMENT ACCREDITATIONS */}
                  <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-teal-900/10 space-y-4">
                    <div className="border-b border-teal-900/10 pb-3">
                      <div className="inline-flex items-center gap-2 rounded-md bg-emerald-500/15 px-2.5 py-1 text-xs font-bold text-emerald-800 uppercase tracking-wider mb-1">
                        <span>📜 Government Accreditations &amp; Registrations</span>
                      </div>
                      <h3 className="font-display text-base font-bold text-teal-900">
                        Official Legal Registration Numbers
                      </h3>
                      <p className="text-xs text-teal-950/60">
                        Verified numbers shown across certificates, 80G tax receipts, and transparency portals.
                      </p>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className="block text-xs font-bold text-teal-900/70 mb-1">JJ Act Form 28 Registration No:</label>
                        <input
                          type="text"
                          value={contentForm.bankDetails?.jjActRegNo || ""}
                          onChange={(e) => handleUpdateBankDetails({ jjActRegNo: e.target.value })}
                          placeholder="KA18CH0242"
                          className="w-full rounded-xl border border-teal-900/15 px-3 py-2 text-xs font-mono font-bold text-teal-950"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-teal-900/70 mb-1">Section 80G Form 10AC URN:</label>
                        <input
                          type="text"
                          value={contentForm.bankDetails?.form10acUrn || ""}
                          onChange={(e) => handleUpdateBankDetails({ form10acUrn: e.target.value })}
                          placeholder="AABTJ7431MF20231"
                          className="w-full rounded-xl border border-teal-900/15 px-3 py-2 text-xs font-mono font-bold text-teal-950"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-teal-900/70 mb-1">MCA CSR-1 Registration No:</label>
                        <input
                          type="text"
                          value={contentForm.bankDetails?.csrRegistration || ""}
                          onChange={(e) => handleUpdateBankDetails({ csrRegistration: e.target.value })}
                          placeholder="CSR00078800"
                          className="w-full rounded-xl border border-teal-900/15 px-3 py-2 text-xs font-mono font-bold text-teal-950"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-teal-900/70 mb-1">Niti Aayog NGO Darpan ID:</label>
                        <input
                          type="text"
                          value={contentForm.bankDetails?.darpanId || ""}
                          onChange={(e) => handleUpdateBankDetails({ darpanId: e.target.value })}
                          placeholder="KA/2021/0284729"
                          className="w-full rounded-xl border border-teal-900/15 px-3 py-2 text-xs font-mono font-bold text-teal-950"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* SUBTAB 4: CAREGIVER VOICES & QUOTES */}
              {contentSubtab === "quotes" && (
                <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-teal-900/10 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-teal-900/10 pb-3">
                    <div>
                      <h3 className="font-display text-base font-bold text-teal-900">
                        Caregiver Voices &amp; Emotional Quotes
                      </h3>
                      <p className="text-xs text-teal-950/60">
                        Quotes rendered in the horizontal marquee loop that move donors emotionally with authenticity.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleAddQuote}
                      className="rounded-xl bg-teal-900 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-teal-800 transition cursor-pointer shrink-0"
                    >
                      + Add New Quote
                    </button>
                  </div>

                  <div className="space-y-3">
                    {(contentForm.quotes || []).map((q: any, idx: number) => (
                      <div
                        key={idx}
                        className="rounded-2xl border border-teal-900/10 bg-cream/40 p-4 space-y-2.5"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-xs font-bold uppercase text-saffron-dark">
                            Quote #{idx + 1} &bull; Tag: {q.tag || "Care"}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleDeleteQuote(idx)}
                            className="rounded-lg bg-red-100 px-2 py-0.5 text-xs font-bold text-red-600 hover:bg-red-200 transition cursor-pointer"
                          >
                            Delete Quote
                          </button>
                        </div>

                        <div>
                          <label className="block text-[11px] font-bold text-teal-900/70 mb-0.5">Quote Text (English)</label>
                          <textarea
                            rows={2}
                            value={q.quote || ""}
                            onChange={(e) => handleUpdateQuote(idx, { quote: e.target.value })}
                            className="w-full rounded-xl border border-teal-900/15 bg-white px-2.5 py-1.5 text-xs text-teal-950 font-medium italic"
                          />
                        </div>

                        <div className="grid gap-2 sm:grid-cols-3">
                          <div>
                            <label className="block text-[11px] font-bold text-teal-900/70 mb-0.5">Author</label>
                            <input
                              type="text"
                              value={q.author || ""}
                              onChange={(e) => handleUpdateQuote(idx, { author: e.target.value })}
                              className="w-full rounded-xl border border-teal-900/15 bg-white px-2.5 py-1 text-xs font-semibold text-teal-950"
                            />
                          </div>

                          <div>
                            <label className="block text-[11px] font-bold text-teal-900/70 mb-0.5">Role / Title</label>
                            <input
                              type="text"
                              value={q.role || ""}
                              onChange={(e) => handleUpdateQuote(idx, { role: e.target.value })}
                              className="w-full rounded-xl border border-teal-900/15 bg-white px-2.5 py-1 text-xs text-teal-950"
                            />
                          </div>

                          <div>
                            <label className="block text-[11px] font-bold text-teal-900/70 mb-0.5">Theme Tag</label>
                            <input
                              type="text"
                              value={q.tag || ""}
                              onChange={(e) => handleUpdateQuote(idx, { tag: e.target.value })}
                              className="w-full rounded-xl border border-teal-900/15 bg-white px-2.5 py-1 text-xs text-teal-950"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* SUBTAB 5: FAQS MANAGER */}
              {contentSubtab === "faqs" && (
                <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-teal-900/10 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-teal-900/10 pb-3">
                    <div>
                      <h3 className="font-display text-base font-bold text-teal-900">
                        Frequently Asked Questions (FAQ) Manager
                      </h3>
                      <p className="text-xs text-teal-950/60">
                        Address donor objections, explain 80G tax claims, visiting protocols, and accountability.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleAddFaq}
                      className="rounded-xl bg-teal-900 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-teal-800 transition cursor-pointer shrink-0"
                    >
                      + Add New FAQ
                    </button>
                  </div>

                  <div className="space-y-3">
                    {(contentForm.faqs || []).map((faq: any, idx: number) => (
                      <div
                        key={idx}
                        className="rounded-2xl border border-teal-900/10 bg-cream/40 p-4 space-y-2.5"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-xs font-bold uppercase text-teal-900">
                            FAQ #{idx + 1} &bull; Category: {faq.category || "general"}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleDeleteFaq(idx)}
                            className="rounded-lg bg-red-100 px-2 py-0.5 text-xs font-bold text-red-600 hover:bg-red-200 transition cursor-pointer"
                          >
                            Delete FAQ
                          </button>
                        </div>

                        <div>
                          <label className="block text-[11px] font-bold text-teal-900/70 mb-0.5">Question</label>
                          <input
                            type="text"
                            value={faq.question || ""}
                            onChange={(e) => handleUpdateFaq(idx, { question: e.target.value })}
                            className="w-full rounded-xl border border-teal-900/15 bg-white px-2.5 py-1.5 text-xs font-bold text-teal-950"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-bold text-teal-900/70 mb-0.5">Answer</label>
                          <textarea
                            rows={3}
                            value={faq.answer || ""}
                            onChange={(e) => handleUpdateFaq(idx, { answer: e.target.value })}
                            className="w-full rounded-xl border border-teal-900/15 bg-white px-2.5 py-1.5 text-xs text-teal-950 leading-relaxed"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* SUBTAB 6: MISSION & CONTACT INFO */}
              {contentSubtab === "about_contact" && (
                <div className="space-y-6">
                  {/* ASHRAMA STORY & MISSION */}
                  <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-teal-900/10 space-y-4">
                    <div>
                      <h3 className="font-display text-base font-bold text-teal-900">
                        Ashrama Organization & Mission Details
                      </h3>
                      <p className="text-xs text-teal-950/60">
                        Verified legal entity and childhood protection metrics.
                      </p>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="block text-xs font-bold text-teal-900/70 mb-1">
                          Trust Legal Name:
                        </label>
                        <input
                          type="text"
                          value={contentForm.aboutTitle || ""}
                          onChange={(e) => setContentForm({ ...contentForm, aboutTitle: e.target.value })}
                          className="w-full rounded-xl border border-teal-900/15 px-3 py-2 text-xs text-teal-950 font-bold"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-teal-900/70 mb-1">
                          Resident Children Metric:
                        </label>
                        <input
                          type="text"
                          value={contentForm.residentCount || ""}
                          onChange={(e) => setContentForm({ ...contentForm, residentCount: e.target.value })}
                          className="w-full rounded-xl border border-teal-900/15 px-3 py-2 text-xs text-teal-950 font-bold"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block text-xs font-bold text-teal-900/70 mb-1">
                          About Story / Mission Statement:
                        </label>
                        <textarea
                          rows={3}
                          value={contentForm.aboutStory || ""}
                          onChange={(e) => setContentForm({ ...contentForm, aboutStory: e.target.value })}
                          className="w-full rounded-xl border border-teal-900/15 px-3.5 py-2.5 text-xs text-teal-950"
                        />
                      </div>
                    </div>
                  </div>

                  {/* CONTACT DETAILS & ADDRESS */}
                  <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-teal-900/10 space-y-4">
                    <div>
                      <h3 className="font-display text-base font-bold text-teal-900">
                        Contact, Visiting & Location Information
                      </h3>
                      <p className="text-xs text-teal-950/60">
                        Displayed in header, footer, contact section, and maps.
                      </p>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="block text-xs font-bold text-teal-900/70 mb-1">
                          Contact Phone Number:
                        </label>
                        <input
                          type="text"
                          value={contentForm.contactPhone || ""}
                          onChange={(e) => setContentForm({ ...contentForm, contactPhone: e.target.value })}
                          className="w-full rounded-xl border border-teal-900/15 px-3 py-2 text-xs text-teal-950 font-mono"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-teal-900/70 mb-1">
                          Official Ashrama Email:
                        </label>
                        <input
                          type="email"
                          value={contentForm.contactEmail || ""}
                          onChange={(e) => setContentForm({ ...contentForm, contactEmail: e.target.value })}
                          className="w-full rounded-xl border border-teal-900/15 px-3 py-2 text-xs text-teal-950 font-mono"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block text-xs font-bold text-teal-900/70 mb-1">
                          Physical Address:
                        </label>
                        <input
                          type="text"
                          value={contentForm.contactAddress || ""}
                          onChange={(e) => setContentForm({ ...contentForm, contactAddress: e.target.value })}
                          className="w-full rounded-xl border border-teal-900/15 px-3 py-2 text-xs text-teal-950"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-teal-900/70 mb-1">
                          Visiting Hours:
                        </label>
                        <input
                          type="text"
                          value={contentForm.contactHours || ""}
                          onChange={(e) => setContentForm({ ...contentForm, contactHours: e.target.value })}
                          className="w-full rounded-xl border border-teal-900/15 px-3 py-2 text-xs text-teal-950"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-teal-900/70 mb-1">
                          Google Maps Link:
                        </label>
                        <input
                          type="text"
                          value={contentForm.googleMapsUrl || ""}
                          onChange={(e) => setContentForm({ ...contentForm, googleMapsUrl: e.target.value })}
                          placeholder="https://maps.app.goo.gl/FMaM6eLKk3nNJmth8"
                          className="w-full rounded-xl border border-teal-900/15 px-3 py-2 text-xs text-teal-950 font-mono"
                        />
                      </div>
                    </div>
                  </div>

                  {/* SOCIAL MEDIA LINKS */}
                  <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-teal-900/10 space-y-4">
                    <div>
                      <h3 className="font-display text-base font-bold text-teal-900">
                        Social Media Channels
                      </h3>
                      <p className="text-xs text-teal-950/60">
                        Displayed in floating quick action buttons and footer.
                      </p>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className="block text-xs font-bold text-teal-900/70 mb-1">WhatsApp URL:</label>
                        <input
                          type="text"
                          value={contentForm.socialWhatsapp || ""}
                          onChange={(e) => setContentForm({ ...contentForm, socialWhatsapp: e.target.value })}
                          className="w-full rounded-xl border border-teal-900/15 px-3 py-2 text-xs font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-teal-900/70 mb-1">Instagram URL:</label>
                        <input
                          type="text"
                          value={contentForm.socialInstagram || ""}
                          onChange={(e) => setContentForm({ ...contentForm, socialInstagram: e.target.value })}
                          className="w-full rounded-xl border border-teal-900/15 px-3 py-2 text-xs font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-teal-900/70 mb-1">Facebook URL:</label>
                        <input
                          type="text"
                          value={contentForm.socialFacebook || ""}
                          onChange={(e) => setContentForm({ ...contentForm, socialFacebook: e.target.value })}
                          className="w-full rounded-xl border border-teal-900/15 px-3 py-2 text-xs font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-teal-900/70 mb-1">X (Twitter) URL:</label>
                        <input
                          type="text"
                          value={contentForm.socialX || ""}
                          onChange={(e) => setContentForm({ ...contentForm, socialX: e.target.value })}
                          className="w-full rounded-xl border border-teal-900/15 px-3 py-2 text-xs font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-teal-900/70 mb-1">LinkedIn URL:</label>
                        <input
                          type="text"
                          value={contentForm.socialLinkedin || ""}
                          onChange={(e) => setContentForm({ ...contentForm, socialLinkedin: e.target.value })}
                          className="w-full rounded-xl border border-teal-900/15 px-3 py-2 text-xs font-mono"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* SUBTAB: KEY IMPACT NUMBERS & METRICS MANAGER */}
              {contentSubtab === "metrics" && (
                <div className="space-y-6">
                  <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-teal-900/10 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-teal-900/10 pb-4">
                      <div>
                        <div className="inline-flex items-center gap-2 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200 px-2.5 py-1 text-xs font-bold uppercase tracking-wider mb-1.5">
                          <span>📊 Live Impact Counters &amp; Audited Metrics</span>
                        </div>
                        <h3 className="font-display text-base font-bold text-teal-900">
                          Platform Impact Numbers ({impactMetricsList.length} Metrics Configured)
                        </h3>
                        <p className="text-xs text-teal-950/60 max-w-2xl">
                          These numbers power the &ldquo;Verified Impact&rdquo; section on the homepage and transparency counters across the site (e.g. 25 Resident Boys, 27,375 Meals/Year, 100% In School, 12 Doctor Camps, 50% Tax Exemption).
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => void loadImpactMetrics()}
                          className="rounded-xl border border-teal-900/20 bg-cream/50 px-3 py-2 text-xs font-bold text-teal-900 hover:bg-cream transition cursor-pointer"
                        >
                          🔄 Refresh
                        </button>
                        <button
                          type="button"
                          onClick={() => setNewMetricModalOpen(true)}
                          className="rounded-xl bg-saffron px-4 py-2 text-xs font-bold text-white hover:bg-saffron-dark transition shadow-xs cursor-pointer flex items-center gap-1.5"
                        >
                          <span>+ Add New Metric</span>
                        </button>
                      </div>
                    </div>

                    {impactMetricsLoading && impactMetricsList.length === 0 ? (
                      <p className="text-xs font-semibold text-teal-900/60 py-6 text-center">Loading impact numbers...</p>
                    ) : impactMetricsList.length === 0 ? (
                      <div className="rounded-2xl border border-dashed border-teal-900/25 bg-cream/20 p-6 text-center space-y-3">
                        <p className="text-xs font-medium text-teal-950/70">
                          No custom impact metrics stored in the database yet. The live website is currently displaying the default audited statistics.
                        </p>
                        <button
                          type="button"
                          onClick={() => void handleSeedDefaultMetrics()}
                          className="rounded-xl bg-teal-900 px-4 py-2 text-xs font-bold text-white hover:bg-teal-950 transition cursor-pointer"
                        >
                          ⚡ Initialize Default Audited Metrics in DB (5 Standard Metrics)
                        </button>
                      </div>
                    ) : (
                      <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
                        {impactMetricsList.map((m) => (
                          <div
                            key={m.id}
                            className={`rounded-2xl border p-4 transition flex flex-col justify-between space-y-3 ${
                              m.published
                                ? "border-teal-900/15 bg-cream/20 hover:bg-cream/40"
                                : "border-gray-200 bg-gray-50/70 opacity-80"
                            }`}
                          >
                            <div className="space-y-1.5">
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-mono text-[10px] text-teal-900/50 font-bold uppercase tracking-wider">
                                  #{m.sortOrder} · {m.key}
                                </span>
                                <span
                                  className={`rounded-md px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider ${
                                    m.published
                                      ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                                      : "bg-gray-200 text-gray-700"
                                  }`}
                                >
                                  {m.published ? "Published / Live" : "Draft / Hidden"}
                                </span>
                              </div>

                              <div className="flex items-baseline gap-1.5">
                                <span className="font-display text-2xl font-black text-teal-950">
                                  {m.value !== null && m.value !== undefined ? Number(m.value).toLocaleString("en-IN") : "0"}
                                </span>
                                {m.unit && (
                                  <span className="text-xs font-bold text-saffron-dark truncate">
                                    {m.unit}
                                  </span>
                                )}
                              </div>

                              <h4 className="font-bold text-xs text-teal-900 leading-snug">
                                {m.label}
                              </h4>

                              {m.source && (
                                <p className="text-[11px] text-teal-900/70">
                                  <span className="font-bold text-teal-950/80">Source:</span> {m.source}
                                </p>
                              )}

                              {m.periodLabel && (
                                <p className="text-[11px] text-teal-900/60">
                                  <span className="font-bold text-teal-950/80">Period / Cohort:</span> {m.periodLabel}
                                </p>
                              )}
                            </div>

                            <div className="pt-2.5 border-t border-teal-900/10 flex items-center justify-between gap-1.5 flex-wrap">
                              <button
                                type="button"
                                onClick={() => setEditingMetric(m)}
                                className="rounded-xl bg-teal-900 text-white px-3 py-1.5 text-xs font-bold hover:bg-teal-950 transition cursor-pointer"
                              >
                                ✏️ Edit Text &amp; Value
                              </button>
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => void handlePatchMetric(m.id, { published: !m.published })}
                                  className={`rounded-xl px-2.5 py-1.5 text-[11px] font-bold transition cursor-pointer ${
                                    m.published
                                      ? "bg-amber-100 text-amber-800 hover:bg-amber-200"
                                      : "bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
                                  }`}
                                  title="Toggle Live Published status"
                                >
                                  {m.published ? "Hide" : "Publish"}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => void handleDeleteMetric(m.id, m.label)}
                                  className="rounded-xl bg-red-100 text-red-700 hover:bg-red-200 px-2 py-1.5 text-[11px] font-bold transition cursor-pointer"
                                  title="Delete this metric"
                                >
                                  🗑️
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* SAVE BUTTON AT BOTTOM (only shown in standalone Today Meals view; Website Customize uses top Save Changes button) */}
              {contentSubtab === "meals" && (
                <div className="flex justify-end pt-2">
                  <button
                    type="submit"
                    disabled={contentSaving}
                    className="rounded-xl bg-saffron px-6 py-3 font-bold text-white shadow-sm hover:bg-saffron-dark transition text-sm disabled:opacity-50 cursor-pointer"
                  >
                    {contentSaving ? "Saving Today Meals..." : "💾 Save Today Meals"}
                  </button>
                </div>
              )}
            </form>
          )}

          {/* Floating Sticky Mobile Quick-Save Bar */}
          <div className="fixed bottom-3 inset-x-3 z-40 sm:hidden">
            <button
              type="button"
              disabled={contentSaving || !contentForm}
              onClick={() => void handleSaveContent()}
              className="w-full flex items-center justify-center gap-2 rounded-2xl bg-saffron py-3.5 px-4 text-xs font-black text-white shadow-2xl hover:bg-saffron-dark active:scale-98 transition ring-2 ring-white/20 disabled:opacity-50 cursor-pointer"
            >
              <span>💾</span>
              <span>{contentSaving ? "Saving & Publishing Live..." : "Save & Publish Changes Live"}</span>
            </button>
          </div>
        </div>
      )}

      {/* ==================== 4. MEDIA & VIDEO MANAGER TAB ==================== */}
      {activeTab === "media" && (
        <div className="space-y-6">
          {contentLoading || !contentForm ? (
            <p className="text-sm font-semibold text-teal-900/70">Loading media settings...</p>
          ) : (
            <div className="space-y-6">
              {/* UNIVERSAL FILE & MEDIA UPLOADER WIDGET */}
              <div className="rounded-3xl bg-teal-950 p-6 text-white shadow-md ring-1 ring-white/10 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
                  <div>
                    <div className="inline-flex items-center gap-2 rounded-md bg-gold/20 px-2.5 py-1 text-xs font-bold text-gold uppercase tracking-wider mb-1">
                      <span>Instant File &amp; Media Uploader</span>
                    </div>
                    <h3 className="font-display text-lg font-bold text-white">
                      Upload Images, Videos &amp; Documents to Server
                    </h3>
                    <p className="text-xs text-teal-100/70">
                      Upload any local file to generate permanent URLs for website sections, catalogues, celebration proofs, or audit documents.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <select
                      value={uploadCategory}
                      onChange={(e) => setUploadCategory(e.target.value)}
                      className="rounded-xl border border-white/20 bg-white/10 px-3 py-2 text-xs font-semibold text-white"
                    >
                      <option value="images" className="text-teal-950">Images (/uploads/images)</option>
                      <option value="videos" className="text-teal-950">Videos (/uploads/videos)</option>
                      <option value="documents" className="text-teal-950">Documents (/uploads/documents)</option>
                      <option value="celebrations" className="text-teal-950">Celebration Proofs (/uploads/celebrations)</option>
                    </select>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 items-start">
                  <div>
                    <SmartMediaUploader
                      label="Drag & Drop or Select Photos / Videos (Auto-Compressed):"
                      category={uploadCategory as "images" | "videos" | "documents" | "celebrations"}
                      accept={
                        uploadCategory === "videos"
                          ? "video/mp4,video/webm,video/quicktime"
                          : uploadCategory === "documents"
                          ? ".pdf,.doc,.docx,.xls,.xlsx,.csv"
                          : "image/*,video/mp4,video/webm"
                      }
                      allowMultiple
                      onStatus={(msg) => setNotification(msg)}
                      onUploaded={(url) => {
                        setUploadedUrl(url);
                      }}
                    />
                  </div>

                  {uploadedUrl && (
                    <div className="rounded-2xl bg-white/10 p-3.5 border border-white/15 space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-emerald-400">✓ Upload Successful!</span>
                        <button
                          type="button"
                          onClick={() => {
                            if (typeof navigator !== "undefined" && navigator.clipboard) {
                              navigator.clipboard.writeText(uploadedUrl);
                              setNotification("Copied uploaded file URL to clipboard!");
                            }
                          }}
                          className="rounded-lg bg-white/20 px-2 py-0.5 text-[10px] font-bold text-white hover:bg-white/30"
                        >
                          Copy URL
                        </button>
                      </div>
                      <p className="font-mono text-xs text-gold break-all select-all">
                        {uploadedUrl}
                      </p>
                      {uploadedUrl.match(/\.(jpg|jpeg|png|webp|svg|gif)$/i) && (
                        <div className="h-20 w-32 rounded-xl overflow-hidden border border-white/20">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={uploadedUrl} alt="Upload preview" className="h-full w-full object-cover" />
                        </div>
                      )}
                      {uploadedUrl.match(/\.(mp4|webm|mov)$/i) && (
                        <div className="h-24 w-40 rounded-xl overflow-hidden border border-white/20">
                          <video src={uploadedUrl} controls className="h-full w-full object-cover" />
                        </div>
                      )}
                      <div className="pt-2 border-t border-white/10 flex flex-wrap gap-2 text-[11px]">
                        <button
                          type="button"
                          onClick={() => {
                            setGalleryTitle("");
                            setPublishGalleryModalOpen(true);
                          }}
                          className="rounded-lg bg-saffron px-2.5 py-1 font-bold text-white hover:bg-saffron-dark transition shadow-sm"
                        >
                          🌟 + Publish to Live Gallery
                        </button>
                        {uploadedUrl.match(/\.(jpg|jpeg|png|webp|svg|gif)$/i) && (
                          <button
                            type="button"
                            onClick={() => {
                              setContentForm({ ...contentForm, heroPosterUrl: uploadedUrl });
                              setNotification("Set uploaded image as Hero Fallback Poster! Click 'Save All Changes' to commit.");
                            }}
                            className="rounded-lg bg-teal-800 px-2.5 py-1 font-bold text-teal-100 hover:bg-teal-700 transition"
                          >
                            🖼️ Set as Hero Poster
                          </button>
                        )}
                        {uploadedUrl.match(/\.(mp4|webm|mov)$/i) && (
                          <button
                            type="button"
                            onClick={() => {
                              setContentForm({ ...contentForm, heroVideoUrl: uploadedUrl });
                              setNotification("Set uploaded video as Hero Cinematic Video! Click 'Save All Changes' to commit.");
                            }}
                            className="rounded-lg bg-teal-800 px-2.5 py-1 font-bold text-teal-100 hover:bg-teal-700 transition"
                          >
                            🎬 Set as Hero Video
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setDailyPhotoPreview(uploadedUrl);
                            setDailyPhotoModalOpen(true);
                            setNotification("Image attached to Today's Moment! Fill title and publish.");
                          }}
                          className="rounded-lg bg-white/20 px-2.5 py-1 font-bold text-white hover:bg-white/30 transition"
                        >
                          📸 Use in Today&apos;s Moment
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* HERO CINEMATIC VIDEO & POSTER */}
              <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-teal-900/10 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-teal-900/10 pb-3">
                  <div>
                    <h3 className="font-display text-base font-bold text-teal-900">
                      Hero Video &amp; Poster Configuration
                    </h3>
                    <p className="text-xs text-teal-950/60">
                      Controls the cinematic opening background video and fallback poster on the homepage.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {contentForm?.heroVideoUrl && (
                      <button
                        type="button"
                        onClick={() => setSelectedVideoPreview(contentForm.heroVideoUrl)}
                        className="rounded-xl bg-teal-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-teal-800 transition cursor-pointer"
                      >
                        ▶ Preview Hero Video
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={contentSaving}
                      onClick={() => void handleSaveContent()}
                      className="rounded-xl bg-saffron px-4 py-1.5 text-xs font-bold text-white hover:bg-saffron-dark transition shadow-sm cursor-pointer disabled:opacity-50"
                    >
                      {contentSaving ? "Saving..." : "💾 Save Hero Video & Poster"}
                    </button>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-2xl border border-teal-900/10 bg-cream/30 p-3.5 space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-bold text-teal-900">
                        Hero Video URL (.mp4):
                      </label>
                      <label className="cursor-pointer rounded-lg bg-teal-900 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-teal-800 transition">
                        <span>📁 Upload MP4</span>
                        <input
                          type="file"
                          accept="video/mp4,video/webm"
                          className="hidden"
                          onChange={async (e) => {
                            const f = e.target.files?.[0];
                            if (f) {
                              const url = await handleFileUpload(f, "videos");
                              if (url) {
                                const updated = { ...contentForm, heroVideoUrl: url };
                                setContentForm(updated);
                                await handleSaveContent(undefined, updated);
                              }
                            }
                          }}
                        />
                      </label>
                    </div>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={contentForm?.heroVideoUrl || ""}
                        onChange={(e) => setContentForm({ ...contentForm, heroVideoUrl: e.target.value })}
                        className="w-full rounded-xl border border-teal-900/15 px-3 py-2 text-xs font-mono text-teal-950 bg-white"
                        placeholder="/media/video-chant-prayer.mp4"
                      />
                      <select
                        value={contentForm?.heroVideoUrl || ""}
                        onChange={async (e) => {
                          if (!e.target.value) return;
                          const updated = { ...contentForm, heroVideoUrl: e.target.value };
                          setContentForm(updated);
                          await handleSaveContent(undefined, updated);
                        }}
                        className="rounded-xl border border-teal-900/15 px-2 py-1 text-xs font-medium bg-white max-w-[140px]"
                      >
                        <option value="">Choose video...</option>
                        {CURATED_GALLERY.filter((item) => item.type === "video").map((v) => (
                          <option key={v.id} value={v.url}>{v.semanticName}</option>
                        ))}
                      </select>
                    </div>
                    {contentForm?.heroVideoUrl && (
                      <div className="aspect-video w-full rounded-xl overflow-hidden bg-black/5 border border-teal-900/10">
                        <video src={contentForm.heroVideoUrl} controls className="h-full w-full object-cover" />
                      </div>
                    )}
                  </div>

                  <div className="rounded-2xl border border-teal-900/10 bg-cream/30 p-3.5 space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-bold text-teal-900">
                        Hero Video Poster Image URL:
                      </label>
                      <label className="cursor-pointer rounded-lg bg-teal-900 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-teal-800 transition">
                        <span>📁 Upload Poster</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={async (e) => {
                            const f = e.target.files?.[0];
                            if (f) {
                              const url = await handleFileUpload(f, "images");
                              if (url) {
                                const updated = { ...contentForm, heroPosterUrl: url };
                                setContentForm(updated);
                                await handleSaveContent(undefined, updated);
                              }
                            }
                          }}
                        />
                      </label>
                    </div>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={contentForm?.heroPosterUrl || ""}
                        onChange={(e) => setContentForm({ ...contentForm, heroPosterUrl: e.target.value })}
                        className="w-full rounded-xl border border-teal-900/15 px-3 py-2 text-xs font-mono text-teal-950 bg-white"
                        placeholder="/media/poster-desktop.webp"
                      />
                      <select
                        value={contentForm?.heroPosterUrl || ""}
                        onChange={async (e) => {
                          if (!e.target.value) return;
                          const updated = { ...contentForm, heroPosterUrl: e.target.value };
                          setContentForm(updated);
                          await handleSaveContent(undefined, updated);
                        }}
                        className="rounded-xl border border-teal-900/15 px-2 py-1 text-xs font-medium bg-white max-w-[140px]"
                      >
                        <option value="">Choose photo...</option>
                        {CURATED_GALLERY.filter((item) => item.type === "image").map((img) => (
                          <option key={img.id} value={img.url}>{img.semanticName}</option>
                        ))}
                      </select>
                    </div>
                    {contentForm?.heroPosterUrl && (
                      <div className="aspect-video w-full rounded-xl overflow-hidden bg-black/5 border border-teal-900/10">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={contentForm.heroPosterUrl} alt="Hero Poster" className="h-full w-full object-cover" />
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* DOCUMENTARY VIDEO CHAPTERS */}
              <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-teal-900/10 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-teal-900/10 pb-3">
                  <div>
                    <h3 className="font-display text-base font-bold text-teal-900">
                      Documentary Video Chapters (Life in Motion)
                    </h3>
                    <p className="text-xs text-teal-950/60">
                      Manage authentic video chapters shown in the documentary reel on the homepage. Upload videos or choose from authentic Ashrama footage.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleAddChapter}
                      className="rounded-xl bg-teal-900 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-teal-800 transition cursor-pointer shrink-0"
                    >
                      + Add New Chapter
                    </button>
                    <button
                      type="button"
                      disabled={contentSaving}
                      onClick={() => void handleSaveContent()}
                      className="rounded-xl bg-saffron px-5 py-1.5 font-bold text-white hover:bg-saffron-dark transition text-xs cursor-pointer shadow-sm disabled:opacity-50"
                    >
                      {contentSaving ? "Saving..." : "💾 Save All Video Changes"}
                    </button>
                  </div>
                </div>

                <div className="space-y-4">
                  {(contentForm?.docChapters || []).map((chap: any, idx: number) => (
                    <div
                      key={chap.id || idx}
                      className="rounded-2xl border border-teal-900/10 bg-cream/40 p-4 space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-display text-xs font-bold text-saffron-dark uppercase">
                          Chapter {chap.number || `0${idx + 1}`}
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setSelectedVideoPreview(chap.videoSrc)}
                            className="rounded-lg bg-teal-900/10 px-2.5 py-1 text-[11px] font-bold text-teal-900 hover:bg-teal-900/20 cursor-pointer"
                          >
                            ▶ Play Video
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              await handleSaveContent();
                              setNotification(`Chapter ${chap.number || idx + 1} saved successfully!`);
                            }}
                            className="rounded-lg bg-teal-800 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-teal-700 transition cursor-pointer"
                          >
                            💾 Save Chapter
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteChapter(idx)}
                            className="rounded-lg bg-red-100 px-2.5 py-1 text-[11px] font-bold text-red-600 hover:bg-red-200 transition cursor-pointer"
                          >
                            Delete
                          </button>
                        </div>
                      </div>

                      <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                          <label className="block text-[11px] font-semibold text-teal-900/70 mb-0.5">
                            Chapter Title:
                          </label>
                          <input
                            type="text"
                            value={chap.title || ""}
                            onChange={(e) => {
                              const updated = [...(contentForm?.docChapters || [])];
                              updated[idx] = { ...updated[idx], title: e.target.value };
                              setContentForm({ ...contentForm, docChapters: updated });
                            }}
                            className="w-full rounded-xl border border-teal-900/15 px-3 py-1.5 text-xs font-semibold bg-white"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-semibold text-teal-900/70 mb-0.5">
                            Subtitle / Theme:
                          </label>
                          <input
                            type="text"
                            value={chap.subtitle || ""}
                            onChange={(e) => {
                              const updated = [...(contentForm?.docChapters || [])];
                              updated[idx] = { ...updated[idx], subtitle: e.target.value };
                              setContentForm({ ...contentForm, docChapters: updated });
                            }}
                            className="w-full rounded-xl border border-teal-900/15 px-3 py-1.5 text-xs bg-white"
                          />
                        </div>

                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <label className="text-[11px] font-bold text-teal-900/80">
                              Video File URL (.mp4):
                            </label>
                            <label className="cursor-pointer text-[11px] font-bold text-saffron-dark hover:text-saffron transition underline">
                              <span>📁 Upload Video</span>
                              <input
                                type="file"
                                accept="video/mp4,video/webm"
                                className="hidden"
                                onChange={async (e) => {
                                  const f = e.target.files?.[0];
                                  if (f) {
                                    const url = await handleFileUpload(f, "videos");
                                    if (url) {
                                      const updated = [...(contentForm?.docChapters || [])];
                                      updated[idx] = { ...updated[idx], videoSrc: url };
                                      setContentForm({ ...contentForm, docChapters: updated });
                                      await handleSaveContent(undefined, { ...contentForm, docChapters: updated });
                                    }
                                  }
                                }}
                              />
                            </label>
                          </div>
                          <div className="flex gap-2">
                            <input
                              type="text"
                              value={chap.videoSrc || ""}
                              onChange={(e) => {
                                const updated = [...(contentForm?.docChapters || [])];
                                updated[idx] = { ...updated[idx], videoSrc: e.target.value };
                                setContentForm({ ...contentForm, docChapters: updated });
                              }}
                              className="w-full rounded-xl border border-teal-900/15 px-3 py-1.5 text-xs font-mono bg-white"
                            />
                            <select
                              value={chap.videoSrc || ""}
                              onChange={async (e) => {
                                if (!e.target.value) return;
                                const updated = [...(contentForm?.docChapters || [])];
                                updated[idx] = { ...updated[idx], videoSrc: e.target.value };
                                setContentForm({ ...contentForm, docChapters: updated });
                                await handleSaveContent(undefined, { ...contentForm, docChapters: updated });
                              }}
                              className="rounded-xl border border-teal-900/15 px-2 py-1 text-[11px] font-medium bg-white max-w-[130px]"
                            >
                              <option value="">Choose video...</option>
                              {CURATED_GALLERY.filter((item) => item.type === "video").map((v) => (
                                <option key={v.id} value={v.url}>{v.semanticName}</option>
                              ))}
                            </select>
                          </div>
                        </div>

                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <label className="text-[11px] font-bold text-teal-900/80">
                              Poster Image URL:
                            </label>
                            <label className="cursor-pointer text-[11px] font-bold text-saffron-dark hover:text-saffron transition underline">
                              <span>📁 Upload Poster</span>
                              <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={async (e) => {
                                  const f = e.target.files?.[0];
                                  if (f) {
                                    const url = await handleFileUpload(f, "images");
                                    if (url) {
                                      const updated = [...(contentForm?.docChapters || [])];
                                      updated[idx] = { ...updated[idx], posterSrc: url };
                                      setContentForm({ ...contentForm, docChapters: updated });
                                      await handleSaveContent(undefined, { ...contentForm, docChapters: updated });
                                    }
                                  }
                                }}
                              />
                            </label>
                          </div>
                          <div className="flex gap-2">
                            <input
                              type="text"
                              value={chap.posterSrc || ""}
                              onChange={(e) => {
                                const updated = [...(contentForm?.docChapters || [])];
                                updated[idx] = { ...updated[idx], posterSrc: e.target.value };
                                setContentForm({ ...contentForm, docChapters: updated });
                              }}
                              className="w-full rounded-xl border border-teal-900/15 px-3 py-1.5 text-xs font-mono bg-white"
                            />
                            <select
                              value={chap.posterSrc || ""}
                              onChange={async (e) => {
                                if (!e.target.value) return;
                                const updated = [...(contentForm?.docChapters || [])];
                                updated[idx] = { ...updated[idx], posterSrc: e.target.value };
                                setContentForm({ ...contentForm, docChapters: updated });
                                await handleSaveContent(undefined, { ...contentForm, docChapters: updated });
                              }}
                              className="rounded-xl border border-teal-900/15 px-2 py-1 text-[11px] font-medium bg-white max-w-[130px]"
                            >
                              <option value="">Choose photo...</option>
                              {CURATED_GALLERY.filter((item) => item.type === "image").map((img) => (
                                <option key={img.id} value={img.url}>{img.semanticName}</option>
                              ))}
                            </select>
                          </div>
                          {chap.posterSrc && (
                            <div className="mt-1.5 flex items-center gap-2">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img src={chap.posterSrc} alt="Poster preview" className="h-9 w-14 rounded-lg object-cover border border-teal-900/15" />
                              <span className="text-[10px] text-teal-900/60 font-mono truncate">{chap.posterSrc}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="button"
                    disabled={contentSaving}
                    onClick={() => void handleSaveContent()}
                    className="rounded-xl bg-saffron px-6 py-2.5 font-bold text-white hover:bg-saffron-dark transition text-xs cursor-pointer shadow-xs disabled:opacity-50"
                  >
                    {contentSaving ? "Saving..." : "Save All Video Changes"}
                  </button>
                </div>
              </div>

              {/* TODAY AT JANASEVA UPDATES & MOMENTS MANAGER */}
              <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-teal-900/10 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-teal-900/10 pb-3">
                  <div>
                    <h3 className="font-display text-base font-bold text-teal-900">
                      Today at Janaseva Daily Moments ({todayUpdatesList.length} Published)
                    </h3>
                    <p className="text-xs text-teal-950/60">
                      Manage all daily photos and updates published to the live &ldquo;Today&rdquo; section and home ticker.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => void loadTodayUpdatesList()}
                      className="rounded-xl bg-cream px-3 py-1.5 text-xs font-bold text-teal-900 hover:bg-sand transition cursor-pointer"
                    >
                      Refresh List
                    </button>
                    <button
                      type="button"
                      onClick={() => setDailyPhotoModalOpen(true)}
                      className="rounded-xl bg-saffron px-3.5 py-1.5 text-xs font-bold text-white hover:bg-saffron-dark transition cursor-pointer"
                    >
                      + Post Today&apos;s Photo
                    </button>
                  </div>
                </div>

                {todayUpdatesLoading ? (
                  <p className="text-xs text-teal-900/60 py-4 font-semibold">Loading moments...</p>
                ) : todayUpdatesList.length === 0 ? (
                  <p className="text-xs text-teal-950/60 py-4 text-center">No daily moments published yet. Click &ldquo;+ Post Today&apos;s Photo&rdquo; to create the first one.</p>
                ) : (
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {todayUpdatesList.map((u) => (
                      <div
                        key={u.id}
                        className="rounded-2xl border border-teal-900/10 p-3.5 bg-cream/20 hover:bg-cream/50 transition flex flex-col justify-between space-y-3"
                      >
                        <div className="space-y-2">
                          <div className="relative aspect-video w-full rounded-xl overflow-hidden bg-teal-900/10">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={u.imageUrl || "/media/hero-star-hearts.jpg"}
                              alt={u.title}
                              className="h-full w-full object-cover"
                            />
                            <span className="absolute top-2 left-2 rounded-md bg-teal-950/80 px-2 py-0.5 text-[9px] font-bold text-white uppercase tracking-wider">
                              {u.category}
                            </span>
                            <span className={`absolute top-2 right-2 rounded-md px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider ${
                              u.status === "published" ? "bg-emerald-600 text-white" : "bg-amber-600 text-white"
                            }`}>
                              {u.status}
                            </span>
                          </div>

                          <h5 className="font-display text-xs font-bold text-teal-950 line-clamp-1">
                            {u.title}
                          </h5>
                          <p className="text-[11px] text-teal-900/70 line-clamp-2 leading-relaxed">
                            {u.body}
                          </p>
                          <p className="text-[10px] text-teal-900/50 font-mono">
                            {u.publishedAt ? new Date(u.publishedAt).toLocaleString("en-IN") : ""}
                          </p>
                        </div>

                        <div className="pt-2 border-t border-teal-900/10 flex items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => setEditingTodayUpdate(u)}
                            className="rounded-xl bg-teal-900/10 px-3 py-1 text-xs font-bold text-teal-900 hover:bg-teal-900/20 transition cursor-pointer"
                          >
                            Edit Moment
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteTodayUpdate(u.id)}
                            className="rounded-xl bg-red-100 px-3 py-1 text-xs font-bold text-red-600 hover:bg-red-200 transition cursor-pointer"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* LIVE DATABASE MEDIA ASSETS (POSTGRESQL) */}
              <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-teal-900/10 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse" />
                      <h3 className="font-display text-base font-bold text-teal-900">
                        Live Database Media Assets ({dbMediaList.length} stored in DB)
                      </h3>
                    </div>
                    <p className="text-xs text-teal-950/60 mt-0.5">
                      Dynamically stored in PostgreSQL database. Any photo or video published here is instantly available on the website gallery.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void loadMediaAssets()}
                    disabled={dbMediaLoading}
                    className="self-start sm:self-auto rounded-xl bg-teal-900/10 px-3 py-1.5 text-xs font-bold text-teal-900 hover:bg-teal-900/20 transition cursor-pointer"
                  >
                    {dbMediaLoading ? "Refreshing..." : "↻ Refresh DB Assets"}
                  </button>
                </div>

                {dbMediaLoading && dbMediaList.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-teal-900/20 p-8 text-center text-xs text-teal-900/60">
                    Loading media assets from database...
                  </div>
                ) : dbMediaList.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-teal-900/20 p-6 text-center text-xs text-teal-900/60">
                    No custom media uploaded to the database yet. Use the Universal Media Uploader above and click <span className="font-bold text-saffron">🌟 + Publish to Live Gallery</span>.
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3.5">
                    {dbMediaList.map((asset) => (
                      <div
                        key={asset.id}
                        className="group rounded-2xl border border-teal-900/10 bg-cream/30 p-2.5 flex flex-col justify-between hover:shadow-md transition"
                      >
                        <div className="space-y-2">
                          <div className="relative aspect-video w-full rounded-xl overflow-hidden bg-teal-950/5">
                            {asset.kind === "video" || asset.publicUrl?.match(/\.(mp4|webm|mov)$/i) ? (
                              <video
                                src={asset.publicUrl}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={asset.publicUrl}
                                alt={asset.altText || "Ashrama media"}
                                className="h-full w-full object-cover"
                              />
                            )}
                            <span className="absolute top-1.5 left-1.5 rounded-md bg-teal-950/80 px-1.5 py-0.5 text-[9px] font-bold text-white uppercase tracking-wider">
                              {asset.kind || "image"}
                            </span>
                            <span className="absolute top-1.5 right-1.5 rounded-md bg-emerald-600/90 px-1.5 py-0.5 text-[9px] font-bold text-white">
                              {asset.status || "LIVE"}
                            </span>
                          </div>

                          <div>
                            <p className="text-xs font-bold text-teal-900 line-clamp-1" title={asset.altText || asset.caption}>
                              {asset.caption || asset.altText || "Untitled Asset"}
                            </p>
                            <p className="text-[10px] text-teal-900/60">
                              {asset.credit || "Ashrama Resident"}
                            </p>
                            <p className="text-[9px] font-mono text-teal-900/40">
                              {asset.createdAt ? new Date(asset.createdAt).toLocaleDateString("en-IN") : ""}
                            </p>
                          </div>
                        </div>

                        <div className="pt-2 mt-2 border-t border-teal-900/10 flex items-center justify-between gap-1 flex-wrap">
                          <button
                            type="button"
                            onClick={() => {
                              if (typeof navigator !== "undefined" && navigator.clipboard) {
                                navigator.clipboard.writeText(asset.publicUrl);
                                setNotification("Copied media URL to clipboard!");
                              }
                            }}
                            className="rounded-lg bg-teal-900/10 px-2 py-1 text-[10px] font-bold text-teal-900 hover:bg-teal-900/20 transition cursor-pointer"
                          >
                            Copy URL
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingDbMedia(asset)}
                            className="rounded-lg bg-teal-900 text-white px-2 py-1 text-[10px] font-bold hover:bg-teal-950 transition cursor-pointer"
                          >
                            ✏️ Edit Details
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteMediaAsset(asset.id)}
                            className="rounded-lg bg-red-100 px-2 py-1 text-[10px] font-bold text-red-600 hover:bg-red-200 transition cursor-pointer"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* LOCAL MEDIA REPOSITORY GALLERY */}
              <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-teal-900/10 space-y-4">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                  <div>
                    <h3 className="font-display text-base font-bold text-teal-900">
                      Ashrama Media Gallery &amp; Video Library ({CURATED_GALLERY.length} Authentic Assets)
                    </h3>
                    <p className="text-xs text-teal-950/60">
                      All verified photos and videos of our 25 resident boys in Thurahalli, Bangalore. Upload new files, or assign existing media to Hero &amp; Chapters with 1 click.
                    </p>
                  </div>
                  <div className="w-full md:w-72">
                    <input
                      type="text"
                      placeholder="Search by filename, title, kannada..."
                      value={mediaSearchQuery}
                      onChange={(e) => setMediaSearchQuery(e.target.value)}
                      className="w-full rounded-xl border border-teal-900/20 bg-cream/30 px-3.5 py-2 text-xs font-medium text-teal-950 placeholder:text-teal-950/40 focus:outline-none focus:ring-2 focus:ring-teal-900"
                    />
                  </div>
                </div>

                {/* Direct Upload Vault Bar */}
                <div className="rounded-2xl border-2 border-dashed border-teal-900/25 bg-teal-950/5 p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-900 text-white text-lg">
                      📤
                    </span>
                    <div>
                      <p className="text-xs font-bold text-teal-900">Upload New Photo or Video to Ashrama Media Vault</p>
                      <p className="text-[11px] text-teal-950/70">
                        Supports MP4, WEBM, JPG, PNG up to 50MB. Instantly saved to secure Ashrama storage.
                      </p>
                    </div>
                  </div>
                  <label className="inline-flex items-center gap-2 cursor-pointer rounded-xl bg-teal-900 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-teal-950 transition shrink-0">
                    <input
                      type="file"
                      accept="image/*,video/mp4,video/webm"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const cat = file.type.startsWith("video/") ? "videos" : "images";
                          const url = await handleFileUpload(file, cat);
                          if (url) {
                            navigator.clipboard?.writeText(url);
                            setNotification(`Uploaded: ${url} (Copied to clipboard!)`);
                          }
                        }
                      }}
                    />
                    <span>{uploading ? "⏳ Uploading..." : "📁 Browse & Upload Media"}</span>
                  </label>
                </div>

                {/* Category Filter Pills */}
                <div className="flex items-center gap-1.5 overflow-x-auto pb-2 no-scrollbar">
                  {[
                    { id: "all", label: "🌟 All Assets" },
                    { id: "Annadana & Meals", label: "🍲 Annadana" },
                    { id: "Vidya & Education", label: "📚 Vidya" },
                    { id: "Birthdays & Celebrations", label: "🎂 Birthdays" },
                    { id: "Patriotic & National", label: "🇮🇳 Patriotic" },
                    { id: "Festivals & Spiritual", label: "🪔 Festivals" },
                    { id: "Yoga & Health", label: "🧘 Yoga & Health" },
                    { id: "Sports & Play", label: "🏏 Sports" },
                    { id: "Our 25 Boys", label: "👦 Our 25 Boys" },
                    { id: "Live Videos", label: "▶ Live Videos" },
                  ].map((cat) => {
                    const isSelected = mediaCategoryFilter === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setMediaCategoryFilter(cat.id)}
                        className={`shrink-0 rounded-xl px-3 py-1.5 text-[11px] font-bold transition ${
                          isSelected
                            ? "bg-teal-900 text-white"
                            : "bg-cream/40 text-teal-950/70 border border-teal-900/10 hover:bg-cream"
                        }`}
                      >
                        {cat.label}
                      </button>
                    );
                  })}
                </div>

                {/* Grid */}
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
                  {CURATED_GALLERY.filter((item) => {
                    const matchCat = mediaCategoryFilter === "all" || item.category === mediaCategoryFilter;
                    const q = mediaSearchQuery.toLowerCase().trim();
                    const matchSearch =
                      !q ||
                      item.semanticName.toLowerCase().includes(q) ||
                      item.title.toLowerCase().includes(q) ||
                      item.kannada.toLowerCase().includes(q) ||
                      item.category.toLowerCase().includes(q);
                    return matchCat && matchSearch;
                  }).map((item) => (
                    <div
                      key={item.id}
                      className="group relative rounded-xl border border-teal-900/10 p-2.5 text-center bg-cream/20 hover:bg-cream/60 transition flex flex-col justify-between"
                    >
                      <div>
                        <div
                          className="aspect-video w-full rounded-lg bg-teal-950/10 flex items-center justify-center overflow-hidden mb-1.5 relative cursor-pointer"
                          onClick={() => {
                            if (item.type === "video") setSelectedVideoPreview(item.url);
                            else setSelectedImagePreview({ url: item.url, title: item.title, kannada: item.kannada, desc: item.description });
                          }}
                        >
                          {item.type === "video" ? (
                            <>
                              <video src={item.url} preload="metadata" className="h-full w-full object-cover" />
                              <div className="absolute inset-0 bg-black/25 flex items-center justify-center">
                                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-saffron text-white shadow">
                                  <svg className="h-3.5 w-3.5 fill-current ml-0.5" viewBox="0 0 24 24">
                                    <path d="M8 5v14l11-7z" />
                                  </svg>
                                </span>
                              </div>
                            </>
                          ) : (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={item.url} alt={item.semanticName} className="h-full w-full object-cover group-hover:scale-105 transition duration-200" />
                          )}
                          <span className="absolute bottom-1 right-1 rounded-sm bg-teal-950/80 px-1 py-0.2 text-[8px] font-bold text-white uppercase">
                            {item.type === "video" ? "Video" : "Photo"}
                          </span>
                        </div>

                        <p className="font-mono text-[10px] text-teal-950 truncate font-bold text-left" title={item.semanticName}>
                          {item.semanticName}
                        </p>
                        <p className="text-[10px] text-teal-900/70 truncate text-left font-medium" title={item.title}>
                          {item.title}
                        </p>
                      </div>

                      <div className="mt-2 pt-2 border-t border-teal-900/10 flex flex-col gap-1">
                        <div className="grid grid-cols-2 gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              navigator.clipboard?.writeText(item.url);
                              setNotification(`Copied path: ${item.url}`);
                            }}
                            className="rounded-lg bg-white border border-teal-900/15 py-1 text-[9.5px] text-teal-900 font-bold hover:bg-cream transition"
                          >
                            Copy Path
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (item.type === "video") setSelectedVideoPreview(item.url);
                              else setSelectedImagePreview({ url: item.url, title: item.title, kannada: item.kannada, desc: item.description });
                            }}
                            className="rounded-lg bg-teal-900 text-white py-1 text-[9.5px] font-bold hover:bg-teal-950 transition"
                          >
                            {item.type === "video" ? "▶ Play" : "🔍 Preview"}
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            setCustomizingCuratedItem({
                              id: item.id,
                              semanticName: item.semanticName,
                              title: item.title,
                              kannada: item.kannada,
                              description: item.description,
                              category: item.category,
                              url: item.url,
                              type: item.type,
                            })
                          }
                          className="rounded-lg bg-gold/90 hover:bg-gold text-teal-950 py-1 px-1.5 text-[9.5px] font-bold transition flex items-center justify-center gap-1 shadow-2xs cursor-pointer"
                        >
                          <span>✏️ Customize Text &amp; Details</span>
                        </button>

                        {/* Quick 1-Click Assignment Actions */}
                        {item.type === "video" ? (
                          <>
                            <button
                              type="button"
                              onClick={async () => {
                                const updated = { ...contentForm, heroVideoUrl: item.url };
                                setContentForm(updated);
                                await handleSaveContent(undefined, updated);
                                setNotification(`✅ Assigned & Saved as Hero Video: ${item.semanticName}`);
                              }}
                              className="rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white py-1 px-1.5 text-[9px] font-bold transition flex items-center justify-center gap-1"
                            >
                              <span>⭐ Set as Hero Video</span>
                            </button>
                            <select
                              defaultValue=""
                              onChange={async (e) => {
                                const chIdx = parseInt(e.target.value, 10);
                                if (!isNaN(chIdx) && contentForm?.chapters?.[chIdx]) {
                                  const chs = [...contentForm.chapters];
                                  chs[chIdx] = { ...chs[chIdx], videoSrc: item.url };
                                  const updated = { ...contentForm, chapters: chs };
                                  setContentForm(updated);
                                  await handleSaveContent(undefined, updated);
                                  setNotification(`✅ Chapter ${chIdx + 1} video updated & saved!`);
                                  e.target.value = "";
                                }
                              }}
                              className="w-full rounded-lg border border-teal-900/20 bg-white py-1 px-1 text-[9px] font-bold text-teal-900"
                            >
                              <option value="" disabled>🎬 Assign to Chapter ▾</option>
                              {(contentForm?.chapters || []).map((ch: any, idx: number) => (
                                <option key={idx} value={idx}>
                                  Set Ch {idx + 1}: {ch.title?.slice(0, 18)}...
                                </option>
                              ))}
                            </select>
                            <button
                              type="button"
                              onClick={async () => {
                                const updated = { ...contentForm, volunteerVideoUrl: item.url };
                                setContentForm(updated);
                                await handleSaveContent(undefined, updated);
                                setNotification(`✅ Set as Volunteer Story Video!`);
                              }}
                              className="rounded-lg bg-teal-800 hover:bg-teal-900 text-white py-0.5 px-1 text-[8.5px] font-bold transition text-center"
                            >
                              🤝 Set Volunteer Video
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={async () => {
                                const updated = { ...contentForm, heroPosterUrl: item.url };
                                setContentForm(updated);
                                await handleSaveContent(undefined, updated);
                                setNotification(`✅ Assigned & Saved as Hero Poster: ${item.semanticName}`);
                              }}
                              className="rounded-lg bg-amber-600 hover:bg-amber-700 text-white py-1 px-1.5 text-[9px] font-bold transition flex items-center justify-center gap-1"
                            >
                              <span>🖼 Set as Hero Poster</span>
                            </button>
                            <select
                              defaultValue=""
                              onChange={async (e) => {
                                const chIdx = parseInt(e.target.value, 10);
                                if (!isNaN(chIdx) && contentForm?.chapters?.[chIdx]) {
                                  const chs = [...contentForm.chapters];
                                  chs[chIdx] = { ...chs[chIdx], posterSrc: item.url };
                                  const updated = { ...contentForm, chapters: chs };
                                  setContentForm(updated);
                                  await handleSaveContent(undefined, updated);
                                  setNotification(`✅ Chapter ${chIdx + 1} poster updated & saved!`);
                                  e.target.value = "";
                                }
                              }}
                              className="w-full rounded-lg border border-teal-900/20 bg-white py-1 px-1 text-[9px] font-bold text-teal-900"
                            >
                              <option value="" disabled>🎬 Set Chapter Poster ▾</option>
                              {(contentForm?.chapters || []).map((ch: any, idx: number) => (
                                <option key={idx} value={idx}>
                                  Set Ch {idx + 1} Poster: {ch.title?.slice(0, 18)}...
                                </option>
                              ))}
                            </select>
                            <button
                              type="button"
                              onClick={async () => {
                                const updated = { ...contentForm, volunteerPhotoUrl: item.url };
                                setContentForm(updated);
                                await handleSaveContent(undefined, updated);
                                setNotification(`✅ Set as Volunteer Card Photo!`);
                              }}
                              className="rounded-lg bg-teal-800 hover:bg-teal-900 text-white py-0.5 px-1 text-[8.5px] font-bold transition text-center"
                            >
                              🤝 Set Volunteer Photo
                            </button>
                          </>
                        )}

                        {/* Replace File uploader */}
                        <label className="rounded-lg border border-dashed border-teal-900/30 bg-cream/30 hover:bg-cream text-teal-950 py-0.5 text-[8.5px] font-bold cursor-pointer text-center transition block">
                          <input
                            type="file"
                            accept={item.type === "video" ? "video/mp4,video/webm" : "image/*"}
                            className="hidden"
                            onChange={async (e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                const cat = item.type === "video" ? "videos" : "images";
                                const url = await handleFileUpload(file, cat);
                                if (url) {
                                  navigator.clipboard?.writeText(url);
                                  setNotification(`Uploaded replacement: ${url} (Copied to clipboard!)`);
                                }
                              }
                            }}
                          />
                          <span>📁 Replace File</span>
                        </label>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Embedded Video Preview Modal */}
          {selectedVideoPreview && (
            <div className="fixed inset-0 z-[100] flex flex-col justify-end sm:justify-center sm:items-center p-0 sm:p-4 bg-teal-950/85 backdrop-blur-xs animate-fadeIn">
              <div className="w-full max-w-2xl overflow-hidden rounded-t-3xl sm:rounded-3xl bg-teal-950 p-4 shadow-2xl max-h-[92vh] overflow-y-auto">
                <div className="sm:hidden mx-auto w-12 h-1.5 rounded-full bg-white/20 mb-3 shrink-0" />
                <div className="flex items-center justify-between pb-3 text-white border-b border-white/10">
                  <p className="font-mono text-xs font-bold text-gold truncate">
                    Preview: {selectedVideoPreview}
                  </p>
                  <button
                    type="button"
                    onClick={() => setSelectedVideoPreview(null)}
                    className="rounded-lg bg-white/10 px-3 py-1 text-xs font-bold text-white hover:bg-white/20"
                  >
                    Close
                  </button>
                </div>
                <div className="mt-3 aspect-video w-full overflow-hidden rounded-2xl bg-black">
                  <video
                    src={selectedVideoPreview}
                    controls
                    autoPlay
                    className="h-full w-full object-contain"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Embedded Image Preview Modal */}
          {selectedImagePreview && (
            <div
              className="fixed inset-0 z-[100] flex flex-col justify-end sm:justify-center sm:items-center p-0 sm:p-4 bg-black/85 backdrop-blur-xs animate-fadeIn"
              onClick={() => setSelectedImagePreview(null)}
            >
              <div
                className="w-full max-w-2xl overflow-hidden rounded-t-3xl sm:rounded-3xl bg-teal-950 p-4 shadow-2xl ring-1 ring-white/10 max-h-[92vh] overflow-y-auto"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="sm:hidden mx-auto w-12 h-1.5 rounded-full bg-white/20 mb-3 shrink-0" />
                <div className="flex items-center justify-between pb-3 text-white border-b border-white/10">
                  <div className="min-w-0 pr-2">
                    <p className="font-display text-sm font-bold text-white truncate">
                      {selectedImagePreview.title}
                    </p>
                    {selectedImagePreview.kannada && (
                      <p className="text-xs text-gold truncate">{selectedImagePreview.kannada}</p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedImagePreview(null)}
                    className="rounded-lg bg-white/10 px-3 py-1 text-xs font-bold text-white hover:bg-white/20 shrink-0"
                  >
                    Close
                  </button>
                </div>
                <div className="mt-3 max-h-[60vh] w-full overflow-hidden rounded-2xl bg-black/50 flex items-center justify-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={selectedImagePreview.url}
                    alt={selectedImagePreview.title}
                    className="max-h-[60vh] w-full object-contain"
                  />
                </div>
                <div className="mt-3 pt-2 border-t border-white/10 flex items-center justify-between text-xs">
                  <code className="text-white/70 font-mono text-[11px] truncate">{selectedImagePreview.url}</code>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(selectedImagePreview.url);
                      setNotification(`Copied path: ${selectedImagePreview.url}`);
                    }}
                    className="rounded-lg bg-gold px-3 py-1 font-bold text-teal-950 hover:bg-gold/90 shrink-0"
                  >
                    Copy Path
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ==================== 5. IMPACT CATALOGS (E-COM) ==================== */}
      {activeTab === "catalogs" && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-display text-base font-bold text-teal-900">
                Impact Need Catalogs & Schemes Management
              </h3>
              <p className="text-xs text-teal-950/60">
                Add, edit, and control donation products, prices, marketing tiers, and photos/videos.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setNewCatalogOpen(!newCatalogOpen)}
              className="rounded-xl bg-teal-900 px-4 py-2 text-xs font-bold text-white hover:bg-teal-800 transition"
            >
              {newCatalogOpen ? "Cancel" : "+ Add New Need"}
            </button>
          </div>

          {/* New Catalog Form */}
          {newCatalogOpen && (
            <form onSubmit={createCatalogItem} className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-teal-900/10 space-y-4">
              <h4 className="font-display text-sm font-bold text-teal-950 border-b pb-2">New Impact Product</h4>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold text-teal-900/70 mb-1">Title / Name:</label>
                  <input name="name" required placeholder="e.g. Special Holiday Annadana Meal" className="w-full rounded-xl border p-2 text-xs font-semibold" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-teal-900/70 mb-1">Category:</label>
                  <select name="category" className="w-full rounded-xl border p-2 text-xs">
                    {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-teal-900/70 mb-1">Unit Price (₹):</label>
                  <input name="unitPrice" type="number" required placeholder="100" className="w-full rounded-xl border p-2 text-xs font-bold font-mono" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-teal-900/70 mb-1">Unit Label:</label>
                  <input name="unitLabel" placeholder="meal / kit / month" className="w-full rounded-xl border p-2 text-xs" />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-teal-900/70 mb-1">Description:</label>
                  <textarea name="description" rows={2} required placeholder="Detailed emotional and operational description..." className="w-full rounded-xl border p-2 text-xs" />
                </div>
                <div className="sm:col-span-2 rounded-2xl bg-cream/40 p-3.5 border border-teal-900/10 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-teal-900">Featured Image &amp; Photo Selector:</label>
                    {newCatalogImageUrl && (
                      <button
                        type="button"
                        onClick={() => setNewCatalogImageUrl("")}
                        className="text-[11px] font-bold text-red-600 hover:underline"
                      >
                        ✕ Clear Selection
                      </button>
                    )}
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="relative h-20 w-28 shrink-0 overflow-hidden rounded-xl bg-teal-950 border border-teal-900/15">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={newCatalogImageUrl || "/media/real-warm-milk-mugs.jpg"}
                        alt="Preview"
                        className="h-full w-full object-cover"
                        onError={(e) => { e.currentTarget.src = "/media/real-warm-milk-mugs.jpg"; }}
                      />
                    </div>
                    <div className="space-y-2 flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <label className="cursor-pointer inline-flex items-center gap-1.5 rounded-xl bg-teal-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-teal-800 transition">
                          <span>📁 Upload Image</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={async (e) => {
                              const f = e.target.files?.[0];
                              if (f) {
                                const url = await handleFileUpload(f, "images");
                                if (url) setNewCatalogImageUrl(url);
                              }
                            }}
                          />
                        </label>
                        <span className="text-[11px] text-teal-900/60 font-semibold">or select verified Ashrama photo:</span>
                      </div>
                      <select
                        value={newCatalogImageUrl}
                        onChange={(e) => setNewCatalogImageUrl(e.target.value)}
                        className="w-full rounded-xl border bg-white p-2 text-xs font-semibold text-teal-950"
                      >
                        <option value="">-- Choose from Ashrama Verified Photo Library --</option>
                        {ASHRAMA_PRESET_PHOTOS.map((p) => (
                          <option key={p.url} value={p.url}>{p.label}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-teal-900/70 mb-0.5">Custom Image URL / Path:</label>
                    <input
                      name="imageUrl"
                      value={newCatalogImageUrl}
                      onChange={(e) => setNewCatalogImageUrl(e.target.value)}
                      placeholder="/media/real-warm-milk-mugs.jpg or https://..."
                      className="w-full rounded-xl border p-2 text-xs font-mono"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-teal-900/70 mb-1">Gallery Media URLs (comma-separated):</label>
                  <input name="gallery" placeholder="/media/real-warm-milk-mugs.jpg, /media/real-milk-bananas-snack.jpg" className="w-full rounded-xl border p-2 text-xs font-mono" />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-teal-900/70 mb-1">Accounting / Allocation Meaning:</label>
                  <textarea name="accountingMeaning" rows={2} placeholder="e.g. 100% groceries & child nutrition ledger" className="w-full rounded-xl border p-2 text-xs" />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-teal-900/70 mb-1">On-Ground Operational Meaning:</label>
                  <textarea name="operationalMeaning" rows={2} placeholder="e.g. Direct kitchen inventory, grocery purchase vouchers & cook salary" className="w-full rounded-xl border p-2 text-xs" />
                </div>
                <div className="sm:col-span-2 flex flex-wrap items-center gap-4 pt-1">
                  <label className="flex items-center gap-2 text-xs font-bold text-teal-950 cursor-pointer">
                    <input type="checkbox" name="todayNeed" className="rounded" /> Today Need (Urgent Flag)
                  </label>
                  <label className="flex items-center gap-2 text-xs font-bold text-teal-950 cursor-pointer">
                    <input type="checkbox" name="featured" className="rounded" /> Featured Product
                  </label>
                  <label className="flex items-center gap-2 text-xs font-bold text-teal-950 cursor-pointer">
                    <input type="checkbox" name="futureFlag" className="rounded" /> Future Project
                  </label>
                </div>
              </div>
              <button type="submit" className="rounded-xl bg-saffron px-5 py-2.5 text-xs font-bold text-white hover:bg-saffron-dark transition">
                Create Impact Need
              </button>
            </form>
          )}

          {/* Catalog Items Listing */}
          {catalogsLoading ? (
            <p className="text-xs font-semibold text-teal-900/60 py-4">Loading impact catalogue items...</p>
          ) : (
            <div className="space-y-3">
              {catalogs.map((item) => (
                <div key={item.id} className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-teal-900/10 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-teal-900 border border-teal-900/15">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.imageUrl || "/media/real-warm-milk-mugs.jpg"}
                        alt={item.name}
                        className="h-full w-full object-cover"
                        onError={(e) => {
                          e.currentTarget.src = "/media/real-warm-milk-mugs.jpg";
                        }}
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <strong className="text-teal-950 text-sm truncate">{item.name}</strong>
                        {item.todayNeed && <span className="rounded bg-saffron/15 px-1.5 py-0.5 text-[10px] font-bold text-saffron-dark">Today Need</span>}
                      </div>
                      <p className="text-xs text-teal-950/60 mt-0.5">
                        {formatINR(item.unitPrice)} / {item.unitLabel || "unit"} · {item.category} · Status:{" "}
                        <span className={item.active ? "text-emerald-700 font-bold" : "text-red-600"}>
                          {item.active ? "Active" : "Inactive"}
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setEditingCatalog(item)}
                      className="rounded-xl border border-teal-900/20 bg-cream px-3 py-1.5 text-xs font-bold text-teal-900 hover:bg-sand transition cursor-pointer"
                    >
                      Edit Details &amp; Schemes
                    </button>
                    <button
                      type="button"
                      onClick={() => patchCatalogItem(item.id, { todayNeed: !item.todayNeed })}
                      className="rounded-xl bg-saffron px-3 py-1.5 text-xs font-bold text-white hover:bg-saffron-dark transition cursor-pointer"
                    >
                      {item.todayNeed ? "Unmark Need" : "Mark Today"}
                    </button>
                    <button
                      type="button"
                      onClick={() => patchCatalogItem(item.id, { active: !item.active })}
                      className={`rounded-xl px-3 py-1.5 text-xs font-bold text-white transition cursor-pointer ${
                        item.active ? "bg-teal-950 hover:bg-teal-900" : "bg-emerald-700 hover:bg-emerald-800"
                      }`}
                    >
                      {item.active ? "Deactivate" : "Activate"}
                    </button>
                    <button
                      type="button"
                      onClick={() => void deleteCatalogItem(item.id, item.name)}
                      className="rounded-xl border border-red-200 bg-red-50 hover:bg-red-600 px-3 py-1.5 text-xs font-bold text-red-700 hover:text-white transition cursor-pointer"
                      title="Permanently delete this impact need"
                    >
                      🗑️ Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Edit Catalog Modal */}
          {editingCatalog && (
            <div className="fixed inset-0 z-[100] flex flex-col justify-end sm:justify-center sm:items-center p-0 sm:p-4 bg-teal-950/70 backdrop-blur-xs animate-fadeIn">
              <div className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-white p-5 sm:p-6 shadow-2xl ring-1 ring-teal-900/10">
                <div className="sm:hidden mx-auto w-12 h-1.5 rounded-full bg-teal-900/20 mb-3 shrink-0" />
                <div className="flex items-center justify-between border-b pb-3 mb-4">
                  <h4 className="font-display text-base font-bold text-teal-950">
                    Edit: {editingCatalog.name}
                  </h4>
                  <button type="button" onClick={() => setEditingCatalog(null)} className="font-bold text-gray-500 hover:text-black">
                    ✕
                  </button>
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const fd = new FormData(e.currentTarget);
                    void patchCatalogItem(editingCatalog.id, {
                      name: fd.get("name"),
                      description: fd.get("description"),
                      category: fd.get("category"),
                      unitPrice: Number(fd.get("unitPrice")),
                      unitLabel: fd.get("unitLabel"),
                      imageUrl: fd.get("imageUrl"),
                      gallery: fd.get("gallery") || null,
                      schemes: fd.get("schemes") || null,
                      accountingMeaning: fd.get("accountingMeaning") || null,
                      operationalMeaning: fd.get("operationalMeaning") || null,
                      todayNeed: fd.get("todayNeed") === "on",
                      featured: fd.get("featured") === "on",
                      futureFlag: fd.get("futureFlag") === "on",
                      active: fd.get("active") === "on",
                      sortOrder: Number(fd.get("sortOrder") || 0),
                    });
                  }}
                  className="space-y-3"
                >
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-bold text-teal-900/70 mb-1">Title:</label>
                      <input name="name" defaultValue={editingCatalog.name} required className="w-full rounded-xl border p-2 text-xs font-semibold" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-teal-900/70 mb-1">Category:</label>
                      <select name="category" defaultValue={editingCatalog.category} className="w-full rounded-xl border p-2 text-xs">
                        {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-teal-900/70 mb-1">Unit Price (₹):</label>
                      <input name="unitPrice" type="number" defaultValue={editingCatalog.unitPrice} required className="w-full rounded-xl border p-2 text-xs font-mono font-bold" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-teal-900/70 mb-1">Unit Label:</label>
                      <input name="unitLabel" defaultValue={editingCatalog.unitLabel || "unit"} className="w-full rounded-xl border p-2 text-xs" />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-bold text-teal-900/70 mb-1">Description:</label>
                      <textarea name="description" rows={3} defaultValue={editingCatalog.description} className="w-full rounded-xl border p-2 text-xs" />
                    </div>
                    <div className="sm:col-span-2 rounded-2xl bg-cream/40 p-3.5 border border-teal-900/10 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-bold text-teal-900">Featured Photo &amp; Media Selector:</label>
                        {editingCatalog.imageUrl && (
                          <button
                            type="button"
                            onClick={() => setEditingCatalog({ ...editingCatalog, imageUrl: "" })}
                            className="text-[11px] font-bold text-red-600 hover:underline cursor-pointer"
                          >
                            ✕ Remove Photo
                          </button>
                        )}
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="relative h-20 w-28 shrink-0 overflow-hidden rounded-xl bg-teal-950 border border-teal-900/15">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={editingCatalog.imageUrl || "/media/real-warm-milk-mugs.jpg"}
                            alt={editingCatalog.name}
                            className="h-full w-full object-cover"
                            onError={(e) => {
                              e.currentTarget.src = "/media/real-warm-milk-mugs.jpg";
                            }}
                          />
                        </div>
                        <div className="space-y-2 flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <label className="cursor-pointer inline-flex items-center gap-1.5 rounded-xl bg-teal-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-teal-800 transition">
                              <span>📁 Upload New Image</span>
                              <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={async (e) => {
                                  const f = e.target.files?.[0];
                                  if (f) {
                                    const url = await handleFileUpload(f, "images");
                                    if (url) setEditingCatalog({ ...editingCatalog, imageUrl: url });
                                  }
                                }}
                              />
                            </label>
                            <span className="text-[11px] text-teal-900/60 font-semibold">or choose verified Ashrama photo:</span>
                          </div>
                          <select
                            value={editingCatalog.imageUrl || ""}
                            onChange={(e) => setEditingCatalog({ ...editingCatalog, imageUrl: e.target.value })}
                            className="w-full rounded-xl border bg-white p-2 text-xs font-semibold text-teal-950"
                          >
                            <option value="">-- Choose from Ashrama Verified Photo Library --</option>
                            {ASHRAMA_PRESET_PHOTOS.map((p) => (
                              <option key={p.url} value={p.url}>{p.label}</option>
                            ))}
                          </select>
                        </div>
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-teal-900/70 mb-0.5">Image URL / Path:</label>
                        <input
                          name="imageUrl"
                          value={editingCatalog.imageUrl || ""}
                          onChange={(e) => setEditingCatalog({ ...editingCatalog, imageUrl: e.target.value })}
                          placeholder="/media/real-warm-milk-mugs.jpg or https://..."
                          className="w-full rounded-xl border p-2 text-xs font-mono"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-teal-900/70 mb-1">Gallery Media URLs:</label>
                      <input name="gallery" defaultValue={editingCatalog.gallery || ""} placeholder="/media/real-warm-milk-mugs.jpg, /media/real-milk-bananas-snack.jpg" className="w-full rounded-xl border p-2 text-xs font-mono" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-teal-900/70 mb-1">Display Sort Order:</label>
                      <input name="sortOrder" type="number" defaultValue={editingCatalog.sortOrder ?? 0} className="w-full rounded-xl border p-2 text-xs font-mono" />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-bold text-teal-900/70 mb-1">Accounting / Allocation Meaning:</label>
                      <textarea
                        name="accountingMeaning"
                        rows={2}
                        defaultValue={editingCatalog.accountingMeaning || ""}
                        placeholder="e.g. 100% groceries & child nutrition ledger"
                        className="w-full rounded-xl border p-2 text-xs"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-bold text-teal-900/70 mb-1">On-Ground Operational Meaning:</label>
                      <textarea
                        name="operationalMeaning"
                        rows={2}
                        defaultValue={editingCatalog.operationalMeaning || ""}
                        placeholder="e.g. Direct kitchen inventory, grocery purchase vouchers & cook salary"
                        className="w-full rounded-xl border p-2 text-xs"
                      />
                    </div>
                    <div className="sm:col-span-2 rounded-2xl bg-teal-900/5 p-3.5 border border-teal-900/10">
                      <label className="block text-xs font-bold text-teal-900 mb-2">Display Badges &amp; Status Flags:</label>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                        <label className="flex items-center gap-2 text-xs font-bold text-teal-950 cursor-pointer">
                          <input type="checkbox" name="todayNeed" defaultChecked={!!editingCatalog.todayNeed} className="rounded text-saffron" />
                          <span>Today Need</span>
                        </label>
                        <label className="flex items-center gap-2 text-xs font-bold text-teal-950 cursor-pointer">
                          <input type="checkbox" name="featured" defaultChecked={!!editingCatalog.featured} className="rounded text-saffron" />
                          <span>Featured</span>
                        </label>
                        <label className="flex items-center gap-2 text-xs font-bold text-teal-950 cursor-pointer">
                          <input type="checkbox" name="futureFlag" defaultChecked={!!editingCatalog.futureFlag} className="rounded text-saffron" />
                          <span>Future Project</span>
                        </label>
                        <label className="flex items-center gap-2 text-xs font-bold text-teal-950 cursor-pointer">
                          <input type="checkbox" name="active" defaultChecked={editingCatalog.active !== false} className="rounded text-emerald-600" />
                          <span>Active / Live</span>
                        </label>
                      </div>
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-bold text-teal-900/70 mb-1">Marketing Schemes JSON / Tiers:</label>
                      <textarea
                        name="schemes"
                        rows={3}
                        defaultValue={editingCatalog.schemes || ""}
                        placeholder='[{"label":"Single Child","qty":1,"amount":100},{"label":"Group of 5","qty":5,"amount":500}]'
                        className="w-full rounded-xl border p-2 text-xs font-mono"
                      />
                    </div>
                  </div>

                  <div className="pt-2 flex justify-end gap-2">
                    <button type="button" onClick={() => setEditingCatalog(null)} className="rounded-xl px-4 py-2 text-xs font-bold text-gray-700 bg-gray-100">
                      Cancel
                    </button>
                    <button type="submit" className="rounded-xl bg-saffron px-5 py-2 text-xs font-bold text-white hover:bg-saffron-dark">
                      Save Changes
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ==================== 6. DOCUMENTS & 80G AUDITS ==================== */}
      {activeTab === "documents" && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-display text-base font-bold text-teal-900">
                Governance, 80G Tax Exemption & Audit Documents
              </h3>
              <p className="text-xs text-teal-950/60">
                Manage all official trust documents, 80G certificates, and annual audits.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setNewDocOpen(!newDocOpen)}
              className="rounded-xl bg-teal-900 px-4 py-2 text-xs font-bold text-white hover:bg-teal-800 transition"
            >
              {newDocOpen ? "Cancel" : "+ Add Document"}
            </button>
          </div>

          {newDocOpen && (
            <form onSubmit={createDocument} className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-teal-900/10 space-y-3">
              <h4 className="font-display text-sm font-bold text-teal-950 border-b pb-2">Publish New Audit PDF / Document</h4>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold text-teal-900/70 mb-1">Document Title:</label>
                  <input name="title" required placeholder="e.g. Form 10AC Provisional 80G Order" className="w-full rounded-xl border p-2 text-xs font-semibold" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-teal-900/70 mb-1">Category:</label>
                  <input name="category" defaultValue="Tax & Governance" className="w-full rounded-xl border p-2 text-xs" />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-bold text-teal-900/70">PDF File URL:</label>
                    <label className="cursor-pointer text-[11px] font-bold text-teal-800 hover:text-saffron transition underline">
                      <span>📁 Upload PDF Document</span>
                      <input
                        type="file"
                        accept=".pdf,.doc,.docx,.xls,.xlsx,.csv"
                        className="hidden"
                        onChange={async (e) => {
                          const f = e.target.files?.[0];
                          if (f) {
                            const url = await handleFileUpload(f, "documents");
                            if (url) {
                              const input = document.getElementById("newDocFileUrl") as HTMLInputElement;
                              if (input) input.value = url;
                            }
                          }
                        }}
                      />
                    </label>
                  </div>
                  <input id="newDocFileUrl" name="fileUrl" required placeholder="/uploads/documents/form10ac_80g.pdf" className="w-full rounded-xl border p-2 text-xs font-mono" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-teal-900/70 mb-1">Version / Assessment Year:</label>
                  <input name="version" defaultValue="AY 2024-25 to 2026-27" className="w-full rounded-xl border p-2 text-xs" />
                </div>
              </div>
              <button type="submit" className="rounded-xl bg-saffron px-5 py-2 text-xs font-bold text-white hover:bg-saffron-dark transition">
                Publish Document
              </button>
            </form>
          )}

          {docsLoading ? (
            <p className="text-xs font-semibold text-teal-900/60 py-4">Loading documents...</p>
          ) : (
            <div className="space-y-3">
              {documents.map((doc) => (
                <div key={doc.id} className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-teal-900/10 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <strong className="text-teal-950 text-sm">{doc.title}</strong>
                    <p className="text-xs text-teal-950/60 mt-0.5">
                      {doc.category} · {doc.version} · <span className="font-mono">{doc.fileUrl}</span>
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <a
                      href={doc.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-xl border border-teal-900/20 bg-cream px-3 py-1.5 text-xs font-bold text-teal-900 hover:bg-sand transition"
                    >
                      View &rarr;
                    </a>
                    <button
                      type="button"
                      onClick={() => setEditingDocument(doc)}
                      className="rounded-xl bg-teal-900/10 px-3 py-1.5 text-xs font-bold text-teal-900 hover:bg-teal-900/20 transition cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteDocument(doc.id)}
                      className="rounded-xl bg-red-100 px-3 py-1.5 text-xs font-bold text-red-600 hover:bg-red-200 transition cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Edit Document Modal */}
          {editingDocument && (
            <div className="fixed inset-0 z-[100] flex flex-col justify-end sm:justify-center sm:items-center p-0 sm:p-4 bg-teal-950/70 backdrop-blur-xs animate-fadeIn">
              <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-white p-5 sm:p-6 shadow-2xl ring-1 ring-teal-900/10 space-y-4">
                <div className="sm:hidden mx-auto w-12 h-1.5 rounded-full bg-teal-900/20 mb-3 shrink-0" />
                <div className="flex items-center justify-between border-b border-teal-900/10 pb-3">
                  <h4 className="font-display text-sm font-bold text-teal-950">
                    Edit Audit / Legal Document #{editingDocument.id}
                  </h4>
                  <button
                    type="button"
                    onClick={() => setEditingDocument(null)}
                    className="text-gray-400 hover:text-gray-600 font-bold cursor-pointer"
                  >
                    ✕
                  </button>
                </div>
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const fd = new FormData(e.currentTarget);
                    await handlePatchDocument(editingDocument.id, {
                      title: fd.get("title"),
                      category: fd.get("category"),
                      version: fd.get("version"),
                      fileUrl: fd.get("fileUrl"),
                    });
                  }}
                  className="space-y-3"
                >
                  <div>
                    <label className="block text-xs font-bold text-teal-900/70 mb-1">Document Title:</label>
                    <input
                      name="title"
                      defaultValue={editingDocument.title}
                      required
                      className="w-full rounded-xl border p-2 text-xs font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-teal-900/70 mb-1">Category:</label>
                    <input
                      name="category"
                      defaultValue={editingDocument.category || "Tax & Governance"}
                      className="w-full rounded-xl border p-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-teal-900/70 mb-1">File URL:</label>
                    <input
                      name="fileUrl"
                      defaultValue={editingDocument.fileUrl}
                      required
                      className="w-full rounded-xl border p-2 text-xs font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-teal-900/70 mb-1">Version / Assessment Year:</label>
                    <input
                      name="version"
                      defaultValue={editingDocument.version || ""}
                      className="w-full rounded-xl border p-2 text-xs"
                    />
                  </div>
                  <div className="pt-2 flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingDocument(null)}
                      className="rounded-xl px-4 py-2 text-xs font-bold text-gray-700 bg-gray-100 hover:bg-gray-200 transition cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="rounded-xl bg-saffron px-5 py-2 text-xs font-bold text-white hover:bg-saffron-dark transition cursor-pointer"
                    >
                      Save Changes
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ==================== 7. COMMUNITY, VOLUNTEERS & INFLUENCERS ==================== */}
      {activeTab === "community" && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="font-display text-base font-bold text-teal-900">
                Volunteers &amp; Influencer Creator Pipeline
              </h3>
              <p className="text-xs text-teal-950/60">
                Manage on-ground teaching volunteers and social media influencer collaboration requests with photos &amp; video reels.
              </p>
            </div>
            <div className="flex gap-2">
              <span className="rounded-xl bg-teal-50 px-3 py-1.5 text-xs font-bold text-teal-900 ring-1 ring-teal-900/15">
                Volunteers: {volunteers.length}
              </span>
              <span className="rounded-xl bg-saffron/15 px-3 py-1.5 text-xs font-bold text-saffron-dark ring-1 ring-saffron/25">
                Creators &amp; Reels Active
              </span>
            </div>
          </div>

          {/* Pipeline Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-2xl bg-cream p-4 border border-teal-900/10 space-y-3">
              <div className="flex items-center justify-between text-teal-900 font-bold text-xs">
                <span>🤝 On-Ground Seva Volunteers</span>
                <button
                  type="button"
                  disabled={contentSaving}
                  onClick={() => void handleSaveContent()}
                  className="rounded-lg bg-teal-900 px-3 py-1 text-[11px] font-bold text-white hover:bg-teal-800 transition cursor-pointer disabled:opacity-50"
                >
                  {contentSaving ? "Saving..." : "💾 Save"}
                </button>
              </div>
              <p className="text-xs text-teal-950/70">
                Weekly weekend teaching, sports coaching, kitchen seva, and health camps at our Turahalli home.
              </p>
              <div className="space-y-2 pt-1">
                <div>
                  <div className="flex items-center justify-between mb-0.5 text-[11px]">
                    <span className="font-semibold text-teal-900">Volunteer Photo:</span>
                    <label className="cursor-pointer text-saffron-dark hover:underline font-bold">
                      <span>📁 Upload Photo</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={async (e) => {
                          const f = e.target.files?.[0];
                          if (f) {
                            const url = await handleFileUpload(f, "images");
                            if (url) {
                              const updated = { ...contentForm, volunteerPhotoUrl: url };
                              setContentForm(updated);
                              await handleSaveContent(undefined, updated);
                            }
                          }
                        }}
                      />
                    </label>
                  </div>
                  <input
                    type="text"
                    value={contentForm?.volunteerPhotoUrl || "/media/real-boys-family-saffron.jpg"}
                    onChange={(e) => setContentForm({ ...contentForm, volunteerPhotoUrl: e.target.value })}
                    className="w-full rounded-xl border border-teal-900/15 p-1.5 text-xs font-mono bg-white"
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-0.5 text-[11px]">
                    <span className="font-semibold text-teal-900">Volunteer Video (.mp4):</span>
                    <label className="cursor-pointer text-saffron-dark hover:underline font-bold">
                      <span>📁 Upload Video</span>
                      <input
                        type="file"
                        accept="video/mp4,video/webm"
                        className="hidden"
                        onChange={async (e) => {
                          const f = e.target.files?.[0];
                          if (f) {
                            const url = await handleFileUpload(f, "videos");
                            if (url) {
                              const updated = { ...contentForm, volunteerVideoUrl: url };
                              setContentForm(updated);
                              await handleSaveContent(undefined, updated);
                            }
                          }
                        }}
                      />
                    </label>
                  </div>
                  <input
                    type="text"
                    value={contentForm?.volunteerVideoUrl || "/media/ashrama_video.mp4"}
                    onChange={(e) => setContentForm({ ...contentForm, volunteerVideoUrl: e.target.value })}
                    className="w-full rounded-xl border border-teal-900/15 p-1.5 text-xs font-mono bg-white"
                  />
                </div>
              </div>
            </div>

            <div className="rounded-2xl bg-cream p-4 border border-teal-900/10 space-y-3">
              <div className="flex items-center justify-between text-teal-900 font-bold text-xs">
                <span>📱 Social Media Creators &amp; Influencer Reels</span>
                <button
                  type="button"
                  disabled={contentSaving}
                  onClick={() => void handleSaveContent()}
                  className="rounded-lg bg-teal-900 px-3 py-1 text-[11px] font-bold text-white hover:bg-teal-800 transition cursor-pointer disabled:opacity-50"
                >
                  {contentSaving ? "Saving..." : "💾 Save"}
                </button>
              </div>
              <p className="text-xs text-teal-950/70">
                Instagram and YouTube creators visiting the Ashrama to record authentic reels and amplify children&apos;s educational needs to their followers.
              </p>
              <div className="space-y-2 pt-1">
                <div>
                  <div className="flex items-center justify-between mb-0.5 text-[11px]">
                    <span className="font-semibold text-teal-900">Creator Photo:</span>
                    <label className="cursor-pointer text-saffron-dark hover:underline font-bold">
                      <span>📁 Upload Photo</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={async (e) => {
                          const f = e.target.files?.[0];
                          if (f) {
                            const url = await handleFileUpload(f, "images");
                            if (url) {
                              const updated = { ...contentForm, creatorPhotoUrl: url };
                              setContentForm(updated);
                              await handleSaveContent(undefined, updated);
                            }
                          }
                        }}
                      />
                    </label>
                  </div>
                  <input
                    type="text"
                    value={contentForm?.creatorPhotoUrl || "/media/hero-star-hearts.jpg"}
                    onChange={(e) => setContentForm({ ...contentForm, creatorPhotoUrl: e.target.value })}
                    className="w-full rounded-xl border border-teal-900/15 p-1.5 text-xs font-mono bg-white"
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-0.5 text-[11px]">
                    <span className="font-semibold text-teal-900">Creator Reel / Video (.mp4):</span>
                    <label className="cursor-pointer text-saffron-dark hover:underline font-bold">
                      <span>📁 Upload Reel</span>
                      <input
                        type="file"
                        accept="video/mp4,video/webm"
                        className="hidden"
                        onChange={async (e) => {
                          const f = e.target.files?.[0];
                          if (f) {
                            const url = await handleFileUpload(f, "videos");
                            if (url) {
                              const updated = { ...contentForm, creatorReelUrl: url };
                              setContentForm(updated);
                              await handleSaveContent(undefined, updated);
                            }
                          }
                        }}
                      />
                    </label>
                  </div>
                  <input
                    type="text"
                    value={contentForm?.creatorReelUrl || "/media/ashrama_journey.mp4"}
                    onChange={(e) => setContentForm({ ...contentForm, creatorReelUrl: e.target.value })}
                    className="w-full rounded-xl border border-teal-900/15 p-1.5 text-xs font-mono bg-white"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Volunteer & Creator Applications List */}
          {volunteersLoading ? (
            <p className="text-xs font-semibold text-teal-900/60 py-4">Loading volunteer applications...</p>
          ) : volunteers.length === 0 ? (
            <div className="rounded-2xl bg-white p-6 text-center ring-1 ring-teal-900/10">
              <p className="text-xs text-teal-950/60">No volunteer or creator applications recorded yet.</p>
              <p className="text-[11px] text-teal-900/50 mt-1">Applications submitted on /janaseva-crew appear here in real time.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {volunteers.map((vol) => (
                <div key={vol.id} className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-teal-900/10 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <strong className="text-teal-950 text-sm">{vol.name}</strong>
                      <span className="rounded-md bg-cream px-2 py-0.5 text-[10px] font-bold text-teal-900 border border-teal-900/10">
                        {vol.interestArea || "Volunteer Seva"}
                      </span>
                    </div>
                    <p className="text-xs text-teal-950/60 mt-0.5">
                      {vol.email} &bull; {vol.phone || "No phone provided"}
                    </p>
                    {vol.message && (
                      <p className="text-xs italic text-teal-950/70 mt-1 bg-cream/70 p-2 rounded-xl">
                        &ldquo;{vol.message}&rdquo;
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <select
                      value={vol.status}
                      onChange={(e) => updateVolunteerStatus(vol.id, e.target.value)}
                      className="rounded-xl border border-teal-900/15 p-1.5 text-xs font-bold text-teal-950 bg-white"
                    >
                      <option value="NEW">NEW</option>
                      <option value="REVIEWING">REVIEWING</option>
                      <option value="CONTACTED">CONTACTED</option>
                      <option value="APPROVED">APPROVED</option>
                      <option value="COMPLETED">COMPLETED</option>
                    </select>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ==================== 8. TEAM & ROLE-BASED ACCESS CONTROL (RBAC) ==================== */}
      {activeTab === "team" && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="font-display text-base font-bold text-teal-900">
                Team &amp; Employee Role-Based Access Control (RBAC)
              </h3>
              <p className="text-xs text-teal-950/60">
                Manage staff logins, assign specific job permissions, reset passwords, or deactivate employee access.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setNewMemberModalOpen(true)}
              className="rounded-xl bg-teal-950 px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-teal-900 transition flex items-center gap-2"
            >
              <span>+ Add New Employee</span>
            </button>
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-2xl bg-white p-3.5 ring-1 ring-teal-900/10">
              <span className="text-[10px] font-bold uppercase tracking-wider text-teal-900/60">Total Staff</span>
              <p className="mt-1 font-display text-xl font-bold text-teal-950">{teamMembers.length}</p>
            </div>
            <div className="rounded-2xl bg-white p-3.5 ring-1 ring-teal-900/10">
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">Active Accounts</span>
              <p className="mt-1 font-display text-xl font-bold text-emerald-800">
                {teamMembers.filter((m) => m.active).length}
              </p>
            </div>
            <div className="rounded-2xl bg-white p-3.5 ring-1 ring-teal-900/10">
              <span className="text-[10px] font-bold uppercase tracking-wider text-rose-700">Deactivated</span>
              <p className="mt-1 font-display text-xl font-bold text-rose-800">
                {teamMembers.filter((m) => !m.active).length}
              </p>
            </div>
            <div className="rounded-2xl bg-white p-3.5 ring-1 ring-teal-900/10">
              <span className="text-[10px] font-bold uppercase tracking-wider text-saffron-dark">Super Admins</span>
              <p className="mt-1 font-display text-xl font-bold text-teal-950">
                {teamMembers.filter((m) => m.role === "SUPER_ADMIN").length}
              </p>
            </div>
          </div>

          {/* Role Permissions Reference */}
          <div className="rounded-2xl bg-cream p-4 border border-teal-900/10">
            <h4 className="text-xs font-bold text-teal-950 mb-2">📋 Available Job Roles &amp; Permissions Guide</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5 text-[11px]">
              {ROLES_INFO.map((r) => (
                <div key={r.role} className="rounded-xl bg-white p-2.5 ring-1 ring-teal-900/10">
                  <div className="flex items-center gap-1.5 font-bold text-teal-900">
                    <span className="rounded bg-teal-50 px-1.5 py-0.5 text-[10px] text-teal-950 border border-teal-900/10">
                      {r.label}
                    </span>
                    <span className="text-[10px] font-mono text-teal-900/50">({r.role})</span>
                  </div>
                  <p className="mt-1 text-teal-950/70 text-[11px] leading-relaxed">{r.desc}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Team Members List */}
          {teamLoading ? (
            <p className="text-xs font-semibold text-teal-900/60 py-4">Loading employee accounts...</p>
          ) : teamMembers.length === 0 ? (
            <div className="rounded-2xl bg-white p-8 text-center ring-1 ring-teal-900/10">
              <p className="text-xs text-teal-950/70">No database-registered employee accounts found.</p>
              <p className="text-[11px] text-teal-900/50 mt-1">
                Click &ldquo;+ Add New Employee&rdquo; above to create employee logins for your team.
              </p>
            </div>
          ) : (
            <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 border border-teal-900/10">
              {/* Desktop Table View */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-sand/40 border-b border-teal-900/10 text-[11px] font-bold text-teal-950">
                    <tr>
                      <th className="px-4 py-3">Employee</th>
                      <th className="px-4 py-3">Assigned Role</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Created</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-teal-900/5">
                    {teamMembers.map((member) => {
                      const isSelf = member.id === currentAdminId;
                      return (
                        <tr key={member.id} className="hover:bg-sand/20 transition">
                          <td className="px-4 py-3.5">
                            <div className="flex items-center gap-3">
                              <div className="h-8 w-8 rounded-full bg-teal-900 text-white flex items-center justify-center font-bold text-xs uppercase flex-shrink-0">
                                {member.displayName.slice(0, 2)}
                              </div>
                              <div>
                                <div className="flex items-center gap-2">
                                  <strong className="text-teal-950 font-bold">{member.displayName}</strong>
                                  {isSelf && (
                                    <span className="rounded-md bg-saffron/20 px-1.5 py-0.5 text-[9px] font-bold text-saffron-dark border border-saffron/40">
                                      You
                                    </span>
                                  )}
                                </div>
                                <span className="text-[11px] text-teal-900/60 block">{member.email}</span>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3.5">
                            <select
                              value={member.role}
                              onChange={(e) => handleUpdateRole(member.id, e.target.value)}
                              className="rounded-xl border border-teal-900/15 bg-white px-2.5 py-1 text-xs font-bold text-teal-950 focus:outline-none focus:ring-2 focus:ring-saffron"
                            >
                              {ROLES_INFO.map((r) => (
                                <option key={r.role} value={r.role}>
                                  {r.label}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="px-4 py-3.5">
                            <button
                              type="button"
                              onClick={() => handleToggleActive(member.id, !member.active)}
                              className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold transition ${
                                member.active
                                  ? "bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
                                  : "bg-rose-100 text-rose-800 hover:bg-rose-200"
                              }`}
                            >
                              {member.active ? "● Active" : "○ Deactivated"}
                            </button>
                          </td>
                          <td className="px-4 py-3.5 text-teal-900/60 text-[11px]">
                            {new Date(member.createdAt).toLocaleDateString("en-IN", {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            })}
                          </td>
                          <td className="px-4 py-3.5 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  setResetPassModalUser(member);
                                  setResetPasswordInput("");
                                }}
                                className="rounded-lg bg-cream px-2.5 py-1 text-[11px] font-bold text-teal-900 hover:bg-sand transition"
                              >
                                🔑 Reset Pass
                              </button>
                              {!isSelf && (
                                <button
                                  type="button"
                                  onClick={() => handleDeleteMember(member.id, member.displayName)}
                                  className="rounded-lg bg-rose-50 px-2 py-1 text-[11px] font-bold text-rose-700 hover:bg-rose-100 transition"
                                  title="Delete Employee Account"
                                >
                                  🗑
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile View: High-Legibility Employee Cards */}
              <div className="md:hidden space-y-3 p-3">
                {teamMembers.map((member) => {
                  const isSelf = member.id === currentAdminId;
                  return (
                    <div
                      key={member.id}
                      className="rounded-2xl border border-teal-900/10 bg-white p-3.5 shadow-2xs space-y-2.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="h-8 w-8 rounded-full bg-teal-900 text-white flex items-center justify-center font-bold text-xs uppercase shrink-0">
                            {member.displayName.slice(0, 2)}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <h4 className="font-bold text-teal-950 text-sm truncate">{member.displayName}</h4>
                              {isSelf && (
                                <span className="rounded-md bg-saffron/20 px-1 py-0.2 text-[9px] font-bold text-saffron-dark border border-saffron/40">
                                  You
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] text-teal-900/60 truncate">{member.email}</p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleToggleActive(member.id, !member.active)}
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold transition shrink-0 ${
                            member.active
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-rose-100 text-rose-800"
                          }`}
                        >
                          {member.active ? "● Active" : "○ Paused"}
                        </button>
                      </div>

                      <div className="flex items-center justify-between gap-2 border-t border-teal-900/5 pt-2">
                        <select
                          value={member.role}
                          onChange={(e) => handleUpdateRole(member.id, e.target.value)}
                          className="rounded-xl border border-teal-900/15 bg-cream/40 px-2 py-1 text-xs font-bold text-teal-950 focus:outline-none"
                        >
                          {ROLES_INFO.map((r) => (
                            <option key={r.role} value={r.role}>
                              {r.label}
                            </option>
                          ))}
                        </select>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              setResetPassModalUser(member);
                              setResetPasswordInput("");
                            }}
                            className="rounded-lg bg-cream px-2 py-1 text-[11px] font-bold text-teal-900 hover:bg-sand"
                          >
                            🔑 Pass
                          </button>
                          {!isSelf && (
                            <button
                              type="button"
                              onClick={() => handleDeleteMember(member.id, member.displayName)}
                              className="rounded-lg bg-rose-50 px-2 py-1 text-[11px] font-bold text-rose-700 hover:bg-rose-100"
                              title="Delete Employee Account"
                            >
                              🗑
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ==================== ADD EMPLOYEE MODAL ==================== */}
      {newMemberModalOpen && (
        <div className="fixed inset-0 z-[100] flex flex-col justify-end sm:justify-center sm:items-center p-0 sm:p-4 bg-teal-950/70 backdrop-blur-xs animate-fadeIn">
          <div className="w-full max-w-lg rounded-t-3xl sm:rounded-3xl bg-white p-5 sm:p-6 shadow-2xl ring-1 ring-teal-900/15 max-h-[92vh] overflow-y-auto">
            <div className="sm:hidden mx-auto w-12 h-1.5 rounded-full bg-teal-900/20 mb-3 shrink-0" />
            <div className="flex items-center justify-between border-b border-teal-900/10 pb-4">
              <div>
                <h3 className="font-display text-base font-bold text-teal-950">Add New Employee Account</h3>
                <p className="text-xs text-teal-900/60">Create an authenticated team member with a dedicated job role.</p>
              </div>
              <button
                type="button"
                onClick={() => setNewMemberModalOpen(false)}
                className="rounded-lg bg-cream px-2.5 py-1 text-xs font-bold text-teal-950 hover:bg-sand"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateTeamMember} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-bold text-teal-900/80 mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={newMemberForm.displayName}
                  onChange={(e) => setNewMemberForm({ ...newMemberForm, displayName: e.target.value })}
                  placeholder="e.g. Ramesh Kumar"
                  className="w-full rounded-xl border border-teal-900/15 px-3 py-2 text-xs font-semibold text-teal-950 focus:outline-none focus:ring-2 focus:ring-saffron"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-teal-900/80 mb-1">Work Email Address *</label>
                <input
                  type="email"
                  required
                  value={newMemberForm.email}
                  onChange={(e) => setNewMemberForm({ ...newMemberForm, email: e.target.value })}
                  placeholder="e.g. ramesh@janaseva.org"
                  className="w-full rounded-xl border border-teal-900/15 px-3 py-2 text-xs font-semibold text-teal-950 focus:outline-none focus:ring-2 focus:ring-saffron"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-teal-900/80 mb-1">Password (min 8 chars) *</label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={newMemberForm.password}
                  onChange={(e) => setNewMemberForm({ ...newMemberForm, password: e.target.value })}
                  placeholder="Temporary secure password"
                  className="w-full rounded-xl border border-teal-900/15 px-3 py-2 text-xs font-semibold text-teal-950 focus:outline-none focus:ring-2 focus:ring-saffron"
                />
                <p className="text-[11px] text-teal-900/50 mt-1">Hashed securely using scrypt with unique cryptographic salt.</p>
              </div>

              <div>
                <label className="block text-xs font-bold text-teal-900/80 mb-1">Job Role &amp; Permissions *</label>
                <select
                  value={newMemberForm.role}
                  onChange={(e) => setNewMemberForm({ ...newMemberForm, role: e.target.value })}
                  className="w-full rounded-xl border border-teal-900/15 px-3 py-2 text-xs font-bold text-teal-950 bg-white focus:outline-none focus:ring-2 focus:ring-saffron"
                >
                  {ROLES_INFO.map((r) => (
                    <option key={r.role} value={r.role}>
                      {r.label} ({r.role})
                    </option>
                  ))}
                </select>
                <div className="mt-2 rounded-xl bg-cream p-3 border border-teal-900/10">
                  <p className="text-[11px] text-teal-950 font-semibold">
                    <strong>Role Permission: </strong>
                    {ROLES_INFO.find((r) => r.role === newMemberForm.role)?.desc}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-teal-900/10">
                <button
                  type="button"
                  onClick={() => setNewMemberModalOpen(false)}
                  className="rounded-xl bg-cream px-4 py-2 text-xs font-bold text-teal-900 hover:bg-sand"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={newMemberSubmitting}
                  className="rounded-xl bg-teal-950 px-5 py-2 text-xs font-bold text-white hover:bg-teal-900 disabled:opacity-50"
                >
                  {newMemberSubmitting ? "Creating Account..." : "Create Employee Account"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================== RESET PASSWORD MODAL ==================== */}
      {resetPassModalUser && (
        <div className="fixed inset-0 z-[100] flex flex-col justify-end sm:justify-center sm:items-center p-0 sm:p-4 bg-teal-950/70 backdrop-blur-xs animate-fadeIn">
          <div className="w-full max-w-md rounded-t-3xl sm:rounded-3xl bg-white p-5 sm:p-6 shadow-2xl ring-1 ring-teal-900/15 max-h-[92vh] overflow-y-auto">
            <div className="sm:hidden mx-auto w-12 h-1.5 rounded-full bg-teal-900/20 mb-3 shrink-0" />
            <div className="flex items-center justify-between border-b border-teal-900/10 pb-4">
              <div>
                <h3 className="font-display text-base font-bold text-teal-950">Reset Employee Password</h3>
                <p className="text-xs text-teal-900/60">
                  Account: <strong>{resetPassModalUser.displayName}</strong> ({resetPassModalUser.email})
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setResetPassModalUser(null);
                  setResetPasswordInput("");
                }}
                className="rounded-lg bg-cream px-2.5 py-1 text-xs font-bold text-teal-950 hover:bg-sand"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleResetPassword} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-bold text-teal-900/80 mb-1">New Password (min 8 chars) *</label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={resetPasswordInput}
                  onChange={(e) => setResetPasswordInput(e.target.value)}
                  placeholder="Enter new strong password"
                  className="w-full rounded-xl border border-teal-900/15 px-3 py-2 text-xs font-semibold text-teal-950 focus:outline-none focus:ring-2 focus:ring-saffron"
                />
              </div>

              <div className="rounded-xl bg-amber-50 p-3 border border-amber-200">
                <p className="text-[11px] text-amber-900 font-medium">
                  ⚠️ <strong>Security Notice:</strong> Setting a new password will immediately revoke and terminate any existing active sessions for this user. They must sign in again with the new password.
                </p>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-teal-900/10">
                <button
                  type="button"
                  onClick={() => {
                    setResetPassModalUser(null);
                    setResetPasswordInput("");
                  }}
                  className="rounded-xl bg-cream px-4 py-2 text-xs font-bold text-teal-900 hover:bg-sand"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={resetSubmitting}
                  className="rounded-xl bg-teal-950 px-5 py-2 text-xs font-bold text-white hover:bg-teal-900 disabled:opacity-50"
                >
                  {resetSubmitting ? "Updating..." : "Update Password"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================== TODAY DAILY PHOTO UPLOAD MODAL ==================== */}
      {dailyPhotoModalOpen && (
        <div className="fixed inset-0 z-[100] flex flex-col justify-end sm:justify-center sm:items-center p-0 sm:p-4 bg-teal-950/70 backdrop-blur-xs animate-fadeIn">
          <div className="w-full max-w-lg rounded-t-3xl sm:rounded-3xl bg-white p-5 sm:p-6 shadow-2xl ring-1 ring-teal-900/15 max-h-[92vh] overflow-y-auto">
            <div className="sm:hidden mx-auto w-12 h-1.5 rounded-full bg-teal-900/20 mb-3 shrink-0" />
            <div className="flex items-center justify-between border-b border-teal-900/10 pb-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-saffron text-white text-xl">
                  📸
                </span>
                <div>
                  <h3 className="font-display text-lg font-bold text-teal-950">
                    Post Today&apos;s Ashrama Photo &amp; Moment
                  </h3>
                  <p className="text-xs text-teal-900/60">
                    Upload today&apos;s ground photo to immediately feature on the homepage.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDailyPhotoModalOpen(false)}
                className="rounded-lg bg-cream px-2.5 py-1 text-xs font-bold text-teal-950 hover:bg-sand cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handlePublishDailyPhoto} className="mt-4 space-y-4">
              {/* Photo Upload & Preview */}
              <div>
                <label className="block text-xs font-bold text-teal-900 mb-2">
                  Select Photo (Camera or Gallery) *
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <label className="focus-ring cursor-pointer rounded-2xl bg-emerald-700 p-3 text-center text-xs font-bold text-white hover:bg-emerald-800 transition flex items-center justify-center gap-2 shadow-xs active:scale-95">
                    <span className="text-lg">📸</span>
                    <div className="text-left">
                      <span className="block leading-tight">Take Live Photo</span>
                      <span className="block text-[10px] text-emerald-200 font-normal">Opens phone camera</span>
                    </div>
                    <input
                      type="file"
                      accept="image/*"
                      capture="environment"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        setDailyPhotoFile(file);
                        const reader = new FileReader();
                        reader.onload = () => {
                          setDailyPhotoPreview(reader.result as string);
                        };
                        reader.readAsDataURL(file);
                      }}
                      className="hidden"
                    />
                  </label>

                  <label className="focus-ring cursor-pointer rounded-2xl bg-teal-900 p-3 text-center text-xs font-bold text-white hover:bg-teal-950 transition flex items-center justify-center gap-2 shadow-xs active:scale-95">
                    <span className="text-lg">🖼️</span>
                    <div className="text-left">
                      <span className="block leading-tight">Choose from Gallery</span>
                      <span className="block text-[10px] text-teal-200 font-normal">Pick saved photo</span>
                    </div>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        setDailyPhotoFile(file);
                        const reader = new FileReader();
                        reader.onload = () => {
                          setDailyPhotoPreview(reader.result as string);
                        };
                        reader.readAsDataURL(file);
                      }}
                      className="hidden"
                    />
                  </label>
                </div>

                {dailyPhotoPreview && (
                  <div className="mt-3 relative aspect-[16/10] w-full rounded-2xl bg-teal-950/10 overflow-hidden border border-teal-900/15">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={dailyPhotoPreview}
                      alt="Today preview"
                      className="h-full w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setDailyPhotoFile(null);
                        setDailyPhotoPreview("");
                      }}
                      className="absolute top-2 right-2 rounded-lg bg-black/60 px-2 py-1 text-[10px] font-bold text-white hover:bg-black/80 cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                )}

                {!dailyPhotoPreview && (
                  <input
                    value={dailyPhotoPreview}
                    onChange={(e) => setDailyPhotoPreview(e.target.value)}
                    placeholder="Image URL (e.g. /media/real-warm-milk-mugs.jpg or paste link)"
                    className="mt-2 w-full rounded-xl border p-2.5 text-xs font-mono text-teal-900"
                  />
                )}
              </div>

              {/* Moment Title */}
              <div>
                <label className="block text-xs font-bold text-teal-900 mb-1">
                  Moment Headline / Title *
                </label>
                <input
                  required
                  value={dailyPhotoTitle}
                  onChange={(e) => setDailyPhotoTitle(e.target.value)}
                  placeholder="e.g. Morning Hot Annadana Breakfast Cooked Fresh"
                  className="w-full rounded-xl border p-2.5 text-xs font-semibold text-teal-900"
                />
              </div>

              {/* Category */}
              <div>
                <label className="block text-xs font-bold text-teal-900 mb-1">Category</label>
                <select
                  value={dailyPhotoCategory}
                  onChange={(e) => setDailyPhotoCategory(e.target.value)}
                  className="w-full rounded-xl border p-2.5 text-xs font-semibold text-teal-900 bg-white"
                >
                  <option value="Daily Kitchen & Food">Daily Kitchen &amp; Food (Annadana)</option>
                  <option value="Education & Study Hour">Education &amp; Study Hour (Vidya)</option>
                  <option value="Outdoor Play & Childhood">Outdoor Play &amp; Childhood</option>
                  <option value="Health Check & Wellness">Health Check &amp; Wellness (Arogya)</option>
                  <option value="Volunteers at Work">Volunteers &amp; Seva Community</option>
                  <option value="Ashrama Celebrations">Ashrama Celebrations &amp; Feasts</option>
                </select>
              </div>

              {/* Story / Description */}
              <div>
                <label className="block text-xs font-bold text-teal-900 mb-1">
                  Story / What happened today?
                </label>
                <textarea
                  rows={3}
                  value={dailyPhotoBody}
                  onChange={(e) => setDailyPhotoBody(e.target.value)}
                  placeholder="e.g. 25 children sat together for warm steaming rice, nutritious dal, and bananas before morning school bells."
                  className="w-full rounded-xl border p-2.5 text-xs text-teal-900"
                />
              </div>

              {/* Buttons */}
              <div className="flex items-center justify-end gap-2 pt-2 border-t border-teal-900/10">
                <button
                  type="button"
                  onClick={() => setDailyPhotoModalOpen(false)}
                  className="rounded-xl bg-cream px-4 py-2.5 text-xs font-bold text-teal-900 hover:bg-sand cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={dailyPhotoUploading || (!dailyPhotoPreview && !dailyPhotoFile)}
                  className="focus-ring rounded-xl bg-saffron px-5 py-2.5 text-xs font-bold text-white hover:bg-saffron-dark disabled:opacity-50 transition shadow-xs cursor-pointer"
                >
                  {dailyPhotoUploading ? "Publishing Photo..." : "🚀 Publish Live to Website"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================== EDIT TODAY MOMENT MODAL ==================== */}
      {editingTodayUpdate && (
        <div className="fixed inset-0 z-[100] flex flex-col justify-end sm:justify-center sm:items-center p-0 sm:p-4 bg-teal-950/70 backdrop-blur-xs animate-fadeIn">
          <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-white p-5 sm:p-6 shadow-2xl ring-1 ring-teal-900/10 space-y-4">
            <div className="sm:hidden mx-auto w-12 h-1.5 rounded-full bg-teal-900/20 mb-3 shrink-0" />
            <div className="flex items-center justify-between border-b border-teal-900/10 pb-3">
              <h4 className="font-display text-sm font-bold text-teal-950">
                Edit Today Moment #{editingTodayUpdate.id}
              </h4>
              <button
                type="button"
                onClick={() => setEditingTodayUpdate(null)}
                className="text-gray-400 hover:text-gray-600 font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const fd = new FormData(e.currentTarget);
                await handlePatchTodayUpdate(editingTodayUpdate.id, {
                  title: fd.get("title"),
                  body: fd.get("body"),
                  category: fd.get("category"),
                  imageUrl: fd.get("imageUrl"),
                  status: fd.get("status"),
                });
              }}
              className="space-y-3"
            >
              <div>
                <label className="block text-xs font-bold text-teal-900/70 mb-1">Moment Title:</label>
                <input
                  name="title"
                  defaultValue={editingTodayUpdate.title}
                  required
                  className="w-full rounded-xl border p-2 text-xs font-semibold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-teal-900/70 mb-1">Category:</label>
                <select
                  name="category"
                  defaultValue={editingTodayUpdate.category || "Daily Kitchen & Food"}
                  className="w-full rounded-xl border p-2 text-xs bg-white"
                >
                  <option value="Daily Kitchen & Food">Daily Kitchen &amp; Food (Annadana)</option>
                  <option value="Education & Study Hour">Education &amp; Study Hour (Vidya)</option>
                  <option value="Outdoor Play & Childhood">Outdoor Play &amp; Childhood</option>
                  <option value="Health Check & Wellness">Health Check &amp; Wellness (Arogya)</option>
                  <option value="Volunteers at Work">Volunteers &amp; Seva Community</option>
                  <option value="Ashrama Celebrations">Ashrama Celebrations &amp; Feasts</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-teal-900/70 mb-1">Image URL:</label>
                <input
                  name="imageUrl"
                  defaultValue={editingTodayUpdate.imageUrl || ""}
                  className="w-full rounded-xl border p-2 text-xs font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-teal-900/70 mb-1">Status:</label>
                <select
                  name="status"
                  defaultValue={editingTodayUpdate.status || "published"}
                  className="w-full rounded-xl border p-2 text-xs bg-white"
                >
                  <option value="published">Published (Live)</option>
                  <option value="review">Review</option>
                  <option value="draft">Draft</option>
                  <option value="archived">Archived</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-teal-900/70 mb-1">Story / Description:</label>
                <textarea
                  name="body"
                  defaultValue={editingTodayUpdate.body || ""}
                  rows={3}
                  className="w-full rounded-xl border p-2 text-xs"
                />
              </div>
              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingTodayUpdate(null)}
                  className="rounded-xl px-4 py-2 text-xs font-bold text-gray-700 bg-gray-100 hover:bg-gray-200 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-saffron px-5 py-2 text-xs font-bold text-white hover:bg-saffron-dark transition cursor-pointer"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================== PUBLISH TO LIVE GALLERY MODAL ==================== */}
      {publishGalleryModalOpen && (
        <div className="fixed inset-0 z-[100] flex flex-col justify-end sm:justify-center sm:items-center p-0 sm:p-4 bg-teal-950/70 backdrop-blur-xs animate-fadeIn">
          <div className="w-full max-w-md rounded-t-3xl sm:rounded-3xl bg-white p-5 sm:p-6 shadow-2xl space-y-4 max-h-[92vh] overflow-y-auto">
            <div className="sm:hidden mx-auto w-12 h-1.5 rounded-full bg-teal-900/20 mb-3 shrink-0" />
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-display text-base font-bold text-teal-900">
                Publish to Live Ashrama Gallery
              </h3>
              <button
                type="button"
                onClick={() => setPublishGalleryModalOpen(false)}
                className="rounded-lg p-1 text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handlePublishToGallery} className="space-y-3">
              {uploadedUrl && (
                <div className="aspect-video w-full rounded-2xl overflow-hidden bg-teal-950/5 border border-teal-900/10">
                  {uploadedUrl.match(/\.(mp4|webm|mov)$/i) ? (
                    <video src={uploadedUrl} controls className="h-full w-full object-cover" />
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={uploadedUrl} alt="Preview" className="h-full w-full object-cover" />
                  )}
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-teal-900/70 mb-1">
                  Title / Caption (Required):
                </label>
                <input
                  type="text"
                  placeholder="e.g. Morning Yoga Session with 25 Children"
                  value={galleryTitle}
                  onChange={(e) => setGalleryTitle(e.target.value)}
                  required
                  className="w-full rounded-xl border border-teal-900/20 p-2.5 text-xs text-teal-950 focus:outline-none focus:ring-2 focus:ring-teal-900"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-teal-900/70 mb-1">
                  Category:
                </label>
                <select
                  value={galleryCategory}
                  onChange={(e) => setGalleryCategory(e.target.value)}
                  className="w-full rounded-xl border border-teal-900/20 p-2.5 text-xs text-teal-950 focus:outline-none focus:ring-2 focus:ring-teal-900 bg-white"
                >
                  <option value="Our 25 Boys">👦 Our 25 Resident Boys</option>
                  <option value="Annadana & Meals">🍲 Annadana &amp; Pure Satvik Meals</option>
                  <option value="Vidya & Education">📚 Vidya &amp; Gurukula Education</option>
                  <option value="Birthdays & Celebrations">🎂 Birthday Seva &amp; Anniversaries</option>
                  <option value="Festivals & Spiritual">🪔 Festivals &amp; Sandhyavandana</option>
                  <option value="Yoga & Health">🧘 Morning Yoga &amp; Arogya</option>
                  <option value="Sports & Play">🏏 Sports, Ground &amp; Childhood</option>
                  <option value="Patriotic & National">🇮🇳 Independence Day &amp; National</option>
                </select>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setPublishGalleryModalOpen(false)}
                  className="rounded-xl px-4 py-2 text-xs font-bold text-gray-700 bg-gray-100 hover:bg-gray-200 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-saffron px-5 py-2 text-xs font-bold text-white hover:bg-saffron-dark transition shadow-sm cursor-pointer"
                >
                  Publish to Website Gallery
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================== EDIT DB MEDIA ASSET MODAL ==================== */}
      {editingDbMedia && (
        <div className="fixed inset-0 z-[100] flex flex-col justify-end sm:justify-center sm:items-center p-0 sm:p-4 bg-teal-950/70 backdrop-blur-xs animate-fadeIn">
          <div className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-white p-5 sm:p-6 shadow-2xl ring-1 ring-teal-900/10 space-y-4">
            <div className="sm:hidden mx-auto w-12 h-1.5 rounded-full bg-teal-900/20 mb-3 shrink-0" />
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <h4 className="font-display text-base font-bold text-teal-950">
                  Edit Media Asset Details &amp; Text
                </h4>
                <p className="text-xs text-teal-950/60">
                  Update caption, credit, URL, and child consent details in the database.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingDbMedia(null)}
                className="font-bold text-gray-500 hover:text-black cursor-pointer text-base"
              >
                ✕
              </button>
            </div>

            {/* Media Preview Thumbnail */}
            <div className="aspect-video w-full rounded-2xl overflow-hidden bg-teal-950/5 border border-teal-900/10 flex items-center justify-center">
              {editingDbMedia.kind === "video" || editingDbMedia.publicUrl?.match(/\.(mp4|webm|mov)$/i) ? (
                <video src={editingDbMedia.publicUrl} controls className="h-full w-full object-cover" />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={editingDbMedia.publicUrl} alt={editingDbMedia.altText || "Media preview"} className="h-full w-full object-cover" />
              )}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                const fd = new FormData(e.currentTarget);
                void handlePatchDbMedia(editingDbMedia.id, {
                  caption: fd.get("caption") || null,
                  altText: fd.get("altText") || null,
                  credit: fd.get("credit") || null,
                  publicUrl: fd.get("publicUrl"),
                  posterUrl: fd.get("posterUrl") || null,
                  kind: fd.get("kind") || "image",
                  status: fd.get("status") || "LIVE",
                  consentStatus: fd.get("consentStatus") || "CONSENTED",
                  restrictions: fd.get("restrictions") || null,
                });
              }}
              className="space-y-3"
            >
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-teal-900/70 mb-1">
                    Title / Caption:
                  </label>
                  <input
                    name="caption"
                    defaultValue={editingDbMedia.caption || ""}
                    placeholder="e.g. Daily Annadana Feast with 25 Children"
                    className="w-full rounded-xl border p-2 text-xs font-semibold text-teal-950"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-teal-900/70 mb-1">
                    Alt Text (Accessibility &amp; SEO):
                  </label>
                  <input
                    name="altText"
                    defaultValue={editingDbMedia.altText || ""}
                    placeholder="e.g. Janaseva resident boys smiling during wholesome lunch in Bengaluru"
                    className="w-full rounded-xl border p-2 text-xs text-teal-950"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-teal-900/70 mb-1">
                    Category / Credit:
                  </label>
                  <input
                    name="credit"
                    defaultValue={editingDbMedia.credit || "Our 25 Boys"}
                    className="w-full rounded-xl border p-2 text-xs text-teal-950"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-teal-900/70 mb-1">
                    Media Kind:
                  </label>
                  <select
                    name="kind"
                    defaultValue={editingDbMedia.kind || "image"}
                    className="w-full rounded-xl border p-2 text-xs text-teal-950 bg-white"
                  >
                    <option value="image">Photo / Image</option>
                    <option value="video">Cinematic Video (.mp4)</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-teal-900/70 mb-1">
                    Media File URL / Path:
                  </label>
                  <input
                    name="publicUrl"
                    defaultValue={editingDbMedia.publicUrl || ""}
                    required
                    className="w-full rounded-xl border p-2 text-xs font-mono text-teal-950"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-teal-900/70 mb-1">
                    Video Fallback Poster URL (Optional for Videos):
                  </label>
                  <input
                    name="posterUrl"
                    defaultValue={editingDbMedia.posterUrl || ""}
                    placeholder="/media/hero-star-hearts.jpg"
                    className="w-full rounded-xl border p-2 text-xs font-mono text-teal-950"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-teal-900/70 mb-1">
                    Live Status:
                  </label>
                  <select
                    name="status"
                    defaultValue={editingDbMedia.status || "LIVE"}
                    className="w-full rounded-xl border p-2 text-xs text-teal-950 bg-white"
                  >
                    <option value="LIVE">LIVE (Visible on Website)</option>
                    <option value="NEEDS_REVIEW">Needs Review (Hidden)</option>
                    <option value="ARCHIVED">Archived (Hidden)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-teal-900/70 mb-1">
                    Child Protection Consent:
                  </label>
                  <select
                    name="consentStatus"
                    defaultValue={editingDbMedia.consentStatus || "CONSENTED"}
                    className="w-full rounded-xl border p-2 text-xs text-teal-950 bg-white"
                  >
                    <option value="CONSENTED">CONSENTED (Verified)</option>
                    <option value="EXEMPT">EXEMPT (Activity / Campus)</option>
                    <option value="PENDING">PENDING Consent</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-teal-900/70 mb-1">
                    Consent Restrictions / Safety Notes:
                  </label>
                  <input
                    name="restrictions"
                    defaultValue={editingDbMedia.restrictions || ""}
                    placeholder="e.g. Approved for general public website display"
                    className="w-full rounded-xl border p-2 text-xs text-teal-950"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingDbMedia(null)}
                  className="rounded-xl px-4 py-2 text-xs font-bold text-gray-700 bg-gray-100 hover:bg-gray-200 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-saffron px-5 py-2 text-xs font-bold text-white hover:bg-saffron-dark transition cursor-pointer"
                >
                  Save Media Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================== CUSTOMIZE CURATED GALLERY ITEM MODAL ==================== */}
      {customizingCuratedItem && (
        <div className="fixed inset-0 z-[100] flex flex-col justify-end sm:justify-center sm:items-center p-0 sm:p-4 bg-teal-950/70 backdrop-blur-xs animate-fadeIn">
          <div className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-white p-5 sm:p-6 shadow-2xl ring-1 ring-teal-900/10 space-y-4">
            <div className="sm:hidden mx-auto w-12 h-1.5 rounded-full bg-teal-900/20 mb-3 shrink-0" />
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <h4 className="font-display text-base font-bold text-teal-950">
                  Customize Curated Gallery Asset
                </h4>
                <p className="text-xs text-teal-950/60">
                  Edit titles, Kannada description, or replace media path. Saves directly to the live website DB gallery.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCustomizingCuratedItem(null)}
                className="font-bold text-gray-500 hover:text-black cursor-pointer text-base"
              >
                ✕
              </button>
            </div>

            {/* Media Preview Thumbnail */}
            <div className="aspect-video w-full rounded-2xl overflow-hidden bg-teal-950/5 border border-teal-900/10 flex items-center justify-center">
              {customizingCuratedItem.type === "video" ? (
                <video src={customizingCuratedItem.url} controls className="h-full w-full object-cover" />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={customizingCuratedItem.url} alt={customizingCuratedItem.title} className="h-full w-full object-cover" />
              )}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                const fd = new FormData(e.currentTarget);
                const caption = String(fd.get("caption") || customizingCuratedItem.title).trim();
                const kannada = String(fd.get("kannada") || "").trim();
                const alt = kannada ? `${caption} - ${kannada}` : caption;
                void handleSaveCustomizedCurated({
                  url: String(fd.get("url") || customizingCuratedItem.url),
                  kind: customizingCuratedItem.type || "image",
                  caption,
                  altText: alt,
                  credit: String(fd.get("category") || customizingCuratedItem.category),
                });
              }}
              className="space-y-3"
            >
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-teal-900/70 mb-1">
                    English Title / Caption:
                  </label>
                  <input
                    name="caption"
                    defaultValue={customizingCuratedItem.title}
                    required
                    className="w-full rounded-xl border p-2 text-xs font-semibold text-teal-950"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-teal-900/70 mb-1">
                    Kannada Title / Inscription:
                  </label>
                  <input
                    name="kannada"
                    defaultValue={customizingCuratedItem.kannada}
                    className="w-full rounded-xl border p-2 text-xs text-teal-950"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-teal-900/70 mb-1">
                    Detailed Meaning / Description:
                  </label>
                  <textarea
                    name="description"
                    rows={2}
                    defaultValue={customizingCuratedItem.description}
                    className="w-full rounded-xl border p-2 text-xs text-teal-950"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-teal-900/70 mb-1">
                    Category:
                  </label>
                  <select
                    name="category"
                    defaultValue={customizingCuratedItem.category}
                    className="w-full rounded-xl border p-2 text-xs text-teal-950 bg-white"
                  >
                    <option value="Our 25 Boys">👦 Our 25 Resident Boys</option>
                    <option value="Annadana & Meals">🍲 Annadana &amp; Pure Satvik Meals</option>
                    <option value="Vidya & Education">📚 Vidya &amp; Gurukula Education</option>
                    <option value="Birthdays & Celebrations">🎂 Birthday Seva &amp; Anniversaries</option>
                    <option value="Festivals & Spiritual">🪔 Festivals &amp; Sandhyavandana</option>
                    <option value="Yoga & Health">🧘 Morning Yoga &amp; Arogya</option>
                    <option value="Sports & Play">🏏 Sports, Ground &amp; Childhood</option>
                    <option value="Patriotic & National">🇮🇳 Independence Day &amp; National</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-teal-900/70 mb-1">
                    Media File URL / Path:
                  </label>
                  <input
                    name="url"
                    defaultValue={customizingCuratedItem.url}
                    required
                    className="w-full rounded-xl border p-2 text-xs font-mono text-teal-950"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setCustomizingCuratedItem(null)}
                  className="rounded-xl px-4 py-2 text-xs font-bold text-gray-700 bg-gray-100 hover:bg-gray-200 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={customizingSaving}
                  className="rounded-xl bg-saffron px-5 py-2 text-xs font-bold text-white hover:bg-saffron-dark transition cursor-pointer disabled:opacity-50"
                >
                  {customizingSaving ? "Saving..." : "Save & Publish to Live Gallery"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================== EDIT IMPACT METRIC MODAL ==================== */}
      {editingMetric && (
        <div className="fixed inset-0 z-[100] flex flex-col justify-end sm:justify-center sm:items-center p-0 sm:p-4 bg-teal-950/70 backdrop-blur-xs animate-fadeIn">
          <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-white p-5 sm:p-6 shadow-2xl ring-1 ring-teal-900/10 space-y-4">
            <div className="sm:hidden mx-auto w-12 h-1.5 rounded-full bg-teal-900/20 mb-3 shrink-0" />
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <h4 className="font-display text-base font-bold text-teal-950">
                  Edit Impact Metric: {editingMetric.label}
                </h4>
                <p className="text-xs text-teal-950/60">
                  Update number, label, audit source, or published status.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingMetric(null)}
                className="font-bold text-gray-500 hover:text-black cursor-pointer text-base"
              >
                ✕
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                const fd = new FormData(e.currentTarget);
                void handlePatchMetric(editingMetric.id, {
                  label: fd.get("label"),
                  value: Math.floor(Number(fd.get("value")) || 0),
                  unit: fd.get("unit") || null,
                  source: fd.get("source") || null,
                  periodLabel: fd.get("periodLabel") || null,
                  sortOrder: Math.floor(Number(fd.get("sortOrder")) || 0),
                  published: fd.get("published") === "on",
                });
              }}
              className="space-y-3"
            >
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold text-teal-900/70 mb-1">
                    Metric Value (Integer Number):
                  </label>
                  <input
                    name="value"
                    type="number"
                    defaultValue={editingMetric.value ?? 0}
                    required
                    className="w-full rounded-xl border p-2 text-xs font-display font-bold text-teal-950"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-teal-900/70 mb-1">
                    Unit / Suffix:
                  </label>
                  <input
                    name="unit"
                    defaultValue={editingMetric.unit || ""}
                    placeholder="e.g. Resident Boys, Meals / Year, % In School"
                    className="w-full rounded-xl border p-2 text-xs text-teal-950"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-teal-900/70 mb-1">
                    Metric Headline / Label:
                  </label>
                  <input
                    name="label"
                    defaultValue={editingMetric.label}
                    required
                    placeholder="e.g. Children in Foster Care"
                    className="w-full rounded-xl border p-2 text-xs font-semibold text-teal-950"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-teal-900/70 mb-1">
                    Audited Source Reference:
                  </label>
                  <input
                    name="source"
                    defaultValue={editingMetric.source || ""}
                    placeholder="e.g. Govt JJ Act KA18CH0242"
                    className="w-full rounded-xl border p-2 text-xs text-teal-950"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-teal-900/70 mb-1">
                    Period / Cohort Label:
                  </label>
                  <input
                    name="periodLabel"
                    defaultValue={editingMetric.periodLabel || ""}
                    placeholder="e.g. Boys Ages 07–18"
                    className="w-full rounded-xl border p-2 text-xs text-teal-950"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-teal-900/70 mb-1">
                    Display Sort Order:
                  </label>
                  <input
                    name="sortOrder"
                    type="number"
                    defaultValue={editingMetric.sortOrder ?? 0}
                    className="w-full rounded-xl border p-2 text-xs font-mono text-teal-950"
                  />
                </div>

                <div className="flex items-center pt-5">
                  <label className="flex items-center gap-2 text-xs font-bold text-teal-950 cursor-pointer">
                    <input
                      type="checkbox"
                      name="published"
                      defaultChecked={editingMetric.published !== false}
                      className="rounded text-emerald-600"
                    />
                    <span>Publish Live on Website</span>
                  </label>
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingMetric(null)}
                  className="rounded-xl px-4 py-2 text-xs font-bold text-gray-700 bg-gray-100 hover:bg-gray-200 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-saffron px-5 py-2 text-xs font-bold text-white hover:bg-saffron-dark transition cursor-pointer"
                >
                  Save Metric Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================== CREATE NEW IMPACT METRIC MODAL ==================== */}
      {newMetricModalOpen && (
        <div className="fixed inset-0 z-[100] flex flex-col justify-end sm:justify-center sm:items-center p-0 sm:p-4 bg-teal-950/70 backdrop-blur-xs animate-fadeIn">
          <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-white p-5 sm:p-6 shadow-2xl ring-1 ring-teal-900/10 space-y-4">
            <div className="sm:hidden mx-auto w-12 h-1.5 rounded-full bg-teal-900/20 mb-3 shrink-0" />
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <h4 className="font-display text-base font-bold text-teal-950">
                  Add New Verified Impact Metric
                </h4>
                <p className="text-xs text-teal-950/60">
                  Create a new statutory counter or impact statistic for the website.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setNewMetricModalOpen(false)}
                className="font-bold text-gray-500 hover:text-black cursor-pointer text-base"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateMetric} className="space-y-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold text-teal-900/70 mb-1">
                    Unique Key (lowercase_identifier):
                  </label>
                  <input
                    name="key"
                    required
                    placeholder="e.g. computer_lab_kits"
                    className="w-full rounded-xl border p-2 text-xs font-mono text-teal-950"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-teal-900/70 mb-1">
                    Metric Value (Integer Number):
                  </label>
                  <input
                    name="value"
                    type="number"
                    defaultValue={10}
                    required
                    className="w-full rounded-xl border p-2 text-xs font-display font-bold text-teal-950"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-teal-900/70 mb-1">
                    Metric Headline / Label:
                  </label>
                  <input
                    name="label"
                    required
                    placeholder="e.g. Digital Coding Lab Certifications"
                    className="w-full rounded-xl border p-2 text-xs font-semibold text-teal-950"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-teal-900/70 mb-1">
                    Unit / Suffix:
                  </label>
                  <input
                    name="unit"
                    placeholder="e.g. Boys Certified"
                    className="w-full rounded-xl border p-2 text-xs text-teal-950"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-teal-900/70 mb-1">
                    Audited Source:
                  </label>
                  <input
                    name="source"
                    placeholder="e.g. Computer Science Instructor Log"
                    className="w-full rounded-xl border p-2 text-xs text-teal-950"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-teal-900/70 mb-1">
                    Period / Cohort Label:
                  </label>
                  <input
                    name="periodLabel"
                    placeholder="e.g. 2024-25 Academic Year"
                    className="w-full rounded-xl border p-2 text-xs text-teal-950"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-teal-900/70 mb-1">
                    Display Sort Order:
                  </label>
                  <input
                    name="sortOrder"
                    type="number"
                    defaultValue={impactMetricsList.length + 1}
                    className="w-full rounded-xl border p-2 text-xs font-mono text-teal-950"
                  />
                </div>

                <div className="sm:col-span-2 flex items-center pt-2">
                  <label className="flex items-center gap-2 text-xs font-bold text-teal-950 cursor-pointer">
                    <input
                      type="checkbox"
                      name="published"
                      defaultChecked={true}
                      className="rounded text-emerald-600"
                    />
                    <span>Publish Immediately on Live Website</span>
                  </label>
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setNewMetricModalOpen(false)}
                  className="rounded-xl px-4 py-2 text-xs font-bold text-gray-700 bg-gray-100 hover:bg-gray-200 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-saffron px-5 py-2 text-xs font-bold text-white hover:bg-saffron-dark transition cursor-pointer"
                >
                  Create Impact Metric
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================== STRATEGY & BUSINESS PLAN MODAL ==================== */}
      <BusinessPlanModal
        isOpen={businessPlanOpen}
        onClose={() => setBusinessPlanOpen(false)}
      />

      <ValidationErrorModal
        isOpen={valModalOpen}
        title="Invalid Entry"
        message={valModalMsg}
        onClose={() => setValModalOpen(false)}
      />

      {/* ── ERGONOMIC MOBILE BOTTOM DOCK (For Staff on Phones) ── */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-teal-900/10 px-2 py-1.5 shadow-2xl safe-area-pb">
        <div className="flex items-center justify-around">
          <button
            type="button"
            onClick={() => handleModuleSwitch("overview")}
            className={`flex flex-col items-center justify-center py-1 px-2 rounded-xl transition min-w-[54px] min-h-[44px] cursor-pointer ${
              primaryModule === "overview"
                ? "text-teal-950 font-black bg-teal-900/10 ring-1 ring-teal-900/15"
                : "text-teal-950/60 hover:text-teal-950 font-medium"
            }`}
          >
            <span className="text-lg">📊</span>
            <span className="text-[10px] tracking-tight">Pulse</span>
          </button>


          <button
            type="button"
            onClick={() => handleModuleSwitch("donations")}
            className={`flex flex-col items-center justify-center py-1 px-2 rounded-xl transition min-w-[54px] min-h-[44px] cursor-pointer ${
              primaryModule === "donations"
                ? "text-teal-950 font-black bg-teal-900/10 ring-1 ring-teal-900/15"
                : "text-teal-950/60 hover:text-teal-950 font-medium"
            }`}
          >
            <span className="text-lg">💳</span>
            <span className="text-[10px] tracking-tight">Donations</span>
          </button>

          <button
            type="button"
            onClick={() => handleModuleSwitch("ashrama")}
            className={`flex flex-col items-center justify-center py-1 px-2 rounded-xl transition min-w-[54px] min-h-[44px] cursor-pointer ${
              primaryModule === "ashrama"
                ? "text-teal-950 font-black bg-teal-900/10 ring-1 ring-teal-900/15"
                : "text-teal-950/60 hover:text-teal-950 font-medium"
            }`}
          >
            <span className="text-lg">⚙️</span>
            <span className="text-[10px] tracking-tight">Ashrama</span>
          </button>
        </div>
      </nav>
    </div>
  );
}
