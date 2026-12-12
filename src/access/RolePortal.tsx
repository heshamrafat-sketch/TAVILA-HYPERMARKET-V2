import React, { useEffect, useState } from "react";
import { ChevronLeft } from "lucide-react";
import "./access.css";
// لوحة التحكم تستخدم أصناف Tailwind الموجودة في staff.css، فتُحمَّل مع البوابة.
import "../staff.css";
import { DOORS, doorByRole, doorBySlug, type DoorDef, type DoorRole } from "./roles";
import ManagerPricingCenter from "./ManagerPricingCenter";
import PartnerCommissionPayments from "./PartnerCommissionPayments";
import {
  clearSession,
  createSessionFromProfile,
  formatRemaining,
  mapStaffRole,
  readSession,
  type DoorSession,
} from "./session";
import { readStaffProfile, signOutStaff } from "./staffAuth";
import { watchStaffAuth } from "../services/serviceRequests";
import {
  PAGES,
  kpisForRole,
  pagesForRole,
  roleNames,
  type PageDef,
} from "./pages";
import ControlCenter, { type UserRole } from "../ControlCenter";
import StaffSignIn from "./StaffSignIn";
import GmSetup from "./GmSetup";
import AccountsPage from "./AccountsPage";
import DevicesPage from "./DevicesPage";
import {
  ServiceRequestsPage,
  ServiceProvidersPage,
  ServiceOffersPage
} from "./ServicePages";
import CommissionsPage from "./CommissionsPage";
import WhatsAppSettingsPage from "../whatsapp/WhatsAppSettingsPage";
import ActivityPage from "./ActivityPage";
import AccountingCenter from "../accounting/AccountingCenter";
import PricingCenter from "../pricing/PricingCenter";
import type { AccountingViewer } from "../accounting/types";

interface RolePortalProps {
  path: string;
  onNavigate: (path: string) => void;
  onBackToStore: () => void;
}

const panelRoleFor = (role: DoorRole): UserRole => {
  switch (role) {
    case "ADMIN":
      return "ADMIN";
    case "MERCHANT":
      return "MERCHANT";
    case "PARTNER":
      return "PARTNER";
    case "COURIER":
      return "COURIER";
    case "SERVICE":
      return "SERVICE";
    default:
      return "GM";
  }
};

// شاشات الحسابات: المدير والإدارة يشوفوا كل حاجة، والتاجر والمندوب يشوفوا
// حسابهم بس. أي دور تاني ممنوع من الشاشات دي.
const accountingViewerFor = (
  role: DoorRole,
  name: string
): AccountingViewer | null => {
  switch (role) {
    case "GM":
      return { role: "GM", name };
    case "ADMIN":
      return { role: "ADMIN", name };
    case "MERCHANT":
      return { role: "MERCHANT", name };
    case "COURIER":
      return { role: "COURIER", name };
    default:
      return null;
  }
};

// /enter/<slug>/<page-id> — لكل صفحة رابطها، والصلاحية تُفحص عند الفتح.
const parseRoute = (path: string): { slug: string; pageId: string | null } => {
  const parts = path.split("/").filter(Boolean);
  const slug = parts[1] ?? "";
  const pageId = parts[2] ?? null;
  return { slug, pageId };
};

export default function RolePortal({
  path,
  onNavigate,
  onBackToStore,
}: RolePortalProps) {
  const { slug, pageId } = parseRoute(path);

  if (path === '/enter/admin/gm-setup') {
    return <GmSetup onBack={() => onNavigate('/enter/admin')} />;
  }

  if (!slug) {
    return (
      <DoorIndex
        onPick={(door) => onNavigate(`/enter/${door.slug}`)}
        onBackToStore={onBackToStore}
      />
    );
  }

  const door = doorBySlug(slug);
  if (!door) {
    return (
      <div dir="rtl" lang="ar" className="door-shell">
        <div className="door-wrap">
          <div className="door-card">
            <div className="door-band">
              <span className="door-chip">TAVILA</span>
              <div className="door-title">البوابة غير موجودة</div>
              <div className="door-subtitle">
                المسار /enter/{slug} ليس باب دخول معروف.
              </div>
            </div>
            <div className="door-body">
              <button
                type="button"
                className="door-btn"
                onClick={() => onNavigate("/enter")}
              >
                كل أبواب الدخول
              </button>
              <button
                type="button"
                className="door-btn door-btn-ghost"
                onClick={onBackToStore}
              >
                العودة إلى المتجر
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <DoorGate
      key={door.role}
      door={door}
      initialPageId={pageId}
      onNavigate={onNavigate}
      onBackToStore={onBackToStore}
    />
  );
}

function DoorIndex({
  onPick,
  onBackToStore,
}: {
  onPick: (door: DoorDef) => void;
  onBackToStore: () => void;
}) {
  return (
    <div dir="rtl" lang="ar" className="door-shell">
      <div className="door-wrap">
        <div className="door-brandbar">
          <span className="door-brandmark">ت</span>
          <div className="door-brandtext">
            <span className="door-brandname">تافيلا</span>
            <span className="door-brandsub">TAVILA</span>
          </div>
        </div>

        <div className="door-hero">
          <span className="door-hero-eyebrow">TAVILA ACCESS</span>
          <h1 className="door-hero-title">أبواب الدخول</h1>
          <p className="door-hero-sub">
            كل دور يدخل من بابه وحسابه. هذه الصفحة غير مرتبطة بواجهة المتجر.
          </p>
        </div>

        <div className="door-grid">
          {DOORS.map((door) => (
            <button
              key={door.role}
              type="button"
              className="door-tile"
              onClick={() => onPick(door)}
            >
              <span
                className="door-tile-mono"
                style={{ background: door.accentSoft, color: door.accent }}
              >
                {door.monogram}
              </span>
              <span className="door-tile-body">
                <span className="door-tile-title">{door.title}</span>
                <span className="door-tile-sub">{door.summary}</span>
              </span>
              <span className="door-tile-arrow" aria-hidden="true">
                <ChevronLeft size={17} />
              </span>
            </button>
          ))}
        </div>

        <button type="button" className="door-btn door-btn-ghost" onClick={onBackToStore}>
          العودة إلى المتجر
        </button>
      </div>
    </div>
  );
}

function DoorGate({
  door,
  initialPageId,
  onNavigate,
  onBackToStore,
}: {
  door: DoorDef;
  initialPageId: string | null;
  onNavigate: (path: string) => void;
  onBackToStore: () => void;
}) {
  const isCustomerDoor = door.role === "CUSTOMER";
  const [session, setSession] = useState<DoorSession | null>(() =>
    isCustomerDoor ? null : readSession(door.role)
  );
  const [checking, setChecking] = useState(!isCustomerDoor);
  const [signInError, setSignInError] = useState("");

  // الجلسة المحلية مجرد تذكير؛ الحقيقة هي جلسة Supabase وملف الموظف.
  // كل فتح للباب بيعيد القراءة، فالحساب الموقوف أو الدور المتغيّر يتقفل فورًا.
  useEffect(() => {
    if (isCustomerDoor) return;
    let alive = true;
    const refresh = async () => {
      const profile = await readStaffProfile();
      if (!alive) return;
      const mapped = profile ? mapStaffRole(profile.role) : null;
      if (profile && mapped && canEnterDoor(mapped.role, door.role) && profile.active) {
        rememberDoor(door.slug);
        setSession(createSessionFromProfile(profile, mapped.jobTitle));
        setSignInError("");
      } else {
        clearSession(door.role);
        setSession(null);
      }
      setChecking(false);
    };
    void refresh();
    // رابط الدخول اللي بييجي على الإيميل بيفتح جلسة بعد تحميل الصفحة، فالمراقبة دي
    // هي اللي بتدخّله من غير ما يعمل حاجة تانية.
    const unsubscribe = watchStaffAuth(() => {
      void refresh();
    });
    return () => {
      alive = false;
      unsubscribe();
    };
  }, [door.role, isCustomerDoor]);

  const handleSignedIn = async () => {
    setSignInError("");
    const profile = await readStaffProfile();
    if (!profile) {
      setSignInError("الحساب ده مش حساب طاقم على النظام.");
      await signOutStaff();
      return;
    }
    if (!profile.active) {
      setSignInError("الحساب موقوف. كلّم المدير العام.");
      await signOutStaff();
      return;
    }
    const mapped = mapStaffRole(profile.role);
    if (!mapped || !canEnterDoor(mapped.role, door.role)) {
      setSignInError("الحساب ده مش من طاقم الباب ده. ادخل من بابك.");
      await signOutStaff();
      return;
    }
    rememberDoor(door.slug);
    setSession(createSessionFromProfile(profile, mapped.jobTitle));
  };

  const handleLogout = async () => {
    clearSession(door.role);
    setSession(null);
    await signOutStaff();
    onNavigate(`/enter/${door.slug}`);
  };

  if (isCustomerDoor) {
    return (
      <div dir="rtl" lang="ar" className="door-shell">
        <div className="door-wrap">
          <div className="door-card">
            <div className="door-band">
              <span className="door-chip">TAVILA</span>
              <div className="door-title">{door.title}</div>
              <div className="door-subtitle">{door.subtitle}</div>
            </div>
            <div className="door-body">
              <div className="door-note">
                حساب العميل بيتعمل وبيتدخل عليه من المتجر نفسه (الحساب والعناوين
                والطلبات)، مفيش كود دخول هنا.
              </div>
              <button type="button" className="door-btn" onClick={onBackToStore}>
                الدخول من المتجر
              </button>
              <button
                type="button"
                className="door-btn door-btn-ghost"
                onClick={() => onNavigate("/enter")}
              >
                كل أبواب الدخول
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (checking) {
    return (
      <div dir="rtl" lang="ar" className="door-shell">
        <div className="door-wrap">
          <div className="door-card">
            <div className="door-body">
              <div className="door-note">جارٍ التحقق من الجلسة…</div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!session) {
    return (
      <StaffSignIn
        key={`${door.role}:${signInError}`}
        door={door}
        onSignedIn={handleSignedIn}
        onBackToStore={onBackToStore}
        onOpenIndex={() => onNavigate("/enter")}
        initialError={signInError}
      />
    );
  }

  return (
    <PortalHome
      door={door}
      session={session}
      initialPageId={initialPageId}
      onLogout={handleLogout}
      onNavigate={onNavigate}
      onOpenIndex={() => onNavigate("/enter")}
      onBackToStore={onBackToStore}
    />
  );
}

export function PortalHome({
  door,
  session,
  initialPageId,
  onLogout,
  onNavigate,
  onOpenIndex,
  onBackToStore,
}: {
  door: DoorDef;
  session: DoorSession;
  initialPageId: string | null;
  onLogout: () => void;
  onNavigate: (path: string) => void;
  onOpenIndex: () => void;
  onBackToStore: () => void;
}) {
  const [openPageId, setOpenPageId] = useState<string | null>(initialPageId);
  const pages = pagesForRole(door.role, session.panelRole);
  const kpis = kpisForRole(door.role, session.name);

  useEffect(() => {
    setOpenPageId(initialPageId);
  }, [initialPageId]);

  const openPage = openPageId
    ? pages.find((page) => page.id === openPageId) ?? null
    : null;
  const denied = Boolean(openPageId) && !openPage;

  const goToPage = (page: PageDef) => {
    if (page.surface === "storefront" && page.storePath) {
      onNavigate(page.storePath);
      return;
    }
    onNavigate(`/enter/${door.slug}/${page.id}`);
  };

  const goHome = () => onNavigate(`/enter/${door.slug}`);

  if (denied) {
    return (
      <div dir="rtl" lang="ar" className="portal-shell">
        <div className="portal-wrap">
          <div className="door-card">
            <div className="door-band">
              <span className="door-chip">TAVILA</span>
              <div className="door-title">صفحة غير مصرّح بها</div>
              <div className="door-subtitle">
                دور «{door.label}» لا يملك صلاحية فتح هذه الصفحة.
              </div>
            </div>
            <div className="door-body">
              <button type="button" className="door-btn" onClick={goHome}>
                رجوع إلى بوابة {door.label}
              </button>
              <button type="button" className="door-btn door-btn-ghost" onClick={onLogout}>
                خروج
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (openPage && openPage.accounting) {
    const viewer = accountingViewerFor(door.role, session.name);
    return (
      <div dir="rtl" lang="ar" className="portal-shell">
        <div className="portal-wrap">
          <div className="back-bar">
            <span className="back-bar-title">{openPage.title}</span>
            <span style={{ display: "flex", gap: 6 }}>
              <button type="button" className="back-bar-btn" onClick={goHome}>
                رجوع للبوابة
              </button>
              <button type="button" className="back-bar-btn" onClick={onLogout}>
                خروج
              </button>
            </span>
          </div>
          {viewer ? (
            <AccountingCenter screen={openPage.accounting} viewer={viewer} />
          ) : (
            <div className="door-card">
              <div className="door-body">
                <div className="door-note">
                  دور «{door.label}» لا يفتح شاشات الحسابات والتسويات.
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (openPage && openPage.surface === "commissions") {
    return (
      <div dir="rtl" lang="ar" className="portal-shell">
        <div className="portal-wrap">
          <div className="back-bar">
            <span className="back-bar-title">{openPage.title}</span>
            <span style={{ display: "flex", gap: 6 }}>
              <button type="button" className="back-bar-btn" onClick={goHome}>
                رجوع للبوابة
              </button>
              <button type="button" className="back-bar-btn" onClick={onLogout}>
                خروج
              </button>
            </span>
          </div>
          <React.Suspense fallback={null}>
            <ManagerPricingCenter />
          </React.Suspense>
        </div>
      </div>
    );
  }

  if (openPage && openPage.surface === "commission_payments") {
    return (
      <div dir="rtl" lang="ar" className="portal-shell">
        <div className="portal-wrap">
          <div className="back-bar">
            <span className="back-bar-title">{openPage.title}</span>
            <span style={{ display: "flex", gap: 6 }}>
              <button type="button" className="back-bar-btn" onClick={goHome}>
                رجوع للبوابة
              </button>
              <button type="button" className="back-bar-btn" onClick={onLogout}>
                خروج
              </button>
            </span>
          </div>
          <React.Suspense fallback={null}>
            <PartnerCommissionPayments />
          </React.Suspense>
        </div>
      </div>
    );
  }

  if (openPage && openPage.surface === "pricing") {
    return (
      <div dir="rtl" lang="ar" className="portal-shell">
        <div className="portal-wrap">
          <div className="back-bar">
            <span className="back-bar-title">{openPage.title}</span>
            <span style={{ display: "flex", gap: 6 }}>
              <button type="button" className="back-bar-btn" onClick={goHome}>
                رجوع للبوابة
              </button>
              <button type="button" className="back-bar-btn" onClick={onLogout}>
                خروج
              </button>
            </span>
          </div>
          <PricingCenter userName={session.name} />
        </div>
      </div>
    );
  }

  if (openPage && openPage.surface === "panel" && openPage.panelTab) {
    return (
      <div dir="rtl" lang="ar" className="portal-shell">
        <div className="portal-wrap">
          <div className="back-bar">
            <span className="back-bar-title">{openPage.title}</span>
            <span style={{ display: "flex", gap: 6 }}>
              <button type="button" className="back-bar-btn" onClick={goHome}>
                رجوع للبوابة
              </button>
              <button type="button" className="back-bar-btn" onClick={onLogout}>
                خروج
              </button>
            </span>
          </div>
          <ControlCenter
            currentUserName={session.name}
            currentRole={session.panelRole ?? panelRoleFor(door.role)}
            governorateIds={session.governorateIds}
            initialTab={openPage.panelTab}
            onExit={onLogout}
          />
        </div>
      </div>
    );
  }

  if (openPage) {
    return (
      <div dir="rtl" lang="ar" className="portal-shell">
        <div className="portal-wrap">
          <PageView page={openPage} session={session} onBack={goHome} />
        </div>
      </div>
    );
  }

  return (
    <div dir="rtl" lang="ar" className="portal-shell">
      <div className="portal-wrap">
        <header className="portal-head">
          <div className="portal-head-row">
            <div className="portal-identity">
              <span className="portal-avatar">{door.monogram}</span>
              <div className="portal-identity-text">
                <div className="portal-name" dir="auto">
                  {session.name}
                </div>
                <div className="portal-job">
                  {session.jobTitle} · الجلسة تنتهي بعد {formatRemaining(session.expiresAt)}
                </div>
              </div>
            </div>
            <span className="portal-role-chip">{door.label}</span>
          </div>
          <div className="portal-actions">
            <button type="button" className="portal-btn" onClick={onOpenIndex}>
              تغيير الدور
            </button>
            <button type="button" className="portal-btn" onClick={onBackToStore}>
              المتجر
            </button>
            <button type="button" className="portal-btn" onClick={onLogout}>
              خروج
            </button>
          </div>
        </header>

        <div className="kpi-grid">
          {kpis.map((kpi) => (
            <div key={kpi.label} className="kpi-card">
              <div className="kpi-label">{kpi.label}</div>
              <div className="kpi-value">{kpi.value}</div>
              <div className="kpi-hint">{kpi.hint}</div>
            </div>
          ))}
        </div>

        <div className="section-title">صفحات {door.label}</div>
        <div className="page-list">
          {pages.map((page) => (
            <button
              key={page.id}
              type="button"
              className="page-card"
              onClick={() => goToPage(page)}
            >
              <span className="page-card-top">
                <span className="page-card-title">{page.title}</span>
                <span
                  className={
                    page.state === "ready"
                      ? "page-badge page-badge-ready"
                      : "page-badge page-badge-soon"
                  }
                >
                  {page.state === "ready" ? "جاهزة" : "قيد الإنشاء"}
                </span>
              </span>
              <span className="page-card-desc">{page.description}</span>
              <span className="page-card-roles">الأدوار: {roleNames(page.roles)}</span>
            </button>
          ))}
        </div>

        <div className="portal-note">
          صلاحياتك محددة بدور «{door.label}». الصفحات التي لا يظهر لها هذا الدور
          ممنوعة، ولو فتحت رابطها مباشرة سترفض البوابة الدخول إليها.
        </div>
      </div>
    </div>
  );
}

function PageView({
  page,
  session,
  onBack,
}: {
  page: PageDef;
  session: DoorSession;
  onBack: () => void;
}) {
  if (page.id === "admin-devices") {
    return <DevicesPage session={session} onBack={onBack} />;
  }
  if (page.id === "admin-users") {
    return <AccountsPage session={session} onBack={onBack} />;
  }
  if (page.id === "service-requests") {
    return <ServiceRequestsPage session={session} onBack={onBack} />;
  }
  if (page.id === "service-providers") {
    return <ServiceProvidersPage session={session} onBack={onBack} />;
  }
  if (page.id === "service-pricing") {
    return <ServiceOffersPage session={session} onBack={onBack} />;
  }
  if (page.id === "commission-settings") {
    return <CommissionsPage session={session} onBack={onBack} />;
  }
  if (page.id === "whatsapp-settings") {
    return <WhatsAppSettingsPage session={session} onBack={onBack} />;
  }
  if (page.id === "activity") {
    return <ActivityPage session={session} onBack={onBack} />;
  }
  return (
    <>
      <div className="back-bar">
        <span className="back-bar-title">{page.title}</span>
        <button type="button" className="back-bar-btn" onClick={onBack}>
          رجوع للبوابة
        </button>
      </div>

      <div className="door-card">
        <div className="door-band">
          <span className="door-chip">TAVILA</span>
          <div className="door-title">{page.title}</div>
          <div className="door-subtitle">{page.description}</div>
        </div>
        <div className="door-body">
          <div className="page-card-roles">الأدوار المسموح لها: {roleNames(page.roles)}</div>
          {page.matrix ? <MatrixList /> : null}
          {!page.matrix && page.table ? (
            <div className="table-scroll">
              <table className="data-table">
                <thead>
                  <tr>
                    {page.table.columns.map((column) => (
                      <th key={column}>{column}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {page.table.rows.map((row, rowIndex) => (
                    <tr key={`${page.id}-${rowIndex}`}>
                      {row.map((cell, cellIndex) => (
                        <td key={`${page.id}-${rowIndex}-${cellIndex}`}>{cell}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}
          {!page.matrix && !page.table ? (
            <div className="door-note">
              هذه الصفحة تُفتح من بوابة المتجر، وليست جزءاً من لوحة الإدارة.
            </div>
          ) : null}
        </div>
      </div>
    </>
  );
}

function MatrixList() {
  return (
    <div className="matrix-list">
      {PAGES.map((page) => (
        <div key={page.id} className="matrix-row">
          <div className="matrix-page">{page.title}</div>
          <div className="matrix-chips">
            {DOORS.map((door) => (
              <span
                key={`${page.id}-${door.role}`}
                className={
                  page.roles.includes(door.role)
                    ? "matrix-chip matrix-chip-on"
                    : "matrix-chip"
                }
              >
                {door.label}
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}


// المدير العام بيدخل باب الأدمن كمان: هو اللي بيشرف عليه، ومفيش سبب يترفض
// منها ويرجع للصفحة الرئيسية. أي دور تاني بيفضل على بابه بس.
const canEnterDoor = (role: string, doorRole: string): boolean =>
  role === doorRole || (role === "GM" && doorRole === "ADMIN");

// آخر باب دخله الموظف: بيتحفظ عشان الريفريش يرجّعه للوحة بدل الصفحة الرئيسية.
const rememberDoor = (slug: string): void => {
  try {
    window.sessionStorage.setItem("tavila-last-staff-door", slug);
  } catch {
    /* التخزين مقفول */
  }
};

export const roleDoorPath = (role: DoorRole): string => `/enter/${doorByRole(role).slug}`;
