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
  error?: string;
}

interface SerpUserReview {
  date?: string;
  date_iso8601?: string;
  rating?: number;
  response?: { text?: string };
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
  posts?: Array<Record<string, unknown>>;
  user_reviews?: {
    most_relevant?: SerpUserReview[];
  };
}

interface SerpMapsResponse {
  error?: string;
  place_results?: SerpPlace;
  local_results?: SerpPlace[];
}

interface CheckEvaluation {
  passed: boolean;
  detail: string;
}

const ALLOWED_MAPS_HOSTS = new Set([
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
  if (host !== 'maps.app.goo.gl' && host !== 'goo.gl' && host !== 'g.page') {
    return rawUrl;
  }

  try {
    const res = await fetch(rawUrl, {
      method: 'GET',
      redirect: 'follow',
      signal: AbortSignal.timeout(6000),
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; EasyMarketingAudit/1.0)',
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
} {
  try {
    const u = new URL(urlStr);
    const placeIdParam = u.searchParams.get('query_place_id') || u.searchParams.get('place_id') || undefined;
    const qParam = u.searchParams.get('q') || u.searchParams.get('query') || undefined;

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
    };
  } catch {
    return {};
  }
}

async function querySerpApi(params: Record<string, string>, apiKey: string): Promise<SerpMapsResponse | null> {
  const url = new URL('https://serpapi.com/search.json');
  url.searchParams.set('engine', 'google_maps');
  url.searchParams.set('hl', 'en');
  url.searchParams.set('api_key', apiKey);

  for (const [k, v] of Object.entries(params)) {
    if (v) url.searchParams.set(k, v);
  }

  const res = await fetch(url.toString(), {
    method: 'GET',
    signal: AbortSignal.timeout(12000),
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
): Promise<{ place: SerpPlace | null; resolvedMapsUrl: string }> {
  let resolvedMapsUrl = opts.mapsUrl || '';

  // 1. Fastest & exact (1 credit): direct place_id saved in Sheet
  if (opts.placeId) {
    const byId = await querySerpApi({ place_id: opts.placeId }, apiKey);
    if (byId?.place_results) {
      return { place: byId.place_results, resolvedMapsUrl };
    }
  }

  let hints: ReturnType<typeof parseMapsUrlHints> = {};
  if (opts.mapsUrl) {
    resolvedMapsUrl = await resolveFinalMapsUrl(opts.mapsUrl);
    hints = parseMapsUrlHints(resolvedMapsUrl);

    if (hints.placeIdFromUrl) {
      const byUrlId = await querySerpApi({ place_id: hints.placeIdFromUrl }, apiKey);
      if (byUrlId?.place_results) {
        return { place: byUrlId.place_results, resolvedMapsUrl };
      }
    }

    // 2. Direct exact place fetch using Google Maps data_id + coordinates (1 credit)
    if (hints.dataIdFromUrl && typeof hints.lat === 'number' && typeof hints.lng === 'number') {
      const dataParam = `!4m5!3m4!1s${hints.dataIdFromUrl}!8m2!3d${hints.lat}!4d${hints.lng}`;
      const byData = await querySerpApi({ type: 'place', data: dataParam }, apiKey);
      if (byData?.place_results) {
        return { place: byData.place_results, resolvedMapsUrl };
      }
    }
  }

  // 3. Fallback search by place name + coordinates
  const textQuery = hints.queryFromUrl || opts.shopName || '';
  if (!textQuery) {
    return { place: null, resolvedMapsUrl };
  }

  const searchParams: Record<string, string> = { q: textQuery };
  if (typeof hints.lat === 'number' && typeof hints.lng === 'number') {
    searchParams.ll = `@${hints.lat},${hints.lng},15z`;
  }

  const searchRes = await querySerpApi(searchParams, apiKey);
  if (searchRes?.place_results) {
    return { place: searchRes.place_results, resolvedMapsUrl };
  }

  const firstLocal = searchRes?.local_results?.[0];
  if (firstLocal?.place_id) {
    const detailed = await querySerpApi({ place_id: firstLocal.place_id }, apiKey);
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
      signal: AbortSignal.timeout(3000),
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

function isRecentReviewDate(review: SerpUserReview): boolean {
  if (review.date_iso8601) {
    const ts = Date.parse(review.date_iso8601);
    if (Number.isFinite(ts)) {
      return ts >= Date.now() - 60 * 24 * 60 * 60 * 1000;
    }
  }
  const rel = (review.date || '').toLowerCase();
  return /\b(day|days|week|weeks|hour|hours|minute|minutes|a month ago|1 month ago|2 months ago)\b/.test(rel);
}

async function evaluatePlace(place: SerpPlace, lang: 'vi' | 'en'): Promise<{
  checks: Record<string, CheckEvaluation>;
  autoPassed: number;
  autoTotal: number;
  autoScore: number;
  photoCount: number;
}> {
  const isVi = lang === 'vi';
  const checks: Record<string, CheckEvaluation> = {};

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

  const desc = (place.description || '').trim();
  checks['description'] = {
    passed: desc.length >= 20,
    detail:
      desc.length >= 20
        ? isVi
          ? 'Hồ sơ đã có phần mô tả doanh nghiệp.'
          : 'Business description is present on the profile.'
        : isVi
          ? 'Chưa thấy phần mô tả doanh nghiệp — nên bổ sung giới thiệu dịch vụ & khu vực.'
          : 'Business description not detected — add a clear overview of services and area.',
  };

  const imageGroups = Array.isArray(place.images) ? place.images.length : 0;
  const hasPhotoGallery = imageGroups >= 3 || Boolean(place.photos_link && imageGroups >= 2);
  const photoCount = imageGroups > 0 ? imageGroups : place.thumbnail ? 1 : 0;
  checks['service-photos'] = {
    passed: hasPhotoGallery,
    detail: hasPhotoGallery
      ? isVi
        ? `Thư viện ảnh có ${imageGroups} nhóm hình ảnh công khai trên Google Maps.`
        : `Photo gallery displays ${imageGroups} public photo categories on Google Maps.`
      : isVi
        ? 'Thư viện hình ảnh còn mỏng — nên bổ sung ít nhất 5–10 ảnh dịch vụ thật.'
        : 'Photo gallery looks thin — upload at least 5–10 authentic service photos.',
  };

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

  const reviewsList = place.user_reviews?.most_relevant || [];
  const recentCount = reviewsList.filter(isRecentReviewDate).length;
  checks['recent-reviews'] = {
    passed: recentCount > 0,
    detail:
      recentCount > 0
        ? isVi
          ? `Có ${recentCount} đánh giá nổi bật mới trong khoảng 60 ngày gần đây.`
          : `${recentCount} recent review(s) detected in the last ~60 days.`
        : isVi
          ? 'Chưa thấy đánh giá mới gần đây — nên kích hoạt xin review thật đều đặn.'
          : 'No recent reviews detected — invite fresh honest feedback consistently.',
  };

  const repliedCount = reviewsList.filter((r) => Boolean(r.response?.text)).length;
  if (reviewsList.length > 0) {
    checks['review-response'] = {
      passed: repliedCount > 0,
      detail:
        repliedCount > 0
          ? isVi
            ? `Chủ tiệm đã phản hồi ${repliedCount}/${reviewsList.length} review nổi bật gần đây.`
            : `Owner replied to ${repliedCount}/${reviewsList.length} recent top reviews.`
          : isVi
            ? 'Chưa thấy chủ tiệm phản hồi các review gần đây.'
            : 'No owner replies detected on recent top reviews.',
    };
  }

  const hasBookingLink = Boolean(place.booking_link || place.reserve_a_table || place.order_online);
  checks['booking-link'] = {
    passed: hasBookingLink,
    detail: hasBookingLink
      ? isVi
        ? 'Đã gắn link đặt lịch / đặt món trực tiếp trên Google Maps.'
        : 'Booking or ordering link is configured on Google Maps.'
      : isVi
        ? 'Chưa thấy nút đặt lịch / đặt hẹn trực tiếp trên hồ sơ.'
        : 'No direct booking or ordering link found on the listing.',
  };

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

  const hasServiceOptions =
    Boolean(place.service_options && Object.keys(place.service_options).length > 0) ||
    categories.length >= 2;
  checks['service-options'] = {
    passed: hasServiceOptions,
    detail: hasServiceOptions
      ? isVi
        ? 'Đã có thông tin phương thức phục vụ / dịch vụ trên hồ sơ.'
        : 'Service options are present on the profile.'
      : isVi
        ? 'Nên bổ sung rõ phương thức phục vụ (đặt hẹn, walk-in, mang đi...) trong hồ sơ.'
        : 'Add clear service options (appointments, walk-ins, takeout) to your profile.',
  };

  const isClaimed = place.unclaimed_listing !== true;
  const isClosed = /permanently closed/i.test(place.open_state || '');
  checks['verified'] = {
    passed: isClaimed && !isClosed,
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

  return { checks, autoPassed, autoTotal, autoScore, photoCount };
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

  // 2. Fetch live Google Maps listing via SerpApi
  const { place, resolvedMapsUrl } = await fetchPlaceViaSerpApi(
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
  const evaluation = await evaluatePlace(place, lang);
  const directMapsLink =
    resolvedMapsUrl ||
    (place.place_id
      ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place.title || shopName)}&query_place_id=${encodeURIComponent(place.place_id)}`
      : '');

  // 4. Write audit log back to Google Sheet in the background
  const logPayload = {
    action: 'log',
    secret: env.SHEET_WEBHOOK_SECRET,
    code,
    placeId: place.place_id || sheetData.placeId || '',
    resolvedName: place.title || shopName,
    rating: typeof place.rating === 'number' ? place.rating : '',
    reviewCount: typeof place.reviews === 'number' ? place.reviews : 0,
    photoCount: evaluation.photoCount,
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
    place: {
      id: place.place_id || '',
      name: place.title || shopName,
      address: place.address || '',
      rating: typeof place.rating === 'number' ? place.rating : null,
      reviewCount: typeof place.reviews === 'number' ? place.reviews : 0,
      photoCount: evaluation.photoCount,
      googleMapsUri: directMapsLink,
    },
    checks: evaluation.checks,
    summary: {
      autoPassed: evaluation.autoPassed,
      autoTotal: evaluation.autoTotal,
      autoScore: evaluation.autoScore,
    },
    statusMessage: isVi
      ? `Đã quét xong hồ sơ "${place.title || shopName}" — Đạt ${evaluation.autoPassed}/${evaluation.autoTotal} tiêu chí công khai.`
      : `Live scan complete for "${place.title || shopName}" — Passed ${evaluation.autoPassed}/${evaluation.autoTotal} public checks.`,
  });
}

export default {
  async fetch(request: Request, env: Env, ctx: WorkerExecutionContext): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === '/api/gbp-audit') {
      return handleGbpAudit(request, env, ctx);
    }
    return env.ASSETS.fetch(request);
  },
};
