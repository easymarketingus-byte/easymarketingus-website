interface AssetsBinding {
  fetch(request: Request): Promise<Response>;
}

interface WorkerExecutionContext {
  waitUntil(promise: Promise<unknown>): void;
}

export interface Env {
  ASSETS: AssetsBinding;
  GOOGLE_PLACES_API_KEY?: string;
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

interface PlaceReview {
  publishTime?: string;
  rating?: number;
}

interface PlaceData {
  id?: string;
  displayName?: { text?: string };
  formattedAddress?: string;
  nationalPhoneNumber?: string;
  internationalPhoneNumber?: string;
  websiteUri?: string;
  regularOpeningHours?: { weekdayDescriptions?: string[] };
  currentOpeningHours?: { weekdayDescriptions?: string[] };
  primaryType?: string;
  primaryTypeDisplayName?: { text?: string };
  types?: string[];
  rating?: number;
  userRatingCount?: number;
  photos?: Array<{ name?: string }>;
  reviews?: PlaceReview[];
  editorialSummary?: { text?: string };
  businessStatus?: string;
  parkingOptions?: Record<string, boolean>;
  paymentOptions?: Record<string, boolean>;
  accessibilityOptions?: Record<string, boolean>;
  dineIn?: boolean;
  takeout?: boolean;
  delivery?: boolean;
  reservable?: boolean;
  googleMapsUri?: string;
}

interface CheckEvaluation {
  passed: boolean;
  detail: string;
}

const PLACE_FIELD_MASK = [
  'id',
  'displayName',
  'formattedAddress',
  'nationalPhoneNumber',
  'internationalPhoneNumber',
  'websiteUri',
  'regularOpeningHours',
  'currentOpeningHours',
  'primaryType',
  'primaryTypeDisplayName',
  'types',
  'rating',
  'userRatingCount',
  'photos',
  'reviews',
  'editorialSummary',
  'businessStatus',
  'parkingOptions',
  'paymentOptions',
  'accessibilityOptions',
  'dineIn',
  'takeout',
  'delivery',
  'reservable',
  'googleMapsUri',
].join(',');

const SEARCH_FIELD_MASK = PLACE_FIELD_MASK.split(',')
  .map((field) => `places.${field}`)
  .join(',');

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
      signal: AbortSignal.timeout(5000),
      headers: {
        'User-Agent': 'EasyMarketing-GBP-Audit/1.0',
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
    const coordMatch = urlStr.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/);
    if (coordMatch) {
      lat = Number(coordMatch[1]);
      lng = Number(coordMatch[2]);
    } else {
      const bangMatch = urlStr.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/);
      if (bangMatch) {
        lat = Number(bangMatch[1]);
        lng = Number(bangMatch[2]);
      }
    }

    return {
      queryFromUrl: queryFromUrl?.trim() || undefined,
      lat: Number.isFinite(lat) ? lat : undefined,
      lng: Number.isFinite(lng) ? lng : undefined,
      placeIdFromUrl: placeIdParam?.trim() || undefined,
    };
  } catch {
    return {};
  }
}

async function fetchPlaceById(placeId: string, apiKey: string, lang: 'vi' | 'en'): Promise<PlaceData | null> {
  const cleanId = placeId.replace(/^places\//, '').trim();
  if (!cleanId) return null;

  const url = `https://places.googleapis.com/v1/places/${encodeURIComponent(cleanId)}?languageCode=${lang === 'vi' ? 'vi' : 'en'}`;
  const res = await fetch(url, {
    method: 'GET',
    signal: AbortSignal.timeout(8000),
    headers: {
      'X-Goog-Api-Key': apiKey,
      'X-Goog-FieldMask': PLACE_FIELD_MASK,
    },
  });

  if (!res.ok) return null;
  return (await res.json()) as PlaceData;
}

async function searchPlace(
  textQuery: string,
  apiKey: string,
  lang: 'vi' | 'en',
  lat?: number,
  lng?: number
): Promise<PlaceData | null> {
  const body: Record<string, unknown> = {
    textQuery,
    maxResultCount: 1,
    languageCode: lang === 'vi' ? 'vi' : 'en',
  };

  if (typeof lat === 'number' && typeof lng === 'number') {
    body.locationBias = {
      circle: {
        center: { latitude: lat, longitude: lng },
        radius: 1500.0,
      },
    };
  }

  const res = await fetch('https://places.googleapis.com/v1/places:searchText', {
    method: 'POST',
    signal: AbortSignal.timeout(8000),
    headers: {
      'Content-Type': 'application/json',
      'X-Goog-Api-Key': apiKey,
      'X-Goog-FieldMask': SEARCH_FIELD_MASK,
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) return null;
  const data = (await res.json()) as { places?: PlaceData[] };
  return data.places?.[0] ?? null;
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

function hasAnyTrue(obj?: Record<string, boolean>): boolean {
  if (!obj) return false;
  return Object.values(obj).some((v) => v === true);
}

async function evaluatePlace(place: PlaceData, lang: 'vi' | 'en'): Promise<{
  checks: Record<string, CheckEvaluation>;
  autoPassed: number;
  autoTotal: number;
  autoScore: number;
}> {
  const isVi = lang === 'vi';
  const checks: Record<string, CheckEvaluation> = {};

  const name = place.displayName?.text?.trim() || '';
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

  const primaryCat = place.primaryTypeDisplayName?.text || place.primaryType || '';
  checks['primary-category'] = {
    passed: Boolean(primaryCat),
    detail: primaryCat
      ? isVi
        ? `Danh mục chính: ${primaryCat}.`
        : `Primary category: ${primaryCat}.`
      : isVi
        ? 'Chưa xác định được danh mục chính.'
        : 'Primary category not detected.',
  };

  const ignoredGenericTypes = new Set(['point_of_interest', 'establishment']);
  const meaningfulTypes = (place.types || []).filter((t) => !ignoredGenericTypes.has(t));
  checks['secondary-categories'] = {
    passed: meaningfulTypes.length >= 2,
    detail:
      meaningfulTypes.length >= 2
        ? isVi
          ? `Đã có ${meaningfulTypes.length} nhóm danh mục liên quan.`
          : `${meaningfulTypes.length} relevant categories detected.`
        : isVi
          ? 'Chỉ thấy 1 danh mục — nên bổ sung thêm danh mục phụ liên quan.'
          : 'Only 1 category detected — consider adding relevant secondary categories.',
  };

  checks['address'] = {
    passed: Boolean(place.formattedAddress),
    detail: place.formattedAddress
      ? isVi
        ? `Địa chỉ: ${place.formattedAddress}.`
        : `Address: ${place.formattedAddress}.`
      : isVi
        ? 'Chưa thấy địa chỉ công khai trên hồ sơ.'
        : 'Public address is missing on the profile.',
  };

  const phone = place.nationalPhoneNumber || place.internationalPhoneNumber || '';
  checks['phone'] = {
    passed: Boolean(phone),
    detail: phone
      ? isVi
        ? `Số điện thoại đang hiển thị: ${phone}.`
        : `Phone number listed: ${phone}.`
      : isVi
        ? 'Thiếu số điện thoại trên Google Maps.'
        : 'No phone number listed on Google Maps.',
  };

  if (place.websiteUri) {
    const webStatus = await checkWebsiteReachable(place.websiteUri);
    checks['website'] = {
      passed: webStatus.https && webStatus.ok,
      detail:
        webStatus.https && webStatus.ok
          ? isVi
            ? `Website hoạt động tốt (HTTPS): ${place.websiteUri}.`
            : `Website is live over HTTPS: ${place.websiteUri}.`
          : !webStatus.https
            ? isVi
              ? `Website chưa dùng HTTPS: ${place.websiteUri}.`
              : `Website is not using HTTPS: ${place.websiteUri}.`
            : isVi
              ? `Website có gắn link nhưng khó truy cập (${place.websiteUri}) — nên kiểm tra lại.`
              : `Website URL had a reachability issue (${place.websiteUri}) — please verify.`,
    };
  } else {
    checks['website'] = {
      passed: false,
      detail: isVi
        ? 'Hồ sơ Google Maps chưa gắn link website.'
        : 'No website link attached to your Google Business Profile.',
    };
  }

  const weekdayCount =
    place.regularOpeningHours?.weekdayDescriptions?.length ||
    place.currentOpeningHours?.weekdayDescriptions?.length ||
    0;
  checks['hours'] = {
    passed: weekdayCount >= 7,
    detail:
      weekdayCount >= 7
        ? isVi
          ? 'Đã khai báo đủ lịch mở cửa cả 7 ngày trong tuần.'
          : 'Full 7-day business hours are published.'
        : isVi
          ? 'Chưa thấy lịch mở cửa đầy đủ 7 ngày trên hồ sơ.'
          : 'Complete 7-day opening hours were not found.',
  };

  const summaryText = place.editorialSummary?.text?.trim() || '';
  checks['description'] = {
    passed: summaryText.length >= 20,
    detail:
      summaryText.length >= 20
        ? isVi
          ? 'Hồ sơ đã có phần mô tả rõ ràng.'
          : 'Business summary is present on the listing.'
        : isVi
          ? 'Chưa thấy phần mô tả doanh nghiệp — nên bổ sung giới thiệu dịch vụ & khu vực.'
          : 'Business description not detected — add a clear overview of services and location.',
  };

  const photoCount = place.photos?.length || 0;
  checks['service-photos'] = {
    passed: photoCount >= 5,
    detail:
      photoCount >= 10
        ? isVi
          ? 'Có từ 10+ hình ảnh công khai trên Google Maps.'
          : '10+ public photos found on Google Maps.'
        : photoCount >= 5
          ? isVi
            ? `Có ${photoCount} hình ảnh công khai (nên cập nhật thêm ảnh mới đều đặn).`
            : `${photoCount} public photos found (keep adding fresh real photos).`
          : isVi
            ? `Mới thấy ${photoCount} ảnh — cần bổ sung ít nhất 5–10 ảnh dịch vụ thật.`
            : `Only ${photoCount} photos found — upload at least 5–10 authentic service photos.`,
  };

  const rating = typeof place.rating === 'number' ? place.rating : 0;
  const reviewCount = typeof place.userRatingCount === 'number' ? place.userRatingCount : 0;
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

  const sixtyDaysAgo = Date.now() - 60 * 24 * 60 * 60 * 1000;
  const recentReviewCount = (place.reviews || []).filter((r) => {
    if (!r.publishTime) return false;
    const t = Date.parse(r.publishTime);
    return Number.isFinite(t) && t >= sixtyDaysAgo;
  }).length;
  checks['recent-reviews'] = {
    passed: recentReviewCount > 0,
    detail:
      recentReviewCount > 0
        ? isVi
          ? `Có ${recentReviewCount} đánh giá mới trong 60 ngày gần đây.`
          : `${recentReviewCount} recent review(s) posted in the last 60 days.`
        : isVi
          ? 'Chưa thấy đánh giá mới trong 60 ngày qua — nên kích hoạt xin review đều đặn.'
          : 'No recent reviews detected in the last 60 days — invite fresh honest feedback.',
  };

  const hasAttributes =
    hasAnyTrue(place.parkingOptions) ||
    hasAnyTrue(place.paymentOptions) ||
    hasAnyTrue(place.accessibilityOptions);
  checks['attributes-complete'] = {
    passed: hasAttributes,
    detail: hasAttributes
      ? isVi
        ? 'Đã khai báo các thuộc tính tiện ích (thanh toán, bãi đỗ xe hoặc tiếp cận).'
        : 'Profile attributes (payment, parking or accessibility) are configured.'
      : isVi
        ? 'Chưa thấy khai báo thuộc tính tiện ích (bãi đỗ xe, thẻ thanh toán, xe lăn...).'
        : 'Key profile attributes (parking, payment methods, accessibility) appear incomplete.',
  };

  const hasServiceOptions =
    typeof place.dineIn === 'boolean' ||
    typeof place.takeout === 'boolean' ||
    typeof place.delivery === 'boolean' ||
    typeof place.reservable === 'boolean' ||
    meaningfulTypes.length >= 2;
  checks['service-options'] = {
    passed: hasServiceOptions,
    detail: hasServiceOptions
      ? isVi
        ? 'Đã khai báo hình thức phục vụ / đặt hẹn trên hồ sơ.'
        : 'Service or booking options are present on the profile.'
      : isVi
        ? 'Nên kiểm tra lại mục phương thức phục vụ / đặt lịch trong hồ sơ.'
        : 'Verify service options and appointment settings inside your profile.',
  };

  const isOperational = place.businessStatus === 'OPERATIONAL';
  checks['verified'] = {
    passed: isOperational,
    detail: isOperational
      ? isVi
        ? 'Trạng thái hồ sơ đang hoạt động công khai (OPERATIONAL).'
        : 'Listing is live and marked OPERATIONAL on Google Maps.'
      : isVi
        ? `Trạng thái hồ sơ hiện tại: ${place.businessStatus || 'Chưa rõ'} — cần kiểm tra ngay.`
        : `Listing status is ${place.businessStatus || 'Unknown'} — please check immediately.`,
  };

  const values = Object.values(checks);
  const autoTotal = values.length;
  const autoPassed = values.filter((v) => v.passed).length;
  const autoScore = autoTotal ? Math.round((autoPassed / autoTotal) * 100) : 0;

  return { checks, autoPassed, autoTotal, autoScore };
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

  if (!env.SHEET_WEBHOOK_URL || !env.SHEET_WEBHOOK_SECRET || !env.GOOGLE_PLACES_API_KEY) {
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

  // 2. Resolve live Google Business Profile via Google Places API (New)
  let place: PlaceData | null = null;
  let resolvedMapsUrl = mapsUrl;

  if (sheetData.placeId) {
    place = await fetchPlaceById(sheetData.placeId, env.GOOGLE_PLACES_API_KEY, lang);
  }

  if (!place && mapsUrl) {
    resolvedMapsUrl = await resolveFinalMapsUrl(mapsUrl);
    const hints = parseMapsUrlHints(resolvedMapsUrl);

    if (hints.placeIdFromUrl) {
      place = await fetchPlaceById(hints.placeIdFromUrl, env.GOOGLE_PLACES_API_KEY, lang);
    }
    if (!place) {
      const textQuery = hints.queryFromUrl || shopName;
      if (textQuery) {
        place = await searchPlace(textQuery, env.GOOGLE_PLACES_API_KEY, lang, hints.lat, hints.lng);
      }
    }
  } else if (!place && shopName) {
    place = await searchPlace(shopName, env.GOOGLE_PLACES_API_KEY, lang);
  }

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

  // 3. Evaluate public criteria
  const evaluation = await evaluatePlace(place, lang);

  // 4. Write audit log back to Google Sheet in the background
  const logPayload = {
    action: 'log',
    secret: env.SHEET_WEBHOOK_SECRET,
    code,
    placeId: place.id || sheetData.placeId || '',
    resolvedName: place.displayName?.text || shopName,
    rating: typeof place.rating === 'number' ? place.rating : '',
    reviewCount: typeof place.userRatingCount === 'number' ? place.userRatingCount : 0,
    photoCount: place.photos?.length || 0,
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
    shopName: shopName || place.displayName?.text || '',
    customerType: sheetData.customerType || '',
    mapsUrl: place.googleMapsUri || resolvedMapsUrl,
    customNote: sheetData.customNote || '',
    place: {
      id: place.id || '',
      name: place.displayName?.text || shopName,
      address: place.formattedAddress || '',
      rating: typeof place.rating === 'number' ? place.rating : null,
      reviewCount: typeof place.userRatingCount === 'number' ? place.userRatingCount : 0,
      photoCount: place.photos?.length || 0,
      googleMapsUri: place.googleMapsUri || resolvedMapsUrl,
    },
    checks: evaluation.checks,
    summary: {
      autoPassed: evaluation.autoPassed,
      autoTotal: evaluation.autoTotal,
      autoScore: evaluation.autoScore,
    },
    statusMessage: isVi
      ? `Đã quét xong hồ sơ "${place.displayName?.text || shopName}" — Đạt ${evaluation.autoPassed}/${evaluation.autoTotal} tiêu chí công khai.`
      : `Live scan complete for "${place.displayName?.text || shopName}" — Passed ${evaluation.autoPassed}/${evaluation.autoTotal} public checks.`,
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
