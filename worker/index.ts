interface AssetsBinding {
  fetch(request: Request): Promise<Response>;
}

interface WorkerExecutionContext {
  waitUntil(promise: Promise<unknown>): void;
}

export interface Env {
  ASSETS: AssetsBinding;
  SERPAPI_API_KEY?: string;
  SHEET_WEBHOOK_URL?: string;
  SHEET_WEBHOOK_SECRET?: string;
}

interface SheetLookupResponse {
  ok: boolean;
  found?: boolean;
  active?: boolean;
  code?: string;
  shopName?: string;
  customerType?: string;
  mapsUrl?: string;
  placeId?: string;
  customNote?: string;
  savedCheckedIds?: string[];
  totalScore?: number | string;
  error?: string;
}

interface SerpUserReview {
  date?: string;
  date_iso8601?: string;
  rating?: number;
  response?: { text?: string };
}

interface SerpPost {
  media?: string;
  cta?: string;
  description?: string;
  date?: string;
}

interface SerpPlace {
  title?: string;
  place_id?: string;
  data_id?: string;
  data_cid?: string;
  address?: string;
  phone?: string;
  website?: string;
  rating?: number;
  reviews?: number;
  type?: string | string[];
  types?: string[];
  hours?: Array<Record<string, string>>;
  operating_hours?: Record<string, string>;
  open_state?: string;
  description?: string;
  unclaimed_listing?: boolean;
  service_options?: Record<string, boolean>;
  extensions?: Array<Record<string, unknown>>;
  images?: Array<{ title?: string; thumbnail?: string }>;
  thumbnail?: string;
  photos_link?: string;
  booking_link?: string;
  reserve_a_table?: string;
  order_online?: string;
  order_online_link?: string;
  posts?: SerpPost[];
  user_reviews?: {
    most_relevant?: SerpUserReview[];
  };
}

interface SerpKnowledgeGraph {
  title?: string;
  place_id?: string;
  address?: string;
  description?: string;
  merchant_description?: string;
}

interface SerpMapsResponse {
  error?: string;
  place_results?: SerpPlace;
  local_results?: SerpPlace[];
  knowledge_graph?: SerpKnowledgeGraph;
}

interface CheckEvaluation {
  passed: boolean;
  detail: string;
}

const ALLOWED_MAPS_HOSTS = new Set([
  'share.google',
  'maps.app.goo.gl',
  'goo.gl',
  'g.page',
  'google.com',
  'www.google.com',
  'maps.google.com',
]);

function jsonResponse(body: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

function isAllowedMapsUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return false;
    const host = parsed.hostname.toLowerCase();
    return ALLOWED_MAPS_HOSTS.has(host) || host.endsWith('.google.com');
  } catch {
    return false;
  }
}

async function resolveFinalMapsUrl(rawUrl: string): Promise<string> {
  if (!isAllowedMapsUrl(rawUrl)) return rawUrl;
  const host = new URL(rawUrl).hostname.toLowerCase();
  if (host !== 'share.google' && host !== 'maps.app.goo.gl' && host !== 'goo.gl' && host !== 'g.page') {
    return rawUrl;
  }

  try {
    const res = await fetch(rawUrl, {
      method: 'GET',
      redirect: 'follow',
      signal: AbortSignal.timeout(6000),
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
      },
    });
    const finalUrl = res.url || rawUrl;
    if (res.body) {
      await res.body.cancel().catch(() => {});
    }
    return isAllowedMapsUrl(finalUrl) ? finalUrl : rawUrl;
  } catch {
    return rawUrl;
  }
}

function parseMapsUrlHints(urlStr: string): {
  queryFromUrl?: string;
  lat?: number;
  lng?: number;
  placeIdFromUrl?: string;
  dataIdFromUrl?: string;
  kgmidFromUrl?: string;
} {
  try {
    const u = new URL(urlStr);
    const placeIdParam = u.searchParams.get('query_place_id') || u.searchParams.get('place_id') || undefined;
    const qParam = u.searchParams.get('q') || u.searchParams.get('query') || undefined;
    const kgmidParam = u.searchParams.get('kgmid') || undefined;

    let queryFromUrl = qParam;
    const placeMatch = u.pathname.match(/\/maps\/place\/([^/]+)/i);
    if (placeMatch && placeMatch[1]) {
      queryFromUrl = decodeURIComponent(placeMatch[1].replace(/\+/g, ' '));
    }

    let lat: number | undefined;
    let lng: number | undefined;
    const bangCoord = urlStr.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/);
    if (bangCoord) {
      lat = Number(bangCoord[1]);
      lng = Number(bangCoord[2]);
    } else {
      const atCoord = urlStr.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/);
      if (atCoord) {
        lat = Number(atCoord[1]);
        lng = Number(atCoord[2]);
      }
    }

    const dataIdMatch = urlStr.match(/!1s(0x[0-9a-f]+:0x[0-9a-f]+)/i);
    const dataIdFromUrl = dataIdMatch?.[1];

    return {
      queryFromUrl: queryFromUrl?.trim() || undefined,
      lat: Number.isFinite(lat) ? lat : undefined,
      lng: Number.isFinite(lng) ? lng : undefined,
      placeIdFromUrl: placeIdParam?.trim() || undefined,
      dataIdFromUrl,
      kgmidFromUrl: kgmidParam?.trim() || undefined,
    };
  } catch {
    return {};
  }
}

async function querySerpApi(
  params: Record<string, string>,
  apiKey: string,
  engine: 'google_maps' | 'google' = 'google_maps'
): Promise<SerpMapsResponse | null> {
  const url = new URL('https://serpapi.com/search.json');
  url.searchParams.set('engine', engine);
  url.searchParams.set('hl', 'en');
  url.searchParams.set('no_cache', 'true');
  if (engine === 'google') {
    url.searchParams.set('gl', 'us');
  }
  url.searchParams.set('api_key', apiKey);

  for (const [k, v] of Object.entries(params)) {
    if (v) url.searchParams.set(k, v);
  }

  const res = await fetch(url.toString(), {
    method: 'GET',
    signal: AbortSignal.timeout(15000),
  });

  if (!res.ok) return null;
  const data = (await res.json()) as SerpMapsResponse;
  if (data.error) return null;
  return data;
}

async function fetchPlaceViaSerpApi(
  opts: {
    placeId?: string;
    mapsUrl?: string;
    shopName?: string;
  },
  apiKey: string
): Promise<{ place: SerpPlace | null; resolvedMapsUrl: string; merchantDescription?: string }> {
  let resolvedMapsUrl = opts.mapsUrl || '';
  let merchantDescription: string | undefined;

  // 1. Fastest & exact (1 credit): direct place_id saved in Sheet
  if (opts.placeId) {
    const byId = await querySerpApi({ place_id: opts.placeId }, apiKey, 'google_maps');
    if (byId?.place_results) {
      return { place: byId.place_results, resolvedMapsUrl };
    }
  }

  let hints: ReturnType<typeof parseMapsUrlHints> = {};
  if (opts.mapsUrl) {
    resolvedMapsUrl = await resolveFinalMapsUrl(opts.mapsUrl);
    hints = parseMapsUrlHints(resolvedMapsUrl);

    if (hints.placeIdFromUrl) {
      const byUrlId = await querySerpApi({ place_id: hints.placeIdFromUrl }, apiKey, 'google_maps');
      if (byUrlId?.place_results) {
        return { place: byUrlId.place_results, resolvedMapsUrl };
      }
    }

    // 2. Exact branch resolution for share.google / Google Search links containing kgmid
    if (hints.kgmidFromUrl) {
      const kgRes = await querySerpApi(
        {
          q: hints.queryFromUrl || opts.shopName || 'business',
          kgmid: hints.kgmidFromUrl,
        },
        apiKey,
        'google'
      );
      const kg = kgRes?.knowledge_graph;
      merchantDescription = kg?.merchant_description || kg?.description || undefined;
      if (kg?.place_id) {
        const byKgPlaceId = await querySerpApi({ place_id: kg.place_id }, apiKey, 'google_maps');
        if (byKgPlaceId?.place_results) {
          return { place: byKgPlaceId.place_results, resolvedMapsUrl, merchantDescription };
        }
      }
      // Fallback: if KG returned exact address, search Maps with "Title + Address"
      if (kg?.title && kg?.address) {
        const byKgAddr = await querySerpApi({ q: `${kg.title} ${kg.address}` }, apiKey, 'google_maps');
        if (byKgAddr?.place_results) {
          return { place: byKgAddr.place_results, resolvedMapsUrl, merchantDescription };
        }
        const localHit = byKgAddr?.local_results?.[0];
        if (localHit?.place_id) {
          const detailed = await querySerpApi({ place_id: localHit.place_id }, apiKey, 'google_maps');
          if (detailed?.place_results) {
            return { place: detailed.place_results, resolvedMapsUrl, merchantDescription };
          }
        }
      }
    }

    // 3. Direct exact place fetch using Google Maps data_id + coordinates (1 credit)
    if (hints.dataIdFromUrl && typeof hints.lat === 'number' && typeof hints.lng === 'number') {
      const dataParam = `!4m5!3m4!1s${hints.dataIdFromUrl}!8m2!3d${hints.lat}!4d${hints.lng}`;
      const byData = await querySerpApi({ type: 'place', data: dataParam }, apiKey, 'google_maps');
      if (byData?.place_results) {
        return { place: byData.place_results, resolvedMapsUrl };
      }
    }
  }

  // 4. Fallback search by place name + coordinates
  const textQuery = hints.queryFromUrl || opts.shopName || '';
  if (!textQuery) {
    return { place: null, resolvedMapsUrl };
  }

  const searchParams: Record<string, string> = { q: textQuery };
  if (typeof hints.lat === 'number' && typeof hints.lng === 'number') {
    searchParams.ll = `@${hints.lat},${hints.lng},15z`;
  }

  const searchRes = await querySerpApi(searchParams, apiKey, 'google_maps');
  if (searchRes?.place_results) {
    return { place: searchRes.place_results, resolvedMapsUrl };
  }

  const firstLocal = searchRes?.local_results?.[0];
  if (firstLocal?.place_id) {
    const detailed = await querySerpApi({ place_id: firstLocal.place_id }, apiKey, 'google_maps');
    if (detailed?.place_results) {
      return { place: detailed.place_results, resolvedMapsUrl };
    }
    return { place: firstLocal, resolvedMapsUrl };
  }

  return { place: firstLocal || null, resolvedMapsUrl };
}

async function checkWebsiteReachable(rawUri: string): Promise<{ ok: boolean; https: boolean }> {
  try {
    const parsed = new URL(rawUri);
    const https = parsed.protocol === 'https:';
    const res = await fetch(parsed.toString(), {
      method: 'HEAD',
      redirect: 'follow',
      signal: AbortSignal.timeout(3500),
    });
    if (res.body) {
      await res.body.cancel().catch(() => {});
    }
    return { ok: res.status >= 200 && res.status < 405, https };
  } catch {
    return { ok: false, https: rawUri.startsWith('https://') };
  }
}

function normalizeTypes(place: SerpPlace): string[] {
  const list: string[] = [];
  if (Array.isArray(place.type)) {
    list.push(...place.type);
  } else if (typeof place.type === 'string' && place.type.trim()) {
    list.push(place.type.trim());
  }
  if (Array.isArray(place.types)) {
    list.push(...place.types);
  }
  return Array.from(new Set(list.map((t) => t.trim()).filter(Boolean)));
}

function countHourDays(place: SerpPlace): number {
  if (Array.isArray(place.hours) && place.hours.length > 0) {
    return place.hours.length;
  }
  if (place.operating_hours && typeof place.operating_hours === 'object') {
    return Object.keys(place.operating_hours).length;
  }
  return 0;
}

function isRecentRelativeText(text?: string, maxDays = 30): boolean {
  const raw = (text || '').trim();
  if (!raw) return false;
  const rel = raw.toLowerCase();
  if (/\b(just now|second|seconds|minute|minutes|hour|hours|today|yesterday)\b/.test(rel)) return true;
  const dayMatch = rel.match(/(\d+|a|an)\s+days?\s+ago/);
  if (dayMatch) {
    const n = dayMatch[1] === 'a' || dayMatch[1] === 'an' ? 1 : Number(dayMatch[1]);
    return n <= maxDays;
  }
  const weekMatch = rel.match(/(\d+|a|an)\s+weeks?\s+ago/);
  if (weekMatch) {
    const n = weekMatch[1] === 'a' || weekMatch[1] === 'an' ? 1 : Number(weekMatch[1]);
    return n * 7 <= maxDays;
  }
  const monthMatch = rel.match(/(\d+|a|an)\s+months?\s+ago/);
  if (monthMatch) {
    const n = monthMatch[1] === 'a' || monthMatch[1] === 'an' ? 1 : Number(monthMatch[1]);
    return n * 30 <= maxDays;
  }
  // Support absolute dates like "Nov 23, 2026" or "Dec 5"
  const parsedTs = Date.parse(raw);
  if (Number.isFinite(parsedTs)) {
    const diffDays = (Date.now() - parsedTs) / (24 * 60 * 60 * 1000);
    return diffDays >= -2 && diffDays <= maxDays;
  }
  return false;
}

function isRecentReviewDate(review: SerpUserReview): boolean {
  if (review.date_iso8601) {
    const ts = Date.parse(review.date_iso8601);
    if (Number.isFinite(ts)) {
      return ts >= Date.now() - 60 * 24 * 60 * 60 * 1000;
    }
  }
  return isRecentRelativeText(review.date, 60);
}

async function evaluatePlace(
  place: SerpPlace,
  lang: 'vi' | 'en',
  merchantDescription?: string
): Promise<{
  checks: Record<string, CheckEvaluation>;
  autoPassed: number;
  autoTotal: number;
  autoScore: number;
  postsCount: number;
  verifiedStatus: boolean;
}> {
  const isVi = lang === 'vi';
  const checks: Record<string, CheckEvaluation> = {};

  // 1. Business Name
  const name = (place.title || '').trim();
  const looksStuffed = name.length > 65 || /\b(near me|best|cheap|#1)\b/i.test(name) || name.includes('|');
  checks['real-name'] = {
    passed: Boolean(name) && !looksStuffed,
    detail: name
      ? looksStuffed
        ? isVi
          ? `Tên hiển thị hơi dài hoặc có dấu hiệu nhồi từ khóa: "${name}".`
          : `Name looks long or keyword-stuffed: "${name}".`
        : isVi
          ? `Tên hiển thị rõ ràng: "${name}".`
          : `Clear business name: "${name}".`
      : isVi
        ? 'Không đọc được tên doanh nghiệp.'
        : 'Business name is missing.',
  };

  // 2 & 3. Primary & Secondary Categories
  const categories = normalizeTypes(place);
  checks['primary-category'] = {
    passed: categories.length >= 1,
    detail:
      categories.length >= 1
        ? isVi
          ? `Danh mục chính: ${categories[0]}.`
          : `Primary category: ${categories[0]}.`
        : isVi
          ? 'Chưa xác định được danh mục chính.'
          : 'Primary category not detected.',
  };

  checks['secondary-categories'] = {
    passed: categories.length >= 2,
    detail:
      categories.length >= 2
        ? isVi
          ? `Đã có ${categories.length} danh mục: ${categories.join(', ')}.`
          : `${categories.length} categories configured: ${categories.join(', ')}.`
        : isVi
          ? 'Chỉ thấy 1 danh mục chính — nên bổ sung thêm danh mục phụ liên quan.'
          : 'Only 1 category found — add relevant secondary categories.',
  };

  // 4. Address
  checks['address'] = {
    passed: Boolean(place.address),
    detail: place.address
      ? isVi
        ? `Địa chỉ: ${place.address}.`
        : `Address: ${place.address}.`
      : isVi
        ? 'Chưa thấy địa chỉ công khai trên hồ sơ.'
        : 'Public address is missing on the listing.',
  };

  // 5. Phone
  checks['phone'] = {
    passed: Boolean(place.phone),
    detail: place.phone
      ? isVi
        ? `Số điện thoại đang hiển thị: ${place.phone}.`
        : `Phone number listed: ${place.phone}.`
      : isVi
        ? 'Thiếu số điện thoại trên Google Maps.'
        : 'No phone number listed on Google Maps.',
  };

  // 6. Website (HTTPS & live)
  if (place.website) {
    const webStatus = await checkWebsiteReachable(place.website);
    checks['website'] = {
      passed: webStatus.https && webStatus.ok,
      detail:
        webStatus.https && webStatus.ok
          ? isVi
            ? `Website hoạt động tốt (HTTPS): ${place.website}.`
            : `Website is live over HTTPS: ${place.website}.`
          : !webStatus.https
            ? isVi
              ? `Website chưa dùng HTTPS: ${place.website}.`
              : `Website is not using HTTPS: ${place.website}.`
            : isVi
              ? `Website có gắn link nhưng khó truy cập (${place.website}) — nên kiểm tra lại.`
              : `Website URL had a reachability issue (${place.website}) — please verify.`,
    };
  } else {
    checks['website'] = {
      passed: false,
      detail: isVi
        ? 'Hồ sơ Google Maps chưa gắn link website.'
        : 'No website link attached to your Google Business Profile.',
    };
  }

  // 7. Hours
  const daysCount = countHourDays(place);
  checks['hours'] = {
    passed: daysCount >= 7,
    detail:
      daysCount >= 7
        ? isVi
          ? 'Đã khai báo đủ lịch mở cửa 7 ngày trong tuần.'
          : 'Full 7-day business hours are published.'
        : isVi
          ? 'Chưa thấy lịch mở cửa đầy đủ 7 ngày trên hồ sơ.'
          : 'Complete 7-day opening hours were not found.',
  };

  // 8. Description (only auto-pass when detected, never false-fail because Google Maps hides owner description on many profiles)
  const desc = (place.description || merchantDescription || '').trim();
  if (desc.length >= 20) {
    checks['description'] = {
      passed: true,
      detail: isVi
        ? 'Hồ sơ đã có phần mô tả công khai rõ ràng.'
        : 'Business description is visibly published on the profile.',
    };
  }

  // 9. Rating
  const rating = typeof place.rating === 'number' ? place.rating : 0;
  const reviewCount = typeof place.reviews === 'number' ? place.reviews : 0;
  checks['rating'] = {
    passed: rating >= 4.0 && reviewCount > 0,
    detail:
      reviewCount > 0
        ? rating >= 4.0
          ? isVi
            ? `Đạt ${rating.toFixed(1)}★ trên tổng ${reviewCount} đánh giá.`
            : `Strong ${rating.toFixed(1)}★ rating across ${reviewCount} reviews.`
          : isVi
            ? `Điểm hiện tại ${rating.toFixed(1)}★ (${reviewCount} đánh giá) — cần đẩy lên từ 4.0★ trở lên.`
            : `Current rating is ${rating.toFixed(1)}★ (${reviewCount} reviews) — target 4.0★ or higher.`
        : isVi
          ? 'Chưa có đánh giá nào trên Google Maps.'
          : 'No Google reviews yet.',
  };

  // 10. Recent reviews (only auto-pass when confirmed in most_relevant; never false-fail because most_relevant isn't chronological)
  const reviewsList = place.user_reviews?.most_relevant || [];
  const recentCount = reviewsList.filter(isRecentReviewDate).length;
  if (recentCount > 0) {
    checks['recent-reviews'] = {
      passed: true,
      detail: isVi
        ? `Phát hiện ${recentCount} đánh giá nổi bật mới trong 60 ngày gần đây.`
        : `${recentCount} recent top review(s) posted within the last 60 days.`,
    };
  }

  // 11. Google Posts (real public posts from SerpApi!)
  const posts = Array.isArray(place.posts) ? place.posts : [];
  const postsCount = posts.length;
  const hasRecentPost = posts.some((p) => isRecentRelativeText(p.date, 30));
  checks['post-frequency'] = {
    passed: hasRecentPost,
    detail: hasRecentPost
      ? isVi
        ? `Đang có bài đăng Google Posts mới (${posts[0]?.date || 'gần đây'}).`
        : `Recent Google Post active (${posts[0]?.date || 'recently'}).`
      : postsCount > 0
        ? isVi
          ? `Bài Google Post gần nhất đã cũ (${posts[0]?.date || 'hơn 30 ngày'}) — nên đăng bài mới hàng tuần.`
          : `Latest Google Post is older (${posts[0]?.date || '30+ days ago'}) — publish weekly updates.`
        : isVi
          ? 'Chưa thấy bài đăng Google Posts công khai trên hồ sơ.'
          : 'No public Google Posts detected on the profile.',
  };

  if (postsCount > 0) {
    const hasPostMedia = posts.some((p) => Boolean(p.media));
    checks['post-image'] = {
      passed: hasPostMedia,
      detail: hasPostMedia
        ? isVi
          ? 'Google Posts đã có hình ảnh minh họa.'
          : 'Google Posts include visual media.'
        : isVi
          ? 'Bài Google Posts chưa thấy hình ảnh đính kèm.'
          : 'Google Posts appear to be missing images.',
    };

    const hasPostCta = posts.some((p) => Boolean(p.cta));
    checks['post-cta'] = {
      passed: hasPostCta,
      detail: hasPostCta
        ? isVi
          ? `Google Posts đã gắn nút CTA (${posts.find((p) => p.cta)?.cta}).`
          : `Google Posts include a call-to-action button (${posts.find((p) => p.cta)?.cta}).`
        : isVi
          ? 'Bài Google Posts chưa gắn nút kêu gọi hành động (CTA).'
          : 'Google Posts are missing a call-to-action button.',
    };

    const hasDetailedLocalPost = posts.some((p) => (p.description || '').trim().length >= 80);
    if (hasDetailedLocalPost) {
      checks['local-content'] = {
        passed: true,
        detail: isVi
          ? `Phát hiện ${postsCount} bài Google Posts có nội dung mô tả dịch vụ & địa phương rõ ràng.`
          : `${postsCount} Google Posts found with detailed local and service content.`,
      };
    }
  }

  // 12. Booking / ordering link (auto-pass if present; skip false-fail since many salons link booking on their website)
  if (place.booking_link || place.reserve_a_table || place.order_online || place.order_online_link) {
    checks['booking-link'] = {
      passed: true,
      detail: isVi
        ? 'Đã gắn link đặt lịch / đặt hàng trực tiếp trên Google Maps.'
        : 'Direct booking or ordering link is configured on Google Maps.',
    };
  }

  // 13. Attributes
  const hasExtensions = Array.isArray(place.extensions) && place.extensions.length > 0;
  checks['attributes-complete'] = {
    passed: hasExtensions,
    detail: hasExtensions
      ? isVi
        ? `Đã khai báo ${place.extensions!.length} nhóm thuộc tính tiện ích trên hồ sơ.`
        : `${place.extensions!.length} attribute groups configured on the profile.`
      : isVi
        ? 'Chưa thấy khai báo thuộc tính tiện ích (bãi đỗ xe, thanh toán, tiếp cận...).'
        : 'Profile attributes (parking, payment, accessibility) appear incomplete.',
  };

  // 14. Verified / Claimed status
  const isClaimed = place.unclaimed_listing !== true;
  const isClosed = /permanently closed/i.test(place.open_state || '');
  const verifiedStatus = isClaimed && !isClosed;
  checks['verified'] = {
    passed: verifiedStatus,
    detail: !isClaimed
      ? isVi
        ? 'Cảnh báo: Hồ sơ này hiển thị CHƯA ĐƯỢC XÁC MINH quyền sở hữu (Unclaimed listing)!'
        : 'Warning: This listing appears UNCLAIMED — verify ownership immediately!'
      : isClosed
        ? isVi
          ? 'Cảnh báo: Hồ sơ đang bị gắn nhãn Đóng cửa vĩnh viễn.'
          : 'Warning: Profile is marked Permanently Closed.'
        : isVi
          ? 'Hồ sơ đã được xác minh và đang hoạt động công khai.'
          : 'Profile appears claimed and active on Google Maps.',
  };

  const values = Object.values(checks);
  const autoTotal = values.length;
  const autoPassed = values.filter((v) => v.passed).length;
  const autoScore = autoTotal ? Math.round((autoPassed / autoTotal) * 100) : 0;

  return { checks, autoPassed, autoTotal, autoScore, postsCount, verifiedStatus };
}

async function handleGbpAudit(request: Request, env: Env, ctx: WorkerExecutionContext): Promise<Response> {
  if (request.method !== 'POST') {
    return jsonResponse({ ok: false, error: 'Method not allowed' }, 405);
  }

  let body: { code?: string; lang?: string };
  try {
    body = (await request.json()) as { code?: string; lang?: string };
  } catch {
    return jsonResponse({ ok: false, error: 'Invalid request body' }, 400);
  }

  const lang: 'vi' | 'en' = body.lang === 'en' ? 'en' : 'vi';
  const isVi = lang === 'vi';
  const code = (body.code || '').trim().toUpperCase();

  if (!/^[A-Z0-9_-]{3,32}$/.test(code)) {
    return jsonResponse(
      {
        ok: false,
        code: 'INVALID_FORMAT',
        error: isVi
          ? 'Định dạng mã code chưa đúng (ví dụ: EASY-8K2P).'
          : 'Invalid access code format (example: EASY-8K2P).',
      },
      400
    );
  }

  if (!env.SHEET_WEBHOOK_URL || !env.SHEET_WEBHOOK_SECRET || !env.SERPAPI_API_KEY) {
    return jsonResponse(
      {
        ok: false,
        code: 'NOT_CONFIGURED',
        error: isVi
          ? 'Hệ thống Auto Check đang chờ hoàn tất kết nối Google Sheet & Google Maps API.'
          : 'Auto-Check is finishing Google Sheet and Google Maps API configuration.',
      },
      503
    );
  }

  // 1. Lookup code in Google Sheet
  let sheetData: SheetLookupResponse;
  try {
    const sheetRes = await fetch(env.SHEET_WEBHOOK_URL, {
      method: 'POST',
      redirect: 'follow',
      signal: AbortSignal.timeout(10000),
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'lookup',
        secret: env.SHEET_WEBHOOK_SECRET,
        code,
      }),
    });

    if (!sheetRes.ok) {
      throw new Error(`Sheet HTTP ${sheetRes.status}`);
    }
    sheetData = (await sheetRes.json()) as SheetLookupResponse;
  } catch (err) {
    console.error(JSON.stringify({ event: 'sheet_lookup_error', message: String(err) }));
    return jsonResponse(
      {
        ok: false,
        code: 'SHEET_ERROR',
        error: isVi
          ? 'Không thể kết nối danh sách mã khách hàng lúc này. Vui lòng thử lại sau ít phút.'
          : 'Unable to verify your access code right now. Please try again shortly.',
      },
      502
    );
  }

  if (!sheetData.ok || !sheetData.found) {
    return jsonResponse(
      {
        ok: false,
        code: 'CODE_NOT_FOUND',
        error: isVi
          ? 'Mã code không tồn tại. Vui lòng kiểm tra lại hoặc nhắn Easy Marketing trên Messenger.'
          : 'Access code not found. Please double-check your code or message Easy Marketing.',
      },
      404
    );
  }

  if (sheetData.active === false) {
    return jsonResponse(
      {
        ok: false,
        code: 'CODE_INACTIVE',
        error: isVi
          ? 'Mã code này đang tạm khóa. Vui lòng liên hệ Easy Marketing để kích hoạt lại.'
          : 'This access code is currently paused. Please contact Easy Marketing for assistance.',
      },
      403
    );
  }

  const mapsUrl = (sheetData.mapsUrl || '').trim();
  const shopName = (sheetData.shopName || '').trim();

  // 2. Fetch fresh live Google Maps listing via SerpApi (no_cache=true)
  const { place, resolvedMapsUrl, merchantDescription } = await fetchPlaceViaSerpApi(
    {
      placeId: sheetData.placeId,
      mapsUrl,
      shopName,
    },
    env.SERPAPI_API_KEY
  );

  if (!place) {
    return jsonResponse(
      {
        ok: false,
        code: 'PLACE_NOT_FOUND',
        error: isVi
          ? 'Không tìm thấy hồ sơ Google Maps gắn với mã code này. Vui lòng báo Easy kiểm tra lại link Maps.'
          : 'Could not locate the Google Maps profile linked to this code. Please ask Easy to verify the link.',
      },
      404
    );
  }

  // 3. Evaluate live public criteria
  const evaluation = await evaluatePlace(place, lang, merchantDescription);
  const directMapsLink =
    resolvedMapsUrl ||
    (place.place_id
      ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place.title || shopName)}&query_place_id=${encodeURIComponent(place.place_id)}`
      : '');

  const savedCheckedIds = Array.isArray(sheetData.savedCheckedIds) ? sheetData.savedCheckedIds : [];

  // 4. Write live scan log back to Google Sheet in the background
  const logPayload = {
    action: 'log',
    secret: env.SHEET_WEBHOOK_SECRET,
    code,
    placeId: place.place_id || sheetData.placeId || '',
    resolvedName: place.title || shopName,
    rating: typeof place.rating === 'number' ? place.rating : '',
    reviewCount: typeof place.reviews === 'number' ? place.reviews : 0,
    postsCount: evaluation.postsCount,
    autoPassed: evaluation.autoPassed,
    autoTotal: evaluation.autoTotal,
    autoScore: evaluation.autoScore,
  };

  ctx.waitUntil(
    fetch(env.SHEET_WEBHOOK_URL, {
      method: 'POST',
      redirect: 'follow',
      signal: AbortSignal.timeout(8000),
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(logPayload),
    })
      .then((r) => r.body?.cancel())
      .catch((err) => {
        console.error(JSON.stringify({ event: 'sheet_log_error', message: String(err) }));
      })
  );

  return jsonResponse({
    ok: true,
    code,
    shopName: shopName || place.title || '',
    customerType: sheetData.customerType || '',
    mapsUrl: directMapsLink,
    customNote: sheetData.customNote || '',
    savedCheckedIds,
    place: {
      id: place.place_id || '',
      name: place.title || shopName,
      address: place.address || '',
      rating: typeof place.rating === 'number' ? place.rating : null,
      reviewCount: typeof place.reviews === 'number' ? place.reviews : 0,
      postsCount: evaluation.postsCount,
      verified: evaluation.verifiedStatus,
      googleMapsUri: directMapsLink,
    },
    checks: evaluation.checks,
    summary: {
      autoPassed: evaluation.autoPassed,
      autoTotal: evaluation.autoTotal,
      autoScore: evaluation.autoScore,
    },
    statusMessage: isVi
      ? `Đã quét dữ liệu mới nhất cho "${place.title || shopName}" — Đạt ${evaluation.autoPassed}/${evaluation.autoTotal} tiêu chí công khai.`
      : `Fresh scan complete for "${place.title || shopName}" — Passed ${evaluation.autoPassed}/${evaluation.autoTotal} public checks.`,
  });
}

async function handleSaveProgress(request: Request, env: Env): Promise<Response> {
  if (request.method !== 'POST') {
    return jsonResponse({ ok: false, error: 'Method not allowed' }, 405);
  }

  let body: {
    code?: string;
    checkedIds?: unknown;
    totalScore?: number;
    completedCount?: number;
    totalCount?: number;
    lang?: string;
  };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return jsonResponse({ ok: false, error: 'Invalid request body' }, 400);
  }

  const lang: 'vi' | 'en' = body.lang === 'en' ? 'en' : 'vi';
  const isVi = lang === 'vi';
  const code = (body.code || '').trim().toUpperCase();

  if (!/^[A-Z0-9_-]{3,32}$/.test(code)) {
    return jsonResponse({ ok: false, error: 'Invalid code' }, 400);
  }

  if (!env.SHEET_WEBHOOK_URL || !env.SHEET_WEBHOOK_SECRET) {
    return jsonResponse({ ok: false, error: 'Not configured' }, 503);
  }

  const rawIds = Array.isArray(body.checkedIds) ? body.checkedIds : [];
  const cleanIds = Array.from(
    new Set(
      rawIds
        .map((id) => String(id || '').trim())
        .filter((id) => /^[a-z0-9-]{2,40}$/.test(id))
    )
  ).slice(0, 60);

  const totalScore = Math.max(0, Math.min(100, Math.round(Number(body.totalScore || 0))));
  const completedCount = Math.max(0, Math.min(60, Math.round(Number(body.completedCount || cleanIds.length))));
  const totalCount = Math.max(1, Math.min(60, Math.round(Number(body.totalCount || 40))));

  try {
    const res = await fetch(env.SHEET_WEBHOOK_URL, {
      method: 'POST',
      redirect: 'follow',
      signal: AbortSignal.timeout(10000),
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'save_progress',
        secret: env.SHEET_WEBHOOK_SECRET,
        code,
        checkedIds: cleanIds,
        totalScore,
        completedCount,
        totalCount,
      }),
    });

    if (!res.ok) {
      throw new Error(`Sheet HTTP ${res.status}`);
    }
    const result = (await res.json()) as { ok?: boolean; error?: string };
    if (!result.ok) {
      return jsonResponse(
        {
          ok: false,
          error: isVi
            ? 'Không lưu được tiến độ vào Google Sheet. Hãy đảm bảo đã cập nhật bản Apps Script mới nhất.'
            : 'Unable to save progress to Google Sheet.',
        },
        400
      );
    }

    return jsonResponse({
      ok: true,
      savedCount: cleanIds.length,
      totalScore,
      message: isVi
        ? `Đã lưu tiến độ (${totalScore}/100 · ${completedCount}/${totalCount} mục) cho mã ${code}.`
        : `Progress saved (${totalScore}/100 · ${completedCount}/${totalCount} checks) for ${code}.`,
    });
  } catch (err) {
    console.error(JSON.stringify({ event: 'sheet_save_progress_error', message: String(err) }));
    return jsonResponse(
      {
        ok: false,
        error: isVi
          ? 'Lỗi kết nối khi lưu tiến độ. Vui lòng thử bấm Lưu lại.'
          : 'Connection error while saving progress. Please try again.',
      },
      502
    );
  }
}

export default {
  async fetch(request: Request, env: Env, ctx: WorkerExecutionContext): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === '/api/gbp-audit') {
      return handleGbpAudit(request, env, ctx);
    }
    if (url.pathname === '/api/gbp-audit/save') {
      return handleSaveProgress(request, env);
    }
    return env.ASSETS.fetch(request);
  },
};
