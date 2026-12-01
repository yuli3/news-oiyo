// 2026-11-14 CHOSEUN: FinancialJuice·오선식 "실시간에 가까운" 경제 헤드라인 와이어.
// 원칙
// - 런타임 LLM 없음. 발행처 공개 RSS 의 제목·링크·시각만 모으고, 규칙으로 분류(주제·지역·영향도)한다.
// - 저작권: 본문·요약 재게시 없음. 제목 + 원문 링크 + 출처 이름만. 페이월·차단은 우회하지 않는다.
// - 이 파일은 순수 함수만 둔다(Pages Function·MCP·Node 테스트 공용). 네트워크는 호출자가 넘긴다.

export interface WireSource {
  id: string;
  name: string;
  url: string;
  /** 1차 출처(중앙은행·정부·감독기관). 금리·지표·환율 발표면 '주목'. */
  primary?: boolean;
  region: "KR" | "US" | "GLOBAL";
  maxAgeHours: number;
}

// 피드 목록. 앞의 9개는 docs/finance-desk.md 에서 Mac mini 로 검증된 금융 데스크 피드와 같다
// (2026-11-14 수집에서도 전부 항목이 들어왔다). 연합뉴스 경제·마켓은 와이어 전용 추가분이며
// 실패해도 다른 피드는 그대로 나간다(sources[].ok 로 보인다).
export const WIRE_SOURCES: readonly WireSource[] = [
  { id: "yna-economy", name: "연합뉴스 경제", url: "https://www.yna.co.kr/rss/economy.xml", region: "KR", maxAgeHours: 24 },
  { id: "yna-market", name: "연합뉴스 마켓+", url: "https://www.yna.co.kr/rss/market.xml", region: "KR", maxAgeHours: 24 },
  { id: "hankyung-finance", name: "한국경제 증권", url: "https://www.hankyung.com/feed/finance", region: "KR", maxAgeHours: 24 },
  { id: "hankyung-realestate", name: "한국경제 부동산", url: "https://www.hankyung.com/feed/realestate", region: "KR", maxAgeHours: 36 },
  { id: "mk-economy", name: "매일경제 경제", url: "https://www.mk.co.kr/rss/30100041/", region: "KR", maxAgeHours: 24 },
  { id: "bok", name: "한국은행", url: "https://www.bok.or.kr/portal/bbs/P0000559/news.rss?menuNo=200690", primary: true, region: "KR", maxAgeHours: 72 },
  { id: "moef", name: "재정경제부", url: "https://mofe.go.kr/com/detailRssTagService.do?bbsId=MOSFBBS_000000000028", primary: true, region: "KR", maxAgeHours: 48 },
  { id: "federal-reserve", name: "Federal Reserve", url: "https://www.federalreserve.gov/feeds/press_all.xml", primary: true, region: "US", maxAgeHours: 72 },
  { id: "sec", name: "U.S. SEC", url: "https://www.sec.gov/news/pressreleases.rss", primary: true, region: "US", maxAgeHours: 48 },
  { id: "cnbc-finance", name: "CNBC", url: "https://www.cnbc.com/id/10000664/device/rss/rss.html", region: "US", maxAgeHours: 24 },
  { id: "coindesk", name: "CoinDesk", url: "https://www.coindesk.com/arc/outboundfeeds/rss/", region: "GLOBAL", maxAgeHours: 24 },
  // 2026-12-01 CHOSEUN "financial juice 나 기타 소스로 실시간 뉴스". FinancialJuice 는 약관(tos.aspx)이 서버 수집·재표시를
  // 서면 허락 없이 금지해서 와이어에 넣지 않는다 — 공식 위젯만 /finance/live/ 에서 누를 때 띄운다.
  // 대신 발행처가 RSS 로 내놓는 실시간 경제 속보를 더한다(제목·링크만). 연합인포맥스는 국내 금융 전문 실시간 통신.
  { id: "einfomax", name: "연합인포맥스", url: "https://news.einfomax.co.kr/rss/allArticle.xml", region: "KR", maxAgeHours: 12 },
  { id: "hankyung-international", name: "한국경제 국제", url: "https://www.hankyung.com/feed/international", region: "GLOBAL", maxAgeHours: 24 },
  { id: "cnbc-top", name: "CNBC 주요 뉴스", url: "https://www.cnbc.com/id/100003114/device/rss/rss.html", region: "US", maxAgeHours: 24 },
  { id: "cnbc-economy", name: "CNBC 경제", url: "https://www.cnbc.com/id/20910258/device/rss/rss.html", region: "US", maxAgeHours: 36 },
  // 2026-11-21 FinancialJuice 근사: 1차 기관 발표를 직접 읽는다(1~2분 지연 = 엣지 캐시 60초 + 발행처 RSS 반영 시간).
  // 2026-11-21 Mac mini curl(OIYO UA)로 항목·최신 시각을 확인한 것만 넣었다. 제외: 금융위원회(RSS "서비스 점검 중"),
  // US Treasury(피드 주소 응답 없음, 구독은 이메일), IMF(뉴스 RSS 404, 이메일 구독만), EIA 주간 석유(RSS 가 2025-10 에서 멈춤).
  // BLS 는 지표별 피드라 시장을 움직이는 넷(CPI·고용·PPI·JOLTS)만 받는다. 월 1회라 평소엔 0건이 정상이다.
  { id: "bls-cpi", name: "BLS 소비자물가(CPI)", url: "https://www.bls.gov/feed/cpi.rss", primary: true, region: "US", maxAgeHours: 72 },
  { id: "bls-empsit", name: "BLS 고용보고서", url: "https://www.bls.gov/feed/empsit.rss", primary: true, region: "US", maxAgeHours: 72 },
  { id: "bls-ppi", name: "BLS 생산자물가(PPI)", url: "https://www.bls.gov/feed/ppi.rss", primary: true, region: "US", maxAgeHours: 72 },
  { id: "bls-jolts", name: "BLS 구인·이직(JOLTS)", url: "https://www.bls.gov/feed/jolts.rss", primary: true, region: "US", maxAgeHours: 72 },
  { id: "bea", name: "BEA 경제분석국", url: "https://apps.bea.gov/rss/rss.xml", primary: true, region: "US", maxAgeHours: 72 },
  { id: "fed-speeches", name: "Fed 연설", url: "https://www.federalreserve.gov/feeds/speeches.xml", primary: true, region: "US", maxAgeHours: 48 },
  { id: "eia", name: "EIA 에너지정보청", url: "https://www.eia.gov/about/new/WNtest3.php", primary: true, region: "US", maxAgeHours: 72 },
  { id: "ecb", name: "ECB 유럽중앙은행", url: "https://www.ecb.europa.eu/rss/press.html", primary: true, region: "GLOBAL", maxAgeHours: 72 },
  { id: "boj", name: "BOJ 일본은행", url: "https://www.boj.or.jp/en/rss/whatsnew.xml", primary: true, region: "GLOBAL", maxAgeHours: 48 },
  { id: "boe", name: "BoE 영란은행", url: "https://www.bankofengland.co.uk/rss/news", primary: true, region: "GLOBAL", maxAgeHours: 48 },
  // 통계청은 2025 국가데이터처(mods.go.kr)로 바뀌었다. kostat.go.kr 'RSS 안내' 페이지가 이 주소를 건다. pubDate 가 202611181350(KST) 꼴.
  { id: "mods", name: "국가데이터처(통계청) 보도", url: "https://mods.go.kr/board.es?mid=a10301010000&bid=a103010100&act=rss", primary: true, region: "KR", maxAgeHours: 72 },
];

export type WireTag = "rates" | "fx" | "stocks" | "crypto" | "realestate" | "commodities" | "macro" | "policy" | "earnings";

export const TAG_LABELS: Record<WireTag, string> = {
  rates: "금리·채권",
  fx: "환율",
  stocks: "증시",
  crypto: "크립토",
  realestate: "부동산",
  commodities: "원자재",
  macro: "지표",
  policy: "정책",
  earnings: "실적",
};

// 한국어는 단어 경계가 없으니 부분 문자열, 영어는 \b 경계로 잡는다.
const RULES: [WireTag, RegExp][] = [
  // 'rate' 단독은 금리로 보되 실업률·환율·참여율 같은 비율은 뺀다(BLS "unemployment rate" 가 금리로 잡히던 것, 2026-11-21).
  ["rates", /기준금리|금리|federal open market committee|국채|채권|국고채|회사채|monetary policy (?:statement|decisions?|summary|report)|\b(?:(?<!(?:unemployment|participation|exchange|vacancy|savings|growth|inflation|tax|mortgage|birth|employment|quits|hires|layoffs and discharges) )rates?|yields?|treasur(?:y|ies)|bonds?|fomc|rate (?:cut|hike)s?|policy rate|bank rate|interest rates?)\b/i],
  ["fx", /환율|원[·.\s-]?달러|달러[화값]|엔화|엔저|위안화|외환|\b(?:dollar|yen|euro|yuan|currenc(?:y|ies)|forex|fx)\b/i],
  ["stocks", /코스피|코스닥|증시|주가|상장|공모주|나스닥|다우|\b(?:s&p|nasdaq|dow|stocks?|shares|equit(?:y|ies)|ipo|etfs?)\b/i],
  ["crypto", /비트코인|이더리움|가상자산|암호화폐|코인|스테이블코인|\b(?:bitcoin|ether(?:eum)?|crypto\w*|stablecoins?|btc|eth|xrp|solana)\b/i],
  ["realestate", /부동산|주담대|주택담보|아파트|전세|월세|주택|분양|집값|재건축|재개발|청약|\b(?:housing|mortgages?|real estate|home sales)\b/i],
  ["commodities", /유가(?!증권)|원유|휘발유|경유|기름값|석유|금값|금 ?가격|구리|원자재|\b(?:oil|crude|brent|wti|gold|copper|opec)\b/i],
  // 영어는 1차 기관 발표 제목(BLS·BEA·EIA)을 그대로 잡는다. "Consumer Price Index", "Employment Situation", "GDP (Advance Estimate)" 등.
  ["macro", /가계부채|가계대출|물가|소비자물가|생산자물가|성장률|GDP|고용|실업률|수출|수입|무역수지|경상수지|경제동향|산업활동|가계동향|인구동향|\b(?:cpi|pce|ppi|gdp|jolts|inflation|payrolls?|jobs report|unemployment|retail sales|pmi|consumer price index|producer price index|employment situation|employment cost index|job openings|personal income|gross domestic product|international trade|trade (?:balance|deficit)|current account|industrial production|housing starts|durable goods|economic outlook|short-term energy outlook)\b/i],
  ["policy", /정부|재정경제부|기재부|금융위|금감원|한국은행|한은|세제|세법|규제|정책|법안|관세|추경|예산|\b(?:sec|fed|federal reserve|regulat\w*|tariffs?|sanctions?|policy|treasury secretary)\b/i],
  ["earnings", /실적|영업이익|순이익|매출|어닝|분기|배당|\b(?:earnings|revenue|profits?|quarterly results|dividends?)\b/i],
];

// 시장을 움직일 만한 신호. 너무 넓으면 전부 빨간색이 되므로 '사건'만 잡는다.
const HIGH_IMPACT =
  /속보|긴급|\[단독\]|기준금리|금리 ?(?:인하|인상|동결)|빅컷|FOMC|federal open market committee|금통위|서킷브레이커|사이드카|폭락|폭등|급락|급등|디폴트|파산|관세 ?(?:부과|인상)|비상|\b(?:breaking|rate decision|cuts? rates|raises? rates|holds? rates|fomc|cpi|payrolls|plunges?|soars?|crash\w*|halt(?:s|ed)?|default|bankrupt\w*|tariffs?)\b/i;

// 경제 피드에 섞여 오는 생활·인사·표·시각 목록 꼭지. 시장 신호가 아니라 와이어에서 뺀다.
export const NOISE = /^\s*\[(?:신상잇슈|금주핫템|이번주뭘살까|반려동물|게시판|인사|부고|동정|동포의 창|포토|표|해수분해|테크톡노트|연합뉴스 이 시각 헤드라인|알림|사진)\]/;

export interface WireItem {
  id: string;
  title: string;
  url: string;
  source: string;
  sourceName: string;
  publishedAt: string | null;
  region: WireSource["region"];
  tags: WireTag[];
  impact: "high" | "normal";
  /** 한국어 한 줄(영어 제목만). 런타임 LLM 이 아니라 Hermes 잡이 미리 KV "ko-lines" 에 넣은 것을 합친다. */
  titleKo?: string;
  /** 예정된 공식 발표를 발표 시각에 집중 확인해 잡은 항목('속보(공식)'). KV "flash" 에서 온다. */
  flash?: boolean;
}

export interface WireSourceStatus { id: string; name: string; ok: boolean; count: number }
export interface Wire { generatedAt: string; items: WireItem[]; sources: WireSourceStatus[] }

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", middot: "·", hellip: "…", lsquo: "‘", rsquo: "’", ldquo: "“", rdquo: "”" };

export function decodeEntities(s: string): string {
  return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e: string) => {
    if (e[0] === "#") {
      const code = e[1].toLowerCase() === "x" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
      return Number.isFinite(code) && code > 0 && code < 0x110000 ? String.fromCodePoint(code) : m;
    }
    return ENTITIES[e.toLowerCase()] ?? m;
  });
}

function unwrap(s: string): string {
  return s.replace(/^\s*<!\[CDATA\[([\s\S]*?)\]\]>\s*$/, "$1");
}

function tagText(block: string, tag: string): string {
  const m = block.match(new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)</${tag}>`, "i"));
  return m ? unwrap(m[1]).trim() : "";
}

function cleanTitle(s: string): string {
  // 연합인포맥스처럼 엔티티를 두 번 감싸 보내는 피드(&amp;quot;)가 있어 한 번 더 푼다. 화면은 textContent 로만 넣는다.
  return decodeEntities(decodeEntities(s.replace(/<[^>]+>/g, " "))).replace(/\s+/g, " ").trim().slice(0, 240);
}

function toIso(s: string): string | null {
  if (!s) return null;
  // 국가데이터처 RSS 는 "202611181350" 처럼 숫자만 준다. 한국 기관이라 KST(+09:00)로 읽는다.
  const c = s.trim().match(/^(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})?$/);
  if (c) {
    const t = Date.parse(`${c[1]}-${c[2]}-${c[3]}T${c[4]}:${c[5]}:${c[6] ?? "00"}+09:00`);
    return Number.isFinite(t) ? new Date(t).toISOString() : null;
  }
  const t = Date.parse(s.trim());
  return Number.isFinite(t) ? new Date(t).toISOString() : null;
}

export interface RawHeadline { title: string; url: string; publishedAt: string | null }

/** RSS 2.0 <item> 과 Atom <entry> 를 모두 읽는다. https 링크만 남긴다. */
export function parseFeed(xml: string): RawHeadline[] {
  const out: RawHeadline[] = [];
  const blocks = xml.match(/<item[\s>][\s\S]*?<\/item>|<entry[\s>][\s\S]*?<\/entry>/gi) ?? [];
  for (const b of blocks) {
    const title = cleanTitle(tagText(b, "title"));
    let link = decodeEntities(tagText(b, "link"));
    if (!link) link = decodeEntities((b.match(/<link[^>]*href="([^"]+)"/i) ?? [])[1] ?? "");
    link = link.trim().replace(/^http:\/\//i, "https://");
    if (!title || !/^https:\/\/[^\s<>"]+$/i.test(link)) continue;
    const publishedAt = toIso(tagText(b, "pubDate") || tagText(b, "dc:date") || tagText(b, "published") || tagText(b, "updated"));
    out.push({ title, url: link, publishedAt });
  }
  return out;
}

export function classify(title: string, source?: Pick<WireSource, "primary">): { tags: WireTag[]; impact: WireItem["impact"] } {
  const tags = RULES.filter(([, re]) => re.test(title)).map(([tag]) => tag);
  // 1차 출처는 금리·지표·환율 발표일 때만 '주목'. 인사·제재 공고까지 빨갛게 칠하면 신호가 묻힌다.
  const primaryMacro = !!source?.primary && tags.some((t) => t === "rates" || t === "macro" || t === "fx");
  const impact = primaryMacro || HIGH_IMPACT.test(title) ? "high" : "normal";
  return { tags, impact };
}

/** 제목 정규화: 언론사 접두어([속보] 등)·문장부호·공백을 뺀 소문자. 같은 사건의 중복 송고를 묶는다. */
export function normTitle(title: string): string {
  return title.toLowerCase().replace(/\[[^\]]{1,8}\]/g, "").replace(/\((?:종합|[1-9]보|상보|속보|일문일답)\d*\)/g, "").replace(/[^\p{L}\p{N}]+/gu, "");
}

export function hashId(s: string): string {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return `w${(h >>> 0).toString(36)}`;
}

export interface FeedResult { source: WireSource; xml: string | null }

/** 피드 결과들을 하나의 와이어로 합친다. 최신순, URL·제목 중복 제거, 나이 제한, 최대 limit 건. */
// 한 피드가 와이어를 다 차지하지 않게(2026-12-01 한경 부동산 하나가 120건 중 38건이었다) 피드당 최대 건수.
export const PER_SOURCE_MAX = 25;

export function buildWire(results: readonly FeedResult[], now = new Date(), limit = 120): Wire {
  const seenUrl = new Set<string>();
  const seenTitle = new Set<string>();
  const items: WireItem[] = [];
  const sources: WireSourceStatus[] = [];
  for (const { source, xml } of results) {
    const parsed = xml ? parseFeed(xml) : [];
    let count = 0;
    for (const h of parsed) {
      if (h.publishedAt) {
        const age = now.getTime() - Date.parse(h.publishedAt);
        if (age > source.maxAgeHours * 3_600_000) continue;
      }
      if (count >= PER_SOURCE_MAX) break;
      if (NOISE.test(h.title)) continue;
      const nt = normTitle(h.title);
      if (seenUrl.has(h.url) || (nt && seenTitle.has(nt))) continue;
      seenUrl.add(h.url);
      if (nt) seenTitle.add(nt);
      const { tags, impact } = classify(h.title, source);
      items.push({ id: hashId(h.url), title: h.title, url: h.url, source: source.id, sourceName: source.name, publishedAt: h.publishedAt, region: source.region, tags, impact });
      count++;
    }
    sources.push({ id: source.id, name: source.name, ok: xml !== null && parsed.length > 0, count });
  }
  // 시각이 없는 항목은 맨 뒤. 미래 시각(피드 오류)은 지금으로 본다.
  const ts = (i: WireItem) => (i.publishedAt ? Math.min(Date.parse(i.publishedAt), now.getTime()) : -Infinity);
  items.sort((a, b) => ts(b) - ts(a));
  return { generatedAt: now.toISOString(), items: items.slice(0, limit), sources };
}

export type Fetcher = (url: string) => Promise<string | null>;

/** 모든 피드를 병렬로 받는다. 하나가 실패해도 나머지는 나간다. */
export async function collectWire(fetcher: Fetcher, sources: readonly WireSource[] = WIRE_SOURCES, now = new Date()): Promise<Wire> {
  const results = await Promise.all(
    sources.map(async (source) => {
      try { return { source, xml: await fetcher(source.url) }; } catch { return { source, xml: null }; }
    }),
  );
  return buildWire(results, now);
}

/** 쿼리 필터(MCP·API 공용). tag·impact·region 은 선택. */
export function filterWire(items: readonly WireItem[], opts: { tag?: string; impact?: string; region?: string; limit?: number } = {}): WireItem[] {
  return items
    .filter((i) => !opts.tag || i.tags.includes(opts.tag as WireTag))
    .filter((i) => !opts.impact || i.impact === opts.impact)
    .filter((i) => !opts.region || i.region === opts.region)
    .slice(0, opts.limit ?? items.length);
}

/** KV "ko-lines" 값 {itemId: "한국어 한 줄"} 을 와이어에 붙인다. 모양이 틀리면 원래 와이어 그대로. */
export function applyKoLines(wire: Wire, lines: unknown): Wire {
  if (!lines || typeof lines !== "object" || Array.isArray(lines)) return wire;
  const map = lines as Record<string, unknown>;
  let hit = false;
  const items = wire.items.map((i) => {
    const ko = map[i.id];
    // 한국어 제목에는 붙이지 않는다(원제가 이미 한국어). 길이는 화면 한 줄 기준으로 자른다.
    if (typeof ko !== "string" || !ko.trim() || /[가-힣]/.test(i.title)) return i;
    hit = true;
    return { ...i, titleKo: cleanTitle(ko).slice(0, 80) };
  });
  return hit ? { ...wire, items } : wire;
}

// 2026-11-21 발표 시각 집중 폴러(company-brain scripts/wire-flash.py)가 KV "flash" 에 넣는 모양.
// 공식 일정(BLS·BEA·FOMC·한은 금통위·국가데이터처)에 맞춰 발표 1분 전~3분 뒤만 공식 페이지를 짧게 확인한 결과다.
// 제목은 기관이 쓴 문장 그대로(컨센서스·해석 없음). 6시간 지난 것은 버린다.
export const FLASH_MAX_AGE_MS = 6 * 3_600_000;

export function applyFlash(wire: Wire, flash: unknown, now = new Date()): Wire {
  const raw = (flash && typeof flash === "object" && Array.isArray((flash as { items?: unknown }).items)) ? (flash as { items: unknown[] }).items : null;
  if (!raw?.length) return wire;
  const out: WireItem[] = [];
  for (const r of raw.slice(0, 20)) {
    if (!r || typeof r !== "object") continue;
    const f = r as Record<string, unknown>;
    const title = typeof f.title === "string" ? cleanTitle(f.title) : "";
    const url = typeof f.url === "string" ? f.url.trim() : "";
    const publishedAt = typeof f.publishedAt === "string" ? toIso(f.publishedAt) : null;
    if (!title || !/^https:\/\/[^\s<>"]+$/i.test(url) || !publishedAt) continue;
    const age = now.getTime() - Date.parse(publishedAt);
    if (age > FLASH_MAX_AGE_MS || age < -10 * 60_000) continue;
    const region = f.region === "KR" || f.region === "US" || f.region === "GLOBAL" ? f.region : "GLOBAL";
    const { tags } = classify(title, { primary: true });
    const item: WireItem = {
      id: hashId(url), title, url,
      source: typeof f.source === "string" ? f.source.slice(0, 40) : "flash",
      sourceName: typeof f.sourceName === "string" ? cleanTitle(f.sourceName).slice(0, 60) : "공식 발표",
      publishedAt, region, tags, impact: "high", flash: true,
    };
    if (typeof f.titleKo === "string" && f.titleKo.trim() && !/[가-힣]/.test(title)) item.titleKo = cleanTitle(f.titleKo).slice(0, 80);
    out.push(item);
  }
  if (!out.length) return wire;
  // RSS 로 같은 발표가 들어오면 속보 쪽을 남긴다(같은 URL). BLS 는 속보가 보도자료 고정 주소(cpi.nr0.htm),
  // RSS 가 보관 주소(archives/cpi_MMDDYYYY.htm)라 URL 이 달라서, 지표 하나짜리 피드(bls-*)는 6시간 안의 같은 출처를 같은 발표로 본다.
  // 한국어 한 줄은 RSS 쪽에 이미 붙어 있으면 이어받는다.
  const same = (f: WireItem, i: WireItem) => f.url === i.url ||
    (f.source.startsWith("bls-") && f.source === i.source && !!i.publishedAt && Math.abs(Date.parse(i.publishedAt) - Date.parse(f.publishedAt!)) < FLASH_MAX_AGE_MS);
  const rest = wire.items.filter((i) => {
    const f = out.find((x) => same(x, i));
    if (!f) return true;
    if (!f.titleKo && i.titleKo) f.titleKo = i.titleKo;
    return false;
  });
  const ts = (i: WireItem) => (i.publishedAt ? Math.min(Date.parse(i.publishedAt), now.getTime()) : -Infinity);
  const items = [...out, ...rest].sort((a, b) => ts(b) - ts(a));
  return { ...wire, items };
}
