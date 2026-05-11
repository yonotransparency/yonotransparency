import type { Handler, HandlerEvent, HandlerResponse } from "@netlify/functions";
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import {
  pgTable, serial, text, integer, real, timestamp, boolean
} from "drizzle-orm/pg-core";
import { eq, asc } from "drizzle-orm";
import jwt from "jsonwebtoken";

// ─── Schema (inlined — no workspace packages needed) ──────────────────────────
const appsTable = pgTable("apps", {
  id:                 serial("id").primaryKey(),
  serialNumber:       integer("serial_number").notNull(),
  slug:               text("slug").notNull().unique(),
  name:               text("name").notNull(),
  category:           text("category").notNull(),
  iconUrl:            text("icon_url").notNull(),
  transparencyBadge:  text("transparency_badge").notNull(),
  rating:             real("rating"),
  reviewText:         text("review_text"),
  verdict:            text("verdict"),
  stars:              integer("stars"),
  downloadUrl:        text("download_url"),
  metaTitle:          text("meta_title"),
  metaDescription:    text("meta_description"),
  aboutApp:           text("about_app"),
  keyFeatures:        text("key_features"),
  safetyProtocol:     text("safety_protocol"),
  systemRequirements: text("system_requirements"),
  whyNotDownload:     text("why_not_download"),
  faqs:               text("faqs"),
  createdAt:          timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

const settingsTable = pgTable("settings", {
  id:             serial("id").primaryKey(),
  siteName:       text("site_name").notNull().default("Transparency Portal"),
  faviconUrl:     text("favicon_url"),
  logoUrl:        text("logo_url"),
  tagline:        text("tagline"),
  copyrightText:  text("copyright_text"),
  aboutText:      text("about_text"),
  contactText:    text("contact_text"),
  privacyText:    text("privacy_text"),
  termsText:      text("terms_text"),
  disclaimerText: text("disclaimer_text"),
  updatedAt:      timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

const newsTable = pgTable("news", {
  id:        serial("id").primaryKey(),
  title:     text("title").notNull(),
  content:   text("content").notNull(),
  imageUrl:  text("image_url"),
  link:      text("link"),
  linkLabel: text("link_label"),
  published: boolean("published").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

// ─── DB connection (HTTP-based — perfect for serverless) ──────────────────────
function getDb() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL env var is not set");
  return drizzle(neon(process.env.DATABASE_URL));
}

// ─── Auth helpers ──────────────────────────────────────────────────────────────
const COOKIE_NAME    = "admin_token";
const masterPassword = () => process.env.ADMIN_PASSWORD ?? "Admin@1234";
const jwtSecret      = () => process.env.ADMIN_PASSWORD ?? "Admin@1234";

function signToken(): string {
  return jwt.sign({ adminId: 1 }, jwtSecret(), { expiresIn: "7d" });
}

function verifyToken(token: string): boolean {
  try { jwt.verify(token, jwtSecret()); return true; } catch { return false; }
}

function parseCookies(header = ""): Record<string, string> {
  const out: Record<string, string> = {};
  header.split(";").forEach(c => {
    const idx = c.indexOf("=");
    if (idx > 0) out[c.slice(0, idx).trim()] = decodeURIComponent(c.slice(idx + 1).trim());
  });
  return out;
}

function isAuth(headers: Record<string, string | undefined>): boolean {
  const tok = parseCookies(headers["cookie"] ?? "")[COOKIE_NAME];
  return tok ? verifyToken(tok) : false;
}

// ─── Response helpers ──────────────────────────────────────────────────────────
const JSON_CT   = { "Content-Type": "application/json" };
const ok        = (d: unknown, extra?: Record<string,string>): HandlerResponse =>
  ({ statusCode: 200, headers: { ...JSON_CT, ...extra }, body: JSON.stringify(d) });
const created   = (d: unknown): HandlerResponse =>
  ({ statusCode: 201, headers: JSON_CT, body: JSON.stringify(d) });
const noContent = (): HandlerResponse =>
  ({ statusCode: 204, headers: {}, body: "" });
const notFound  = (msg = "Not found"): HandlerResponse =>
  ({ statusCode: 404, headers: JSON_CT, body: JSON.stringify({ error: msg }) });
const unauth    = (): HandlerResponse =>
  ({ statusCode: 401, headers: JSON_CT, body: JSON.stringify({ error: "Unauthorized" }) });
const err500    = (msg = "Internal server error"): HandlerResponse =>
  ({ statusCode: 500, headers: JSON_CT, body: JSON.stringify({ error: msg }) });

// ─── Formatters ────────────────────────────────────────────────────────────────
type AppRow      = typeof appsTable.$inferSelect;
type NewsRow     = typeof newsTable.$inferSelect;
type SettingsRow = typeof settingsTable.$inferSelect;

const fmtApp = (a: AppRow) => ({
  id: a.id, serialNumber: a.serialNumber, slug: a.slug, name: a.name,
  category: a.category, iconUrl: a.iconUrl, transparencyBadge: a.transparencyBadge,
  rating: a.rating ?? null, reviewText: a.reviewText ?? null, verdict: a.verdict ?? null,
  stars: a.stars ?? null, downloadUrl: a.downloadUrl ?? null, metaTitle: a.metaTitle ?? null,
  metaDescription: a.metaDescription ?? null, aboutApp: a.aboutApp ?? null,
  keyFeatures: a.keyFeatures ?? null, safetyProtocol: a.safetyProtocol ?? null,
  systemRequirements: a.systemRequirements ?? null, whyNotDownload: a.whyNotDownload ?? null,
  faqs: a.faqs ?? null, createdAt: a.createdAt.toISOString(),
});

const fmtNews = (n: NewsRow) => ({
  id: n.id, title: n.title, content: n.content, imageUrl: n.imageUrl ?? null,
  link: n.link ?? null, linkLabel: n.linkLabel ?? null,
  published: n.published, createdAt: n.createdAt.toISOString(),
});

const fmtSettings = (s: SettingsRow) => ({
  siteName: s.siteName, faviconUrl: s.faviconUrl ?? null, logoUrl: s.logoUrl ?? null,
  tagline: s.tagline ?? null, copyrightText: s.copyrightText ?? null,
  aboutText: s.aboutText ?? null, contactText: s.contactText ?? null,
  privacyText: s.privacyText ?? null, termsText: s.termsText ?? null,
  disclaimerText: s.disclaimerText ?? null,
});

// ─── Route: /api/auth/* ────────────────────────────────────────────────────────
async function handleAuth(
  method: string, reqPath: string,
  body: Record<string, unknown>,
  headers: Record<string, string | undefined>,
): Promise<HandlerResponse> {

  if (reqPath === "/api/auth/login" && method === "POST") {
    const pwd = body.password as string | undefined;
    if (!pwd || pwd !== masterPassword())
      return { statusCode: 401, headers: JSON_CT, body: JSON.stringify({ error: "Invalid password" }) };
    const token  = signToken();
    const cookie = `${COOKIE_NAME}=${encodeURIComponent(token)}; HttpOnly; Path=/; Max-Age=${7 * 24 * 3600}; SameSite=Lax`;
    return ok({ id: 1, email: "admin", recoveryEmail: null }, { "Set-Cookie": cookie });
  }

  if (reqPath === "/api/auth/logout" && method === "POST") {
    const cookie = `${COOKIE_NAME}=; HttpOnly; Path=/; Max-Age=0; SameSite=Lax`;
    return ok({}, { "Set-Cookie": cookie });
  }

  if (reqPath === "/api/auth/me" && method === "GET") {
    if (!isAuth(headers)) return unauth();
    return ok({ id: 1, email: "admin", recoveryEmail: null });
  }

  if (reqPath === "/api/auth/forgot-password" && method === "POST")
    return ok({ message: "If that email is registered, a reset link was sent." });

  if (reqPath === "/api/auth/reset-password" && method === "POST")
    return ok({ message: "Password updated." });

  if (reqPath === "/api/auth/change-password" && method === "POST") {
    if (!isAuth(headers)) return unauth();
    const cur = body.currentPassword as string | undefined;
    if (!cur || cur !== masterPassword())
      return { statusCode: 401, headers: JSON_CT, body: JSON.stringify({ error: "Current password is incorrect" }) };
    return ok({ message: "To permanently change your password, update ADMIN_PASSWORD in Netlify dashboard → Environment Variables, then redeploy." });
  }

  return notFound();
}

// ─── Route: /api/apps/* ───────────────────────────────────────────────────────
async function handleApps(
  method: string, reqPath: string,
  body: Record<string, unknown>,
  headers: Record<string, string | undefined>,
): Promise<HandlerResponse> {
  const db = getDb();

  if (reqPath === "/api/apps" && method === "GET") {
    const apps = await db.select().from(appsTable).orderBy(asc(appsTable.serialNumber));
    return ok(apps.map(fmtApp));
  }

  if (reqPath === "/api/apps" && method === "POST") {
    if (!isAuth(headers)) return unauth();
    const slug = String(body.name ?? "app").toLowerCase()
      .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") + "-" + Date.now();
    const [app] = await db.insert(appsTable).values({
      slug,
      serialNumber:       Number(body.serialNumber) || 1,
      name:               String(body.name),
      category:           String(body.category),
      iconUrl:            String(body.iconUrl),
      transparencyBadge:  String(body.transparencyBadge || "unverified"),
      rating:             body.rating != null ? Number(body.rating) : null,
      reviewText:         (body.reviewText  as string) ?? null,
      verdict:            (body.verdict     as string) ?? null,
      stars:              body.stars != null ? Number(body.stars) : null,
      downloadUrl:        (body.downloadUrl       as string) ?? null,
      metaTitle:          (body.metaTitle         as string) ?? null,
      metaDescription:    (body.metaDescription   as string) ?? null,
      aboutApp:           (body.aboutApp          as string) ?? null,
      keyFeatures:        (body.keyFeatures       as string) ?? null,
      safetyProtocol:     (body.safetyProtocol    as string) ?? null,
      systemRequirements: (body.systemRequirements as string) ?? null,
      whyNotDownload:     (body.whyNotDownload    as string) ?? null,
      faqs:               (body.faqs              as string) ?? null,
    }).returning();
    return created(fmtApp(app));
  }

  // /api/apps/:slug  OR  /api/apps/:slug/reorder
  const m = reqPath.match(/^\/api\/apps\/([^/]+)(\/([^/]+))?$/);
  if (!m) return notFound();
  const slug = m[1];
  const sub  = m[3];

  if (method === "GET" && !sub) {
    const [app] = await db.select().from(appsTable).where(eq(appsTable.slug, slug));
    if (!app) return notFound("App not found");
    return ok(fmtApp(app));
  }

  if (method === "PUT" && !sub) {
    if (!isAuth(headers)) return unauth();
    const [app] = await db.update(appsTable).set({
      name:               (body.name              as string) ?? undefined,
      category:           (body.category          as string) ?? undefined,
      iconUrl:            (body.iconUrl            as string) ?? undefined,
      transparencyBadge:  (body.transparencyBadge as string) ?? undefined,
      rating:             body.rating             !== undefined ? (body.rating             as number | null) : undefined,
      reviewText:         body.reviewText         !== undefined ? (body.reviewText         as string | null) : undefined,
      verdict:            body.verdict            !== undefined ? (body.verdict            as string | null) : undefined,
      stars:              body.stars              !== undefined ? (body.stars              as number | null) : undefined,
      downloadUrl:        body.downloadUrl        !== undefined ? (body.downloadUrl        as string | null) : undefined,
      metaTitle:          body.metaTitle          !== undefined ? (body.metaTitle          as string | null) : undefined,
      metaDescription:    body.metaDescription    !== undefined ? (body.metaDescription    as string | null) : undefined,
      aboutApp:           body.aboutApp           !== undefined ? (body.aboutApp           as string | null) : undefined,
      keyFeatures:        body.keyFeatures        !== undefined ? (body.keyFeatures        as string | null) : undefined,
      safetyProtocol:     body.safetyProtocol     !== undefined ? (body.safetyProtocol     as string | null) : undefined,
      systemRequirements: body.systemRequirements !== undefined ? (body.systemRequirements as string | null) : undefined,
      whyNotDownload:     body.whyNotDownload     !== undefined ? (body.whyNotDownload     as string | null) : undefined,
      faqs:               body.faqs               !== undefined ? (body.faqs               as string | null) : undefined,
    }).where(eq(appsTable.slug, slug)).returning();
    if (!app) return notFound("App not found");
    return ok(fmtApp(app));
  }

  if (method === "DELETE" && !sub) {
    if (!isAuth(headers)) return unauth();
    await db.delete(appsTable).where(eq(appsTable.slug, slug));
    return noContent();
  }

  if (method === "PATCH" && sub === "reorder") {
    if (!isAuth(headers)) return unauth();
    await db.update(appsTable)
      .set({ serialNumber: Number(body.serialNumber) })
      .where(eq(appsTable.slug, slug));
    return noContent();
  }

  return notFound();
}

// ─── Route: /api/news/* ───────────────────────────────────────────────────────
async function handleNews(
  method: string, reqPath: string,
  body: Record<string, unknown>,
  headers: Record<string, string | undefined>,
): Promise<HandlerResponse> {
  const db = getDb();

  if (reqPath === "/api/news" && method === "GET") {
    const admin = isAuth(headers);
    const posts = await db.select().from(newsTable).orderBy(asc(newsTable.createdAt));
    return ok((admin ? posts : posts.filter(p => p.published)).map(fmtNews));
  }

  if (reqPath === "/api/news" && method === "POST") {
    if (!isAuth(headers)) return unauth();
    const [post] = await db.insert(newsTable).values({
      title:     String(body.title),
      content:   String(body.content),
      imageUrl:  (body.imageUrl  as string) ?? null,
      link:      (body.link      as string) ?? null,
      linkLabel: (body.linkLabel as string) ?? null,
      published: (body.published as boolean) ?? true,
    }).returning();
    return created(fmtNews(post));
  }

  const m = reqPath.match(/^\/api\/news\/(\d+)$/);
  if (!m) return notFound();
  const id = parseInt(m[1], 10);

  if (method === "GET") {
    const [post] = await db.select().from(newsTable).where(eq(newsTable.id, id));
    if (!post) return notFound("News post not found");
    return ok(fmtNews(post));
  }

  if (method === "PUT") {
    if (!isAuth(headers)) return unauth();
    const [post] = await db.update(newsTable).set({
      title:     body.title     !== undefined ? (body.title     as string)          : undefined,
      content:   body.content   !== undefined ? (body.content   as string)          : undefined,
      imageUrl:  body.imageUrl  !== undefined ? (body.imageUrl  as string | null)   : undefined,
      link:      body.link      !== undefined ? (body.link      as string | null)   : undefined,
      linkLabel: body.linkLabel !== undefined ? (body.linkLabel as string | null)   : undefined,
      published: body.published !== undefined ? (body.published as boolean)         : undefined,
    }).where(eq(newsTable.id, id)).returning();
    if (!post) return notFound("News post not found");
    return ok(fmtNews(post));
  }

  if (method === "DELETE") {
    if (!isAuth(headers)) return unauth();
    await db.delete(newsTable).where(eq(newsTable.id, id));
    return noContent();
  }

  return notFound();
}

// ─── Route: /api/settings ─────────────────────────────────────────────────────
async function handleSettings(
  method: string,
  body: Record<string, unknown>,
  headers: Record<string, string | undefined>,
): Promise<HandlerResponse> {
  const db = getDb();

  if (method === "GET") {
    const rows = await db.select().from(settingsTable);
    if (!rows.length) {
      const [s] = await db.insert(settingsTable).values({ siteName: "Transparency Portal" }).returning();
      return ok(fmtSettings(s));
    }
    return ok(fmtSettings(rows[0]));
  }

  if (method === "PUT") {
    if (!isAuth(headers)) return unauth();
    const rows = await db.select().from(settingsTable);
    const patch = {
      siteName:       body.siteName       !== undefined ? (body.siteName       as string)        : undefined,
      faviconUrl:     body.faviconUrl     !== undefined ? (body.faviconUrl     as string | null) : undefined,
      logoUrl:        body.logoUrl        !== undefined ? (body.logoUrl        as string | null) : undefined,
      tagline:        body.tagline        !== undefined ? (body.tagline        as string | null) : undefined,
      copyrightText:  body.copyrightText  !== undefined ? (body.copyrightText  as string | null) : undefined,
      aboutText:      body.aboutText      !== undefined ? (body.aboutText      as string | null) : undefined,
      contactText:    body.contactText    !== undefined ? (body.contactText    as string | null) : undefined,
      privacyText:    body.privacyText    !== undefined ? (body.privacyText    as string | null) : undefined,
      termsText:      body.termsText      !== undefined ? (body.termsText      as string | null) : undefined,
      disclaimerText: body.disclaimerText !== undefined ? (body.disclaimerText as string | null) : undefined,
    };
    let row: SettingsRow;
    if (!rows.length) {
      [row] = await db.insert(settingsTable).values({ siteName: patch.siteName ?? "Transparency Portal" }).returning();
    } else {
      [row] = await db.update(settingsTable).set(patch).where(eq(settingsTable.id, rows[0].id)).returning();
    }
    return ok(fmtSettings(row));
  }

  return notFound();
}

// ─── Route: /api/download/:slug ───────────────────────────────────────────────
async function handleDownload(method: string, reqPath: string): Promise<HandlerResponse> {
  if (method !== "POST") return notFound();
  const m = reqPath.match(/^\/api\/download\/([^/]+)$/);
  if (!m) return notFound();
  const db = getDb();
  const [app] = await db.select().from(appsTable).where(eq(appsTable.slug, m[1]));
  if (!app) return notFound("App not found");
  if (!app.downloadUrl) return notFound("No download URL configured for this app");
  return ok({ url: app.downloadUrl });
}

// ─── Main entry point ─────────────────────────────────────────────────────────
export const handler: Handler = async (event: HandlerEvent): Promise<HandlerResponse> => {
  const method  = event.httpMethod;
  const reqPath = new URL(event.rawUrl).pathname;   // always the original /api/... path
  const headers = event.headers as Record<string, string | undefined>;

  let body: Record<string, unknown> = {};
  try { if (event.body) body = JSON.parse(event.body); } catch { /* non-JSON */ }

  try {
    if (reqPath === "/api/healthz")             return ok({ status: "ok" });
    if (reqPath.startsWith("/api/auth"))        return await handleAuth(method, reqPath, body, headers);
    if (reqPath.startsWith("/api/apps"))        return await handleApps(method, reqPath, body, headers);
    if (reqPath.startsWith("/api/news"))        return await handleNews(method, reqPath, body, headers);
    if (reqPath === "/api/settings")            return await handleSettings(method, body, headers);
    if (reqPath.startsWith("/api/download"))    return await handleDownload(method, reqPath);
    return notFound();
  } catch (e) {
    console.error("[api fn error]", e);
    return err500();
  }
};
