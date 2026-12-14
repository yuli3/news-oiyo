// 대학 공개 강의 목록 (2026-12-14, 세운 결정: 해설 없이 링크만, 뉴스에서 알린다).
// 자료: src/data/lectures.json. 원본은 Stanford Online 공식 유튜브 채널.
// 화면에는 한국어 제목·길이·과목만 두고 누르면 유튜브 원본으로 간다. 영상·대본은 옮기지 않는다.

const VIDEO_ID = /^[\w-]{11}$/;
const DAY = 86_400_000;

export const watchUrl = (id) => `https://www.youtube.com/watch?v=${id}`;
export const playlistUrl = (id) => `https://www.youtube.com/playlist?list=${id}`;

/** 초 → "1시간 12분" / "49분". */
export function lengthKo(sec) {
  const m = Math.round(sec / 60);
  if (m < 60) return `${m}분`;
  const h = Math.floor(m / 60), r = m % 60;
  return r ? `${h}시간 ${r}분` : `${h}시간`;
}

/** 한국어 제목이 없으면(자동 반영된 새 강의) 원래 영어 제목에서 과목·학기 꼬리표를 떼어 쓴다. */
export function displayTitle(lec) {
  if (lec.titleKo) return lec.titleKo;
  const tail = /\|\s*(?:Lecture\s+(\d+)\s*[:-]\s*|Guest Lecture:\s*)(.+)$/i.exec(lec.title);
  if (tail) return tail[1] ? `${tail[1]}강: ${tail[2].trim()}` : `특강: ${tail[2].trim()}`;
  return lec.title.replace(/\s*\|\s*Stanford [A-Z]+\d+\w*\b.*$/i, "").replace(/^Stanford\s+/, "").trim();
}

/** 강의가 올라온 날(공개일이 없으면 목록에 처음 들어온 날). */
export const lectureDate = (lec) => lec.publishedAt || lec.addedAt;

export function validateLectures(data) {
  const errors = [];
  const seen = new Set();
  if (!Array.isArray(data.courses) || !data.courses.length) errors.push("courses 비어 있음");
  for (const c of data.courses ?? []) {
    if (!c.id || !c.code || !c.titleKo || !c.playlist) errors.push(`${c.id}: id·code·titleKo·playlist 필요`);
    if (!/^PL[\w-]{10,}$/.test(c.playlist ?? "")) errors.push(`${c.id}: 재생목록 ID 형식`);
    for (const l of c.lectures ?? []) {
      if (!VIDEO_ID.test(l.id)) errors.push(`${c.id}: 영상 ID 형식 ${l.id}`);
      if (seen.has(l.id)) errors.push(`겹친 영상 ${l.id}`);
      seen.add(l.id);
      if (!l.title) errors.push(`${l.id}: 원래 제목 필요`);
      if (!(l.sec > 0)) errors.push(`${l.id}: 길이 필요`);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(lectureDate(l) ?? "")) errors.push(`${l.id}: 날짜 필요`);
    }
  }
  const all = new Set(data.courses?.flatMap((c) => c.lectures.map((l) => l.id)));
  for (const f of data.featured ?? []) {
    if (!all.has(f.id)) errors.push(`featured ${f.id}: 목록에 없는 영상`);
    if (!f.line) errors.push(`featured ${f.id}: 한 줄 소개 필요`);
  }
  if (!data.featured?.length) errors.push("featured 비어 있음");
  return errors;
}

export function findLecture(data, id) {
  for (const course of data.courses) {
    const lecture = course.lectures.find((l) => l.id === id);
    if (lecture) return { course, lecture };
  }
  return null;
}

/** 월요일 시작 주 번호(1970-01-05 월요일 기준). 같은 주에는 같은 카드가 나온다. */
export function weekIndex(date) {
  const t = Date.parse(`${date}T00:00:00Z`);
  return Math.floor((t - Date.parse("1970-01-05T00:00:00Z")) / (7 * DAY));
}

/**
 * 「이번 주 명강의」 한 편. 최근 7일 안에 새로 올라온 강의가 있고 그 과목이 입문·중급이면 그것을,
 * 아니면 featured 목록을 주마다 돌려 가며 고른다.
 */
export function weeklyPick(data, date) {
  const fresh = newLectures(data, date, 7).filter(({ course }) => course.level === "입문" || course.level === "중급");
  if (fresh.length && fresh[0].lecture.titleKo) return { ...fresh[0], line: null, fresh: true };
  const f = data.featured[((weekIndex(date) % data.featured.length) + data.featured.length) % data.featured.length];
  const hit = findLecture(data, f.id);
  return { ...hit, line: f.line, fresh: false };
}

/** date 기준 최근 days일 안에 올라온 강의, 새것부터. */
export function newLectures(data, date, days = 7) {
  const end = Date.parse(`${date}T23:59:59Z`);
  const start = end - days * DAY;
  return data.courses
    .flatMap((course) => course.lectures.map((lecture) => ({ course, lecture })))
    .filter(({ lecture }) => { const t = Date.parse(`${lectureDate(lecture)}T00:00:00Z`); return t > start && t <= end; })
    .sort((a, b) => lectureDate(b.lecture).localeCompare(lectureDate(a.lecture)));
}

/** 새로 읽은 재생목록을 기존 목록에 합친다. 기존 강의(한국어 제목 포함)는 그대로, 새 영상만 끝에 붙인다. */
export function mergePlaylist(course, items, today) {
  const have = new Map(course.lectures.map((l) => [l.id, l]));
  const added = [];
  for (const it of items) {
    if (!VIDEO_ID.test(it.id) || !it.title || !(it.sec > 0)) continue;
    if (/^(private|deleted) video$/i.test(it.title)) continue;
    const old = have.get(it.id);
    if (old) { if (!old.publishedAt && it.publishedAt) old.publishedAt = it.publishedAt; continue; }
    const lec = { id: it.id, title: it.title, titleKo: null, sec: it.sec, ...(it.publishedAt ? { publishedAt: it.publishedAt } : {}), addedAt: today };
    course.lectures.push(lec);
    added.push(lec);
  }
  return added;
}
