/**
 * 2학년 8반 사이트 — 구글 시트 연결 코드
 * (칭찬 기록부 + 기말고사 목표 트리 + ZEP 매거진 + 감사 편지 + 희망 분야 조사)
 *
 * 처음 설치
 * 1. 구글 시트에서 [확장 프로그램] → [Apps Script]를 엽니다.
 * 2. 이 파일 내용을 모두 붙여 넣고 저장합니다.
 * 3. 함수 목록에서 setup 을 골라 [실행]합니다. (권한 허용 필요)
 * 4. [배포] → [새 배포] → 웹 앱 (실행: 나 / 액세스: 모든 사용자)
 *
 * 이미 칭찬 기록부를 쓰고 있다면 (업데이트)
 * 1. 기존 코드를 모두 지우고 이 파일 내용으로 바꾼 뒤 저장합니다.
 * 2. setup 을 한 번 더 실행합니다. (기존 칭찬 기록은 그대로 남습니다)
 * 3. [배포] → [배포 관리] → 연필(수정) → 버전: 새 버전 → [배포]
 *    → 웹 앱 주소는 바뀌지 않습니다.
 *
 * '설정' 시트
 *   B2  학생에게 칭찬 누적 기록 보이기 (체크박스)
 *   B3  학급 이름
 *   B4  교사용 비밀번호 (목표 트리의 '선생님 모드'에서 사용)
 *   B5  기말고사 첫날 (목표 트리에 D-day 표시)
 *   B6  학급 암호 (누적 칭찬 기록 보기·ZEP 매거진 보기/쓰기에 필요. 비우면 암호 없이 열림)
 *
 * 알림(매일 아침 목표 알림, 한 번에 보내기)은 목표 트리의 '선생님 모드' 화면에서
 * Firebase 연결과 시각·기간·문구를 정합니다. 설정은 이 스크립트의 속성에 저장됩니다.
 *
 * ZEP 매거진: 조별(1~5조) 글과 사진은 내 구글 드라이브의
 * '2학년 8반 ZEP 매거진 저장소 (지우지 마세요)' 폴더에 저장됩니다. (setup 실행 시 폴더 생성)
 * 사진은 공유되지 않은 개인 파일로 저장되고, 이 스크립트를 통해서만 사이트에 보입니다.
 */

const RECORD_SHEET = '칭찬기록';
const SETTING_SHEET = '설정';
const SUMMARY_SHEET = '학생별 합계';
const GOAL_SHEET = '기말목표';
const HEADERS = ['작성 시각', '날짜', '번호', '칭찬받은 학생', '칭찬 영역', '구체적인 행동', '쓴 사람', '기록 ID'];
const GOAL_HEADERS = ['작성 시각', '번호', '이름', '장식', '나의 목표', '실천 방법', '도장', '도장 찍은 시각', '목표 ID', '수정키', '알림 토큰'];
const CATS = ['학업·탐구', '배려·나눔', '봉사', '리더십', '질서·생활', '성실·책임', '기타'];
const DECOS = ['별', '하트', '방울', '종', '리본', '눈송이', '선물상자', '사탕지팡이', '달', '도토리'];

/* 기말목표 시트의 열 번호 (1부터) */
const G = { time: 1, num: 2, name: 3, deco: 4, goal: 5, plan: 6, stamp: 7, stampAt: 8, id: 9, token: 10, push: 11 };

/** 처음 한 번 실행 (다시 실행해도 기존 기록은 지워지지 않습니다). */
function setup() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();

  const rec = ss.getSheetByName(RECORD_SHEET) || ss.insertSheet(RECORD_SHEET, 0);
  if (rec.getLastRow() === 0) rec.appendRow(HEADERS);
  rec.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold').setBackground('#e6edf6');
  rec.setFrozenRows(1);
  rec.setColumnWidth(6, 420);
  rec.getRange('F:F').setWrap(true);
  rec.hideColumns(8);

  const set = ss.getSheetByName(SETTING_SHEET) || ss.insertSheet(SETTING_SHEET);
  set.getRange('A1:B1').setValues([['항목', '값']]).setFontWeight('bold');
  set.getRange('A2').setValue('학생에게 칭찬 누적 기록 보이기');
  if (set.getRange('B2').getValue() === '') set.getRange('B2').insertCheckboxes().setValue(false);
  set.getRange('A3').setValue('학급 이름');
  if (set.getRange('B3').getValue() === '') set.getRange('B3').setValue('2학년 8반');
  set.getRange('A4').setValue('교사용 비밀번호 (목표 트리)');
  if (String(set.getRange('B4').getValue()).trim() === '') {
    set.getRange('B4').setNumberFormat('@').setValue(String(Math.floor(100000 + Math.random() * 900000)));
  }
  set.getRange('A5').setValue('기말고사 첫날 (D-day 표시)');
  if (set.getRange('B5').getValue() === '') set.getRange('B5').setNumberFormat('yyyy-mm-dd');
  set.getRange('A6').setValue('학급 암호 (누적 칭찬 기록·매거진)');
  if (String(set.getRange('B6').getValue()).trim() === '') {
    set.getRange('B6').setNumberFormat('@').setValue(String(Math.floor(100000 + Math.random() * 900000)));
  }
  set.setColumnWidth(1, 240);

  const sum = ss.getSheetByName(SUMMARY_SHEET) || ss.insertSheet(SUMMARY_SHEET);
  sum.clear();
  sum.getRange('A1').setFormula(
    "=IFERROR(QUERY({'" + RECORD_SHEET + "'!C2:E}, " +
    "\"select Col1, Col2, count(Col2) where Col2 <> '' group by Col1, Col2 pivot Col3 order by Col1 label Col1 '번호', Col2 '이름'\", 0), \"아직 기록이 없습니다\")"
  );

  const goal = ss.getSheetByName(GOAL_SHEET) || ss.insertSheet(GOAL_SHEET);
  if (goal.getLastRow() === 0) goal.appendRow(GOAL_HEADERS);
  goal.getRange(1, 1, 1, GOAL_HEADERS.length).setValues([GOAL_HEADERS]);
  goal.getRange(1, 1, 1, GOAL_HEADERS.length).setFontWeight('bold').setBackground('#fdf1e7');
  goal.setFrozenRows(1);
  goal.setColumnWidth(G.goal, 360);
  goal.setColumnWidth(G.plan, 300);
  goal.getRange(1, G.goal, goal.getMaxRows(), 2).setWrap(true);
  goal.hideColumns(G.id, 3);

  installDailyTrigger(); // 알림 설정이 있으면 매일 알림 예약을 다시 맞춥니다
  magFolder();           // ZEP 매거진 저장 폴더 (드라이브 권한을 이때 묻습니다)

  const bad = ss.getSheetByName('시트1') || ss.getSheetByName('Sheet1');
  if (bad && bad.getLastRow() === 0 && ss.getSheets().length > 1) ss.deleteSheet(bad);
}

/* ───────────── 읽기 ───────────── */

function doGet(e) {
  const type = e && e.parameter ? e.parameter.type : '';
  if (type === 'goals') return json(publicGoals());
  if (type === 'letterPing') return json({ ok: true, letter: true });
  if (type === 'careerPing') return json({ ok: true, career: true });
  if (type === 'mag' || type === 'magPhoto') {
    if (!checkClass(e.parameter.c)) return json({ ok: false, needCode: true, error: '학급 암호가 필요해요.' });
    try { return json(type === 'mag' ? magGet(e) : magPhotoGet(e)); }
    catch (err) { return json({ ok: false, error: '불러오지 못했습니다.' }); }
  }
  return json(praiseData(e && e.parameter ? e.parameter.c : ''));
}

function praiseData(code) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const set = ss.getSheetByName(SETTING_SHEET);
  const show = set ? set.getRange('B2').getValue() === true : false;
  const out = { ok: true, showRecords: show, className: className(), records: [], total: 0 };
  const rec = ss.getSheetByName(RECORD_SHEET);
  if (rec && rec.getLastRow() > 1) {
    const rows = rec.getRange(2, 1, rec.getLastRow() - 1, HEADERS.length).getValues();
    out.total = rows.length;
    if (show && !checkClass(code)) out.needCode = true;
    else if (show) {
      out.records = rows.map(r => ({
        date: fmtDate(r[1]), num: r[2], name: r[3], category: r[4], content: r[5], writer: r[6], id: r[7]
      }));
    }
  }
  return out;
}

/** 학생에게는 이름·장식·도장 여부만 보냅니다. 목표 내용은 절대 보내지 않습니다. */
function publicGoals() {
  return {
    ok: true,
    className: className(),
    examDate: examDate(),
    push: publicPush(),
    goals: goalRows().map(g => ({ id: g.id, num: g.num, name: g.name, deco: g.deco, stamped: g.stamped }))
  };
}

/* ───────────── 쓰기 ───────────── */

function doPost(e) {
  try {
    const d = JSON.parse(e.postData.contents);
    switch (d.action) {
      case 'goal': return json(saveGoal(d));
      case 'myGoal': return json(myGoal(d));
      case 'teacher': return json(teacherGoals(d));
      case 'stamp': return json(stampGoal(d));
      case 'subscribe': return json(subscribe(d, true));
      case 'unsubscribe': return json(subscribe(d, false));
      case 'pushSettings': return json(getPushSettings(d));
      case 'savePushSettings': return json(savePushSettings(d));
      case 'saveFirebase': return json(saveFirebase(d));
      case 'sendNow': return json(sendNow(d));
      case 'magSave': case 'magPhoto': case 'magPhotoDel':
        if (!checkClass(d.c)) return json({ ok: false, needCode: true, error: '학급 암호가 필요해요.' });
        return json(d.action === 'magSave' ? magSave(d) : d.action === 'magPhoto' ? magPhotoSave(d) : magPhotoDel(d));
      case 'magTeacher': return json(magTeacher(d));
      case 'magLock': return json(magLock(d));
      case 'letterSave': return json(letterSave(d));
      case 'careerSave': return json(careerSave(d));
      default: return json(savePraise(d)); // 칭찬 기록부 (action 없음)
    }
  } catch (err) {
    return json({ ok: false, error: '처리하지 못했습니다. 잠시 후 다시 시도해 주세요.' });
  }
}

function savePraise(d) {
  const name = clip(d.name, 20), content = clip(d.content, 1000), writer = clip(d.writer, 20);
  if (!name || !content || !writer) return { ok: false, error: '친구 이름, 행동, 쓴 사람을 모두 적어 주세요.' };
  const num = Number(d.num);
  const category = CATS.indexOf(d.category) >= 0 ? d.category : '기타';
  const date = /^\d{4}-\d{2}-\d{2}$/.test(d.date) ? d.date : fmtDate(new Date());
  const id = Utilities.getUuid();
  return withLock(() => {
    const rec = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(RECORD_SHEET);
    if (!rec) return { ok: false, error: '선생님이 아직 시트 준비(setup)를 하지 않았어요.' };
    rec.appendRow([new Date(), date, num > 0 && num < 100 ? num : '', safe(name), category, safe(content), safe(writer), id]);
    return { ok: true, id: id };
  });
}

/** 목표 새로 달기 또는 (수정키가 맞으면) 고치기 */
function saveGoal(d) {
  const name = clip(d.name, 20), goal = clip(d.goal, 500), plan = clip(d.plan, 500);
  if (!name || !goal) return { ok: false, error: '이름과 나의 목표를 적어 주세요.' };
  const num = Number(d.num);
  const deco = DECOS.indexOf(d.deco) >= 0 ? d.deco : DECOS[0];
  return withLock(() => {
    const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(GOAL_SHEET);
    if (!sh) return { ok: false, error: '선생님이 아직 시트 준비(setup)를 하지 않았어요.' };
    if (d.id) {
      const row = findRow(sh, d.id);
      if (!row || String(sh.getRange(row, G.token).getValue()) !== String(d.token || '')) {
        return { ok: false, error: '이 목표를 고칠 수 없어요. 처음 쓴 기기에서만 고칠 수 있어요.' };
      }
      if (sh.getRange(row, G.stamp).getValue() === true) {
        return { ok: false, error: '도장을 받은 목표는 고칠 수 없어요.' };
      }
      sh.getRange(row, G.num, 1, 5).setValues([[num > 0 && num < 100 ? num : '', safe(name), deco, safe(goal), safe(plan)]]);
      return { ok: true, id: d.id, token: d.token };
    }
    const id = Utilities.getUuid();
    const token = Utilities.getUuid();
    sh.appendRow([new Date(), num > 0 && num < 100 ? num : '', safe(name), deco, safe(goal), safe(plan), false, '', id, token]);
    sh.getRange(sh.getLastRow(), G.stamp).insertCheckboxes().setValue(false);
    return { ok: true, id: id, token: token };
  });
}

/** 학생 본인 목표 다시 보기 (수정키가 맞을 때만) */
function myGoal(d) {
  const g = goalRows().filter(x => x.id === d.id && x.token === String(d.token || ''))[0];
  if (!g) return { ok: false };
  return { ok: true, goal: { id: g.id, num: g.num, name: g.name, deco: g.deco, goal: g.goal, plan: g.plan, stamped: g.stamped, push: !!g.push } };
}

function teacherGoals(d) {
  if (!checkKey(d.key)) return { ok: false, error: '비밀번호가 맞지 않아요.' };
  return {
    ok: true,
    goals: goalRows().map(g => ({
      id: g.id, num: g.num, name: g.name, deco: g.deco, goal: g.goal, plan: g.plan,
      stamped: g.stamped, stampAt: g.stampAt, time: g.time, push: !!g.push
    }))
  };
}

function stampGoal(d) {
  if (!checkKey(d.key)) return { ok: false, error: '비밀번호가 맞지 않아요.' };
  return withLock(() => {
    const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(GOAL_SHEET);
    const row = sh && findRow(sh, d.id);
    if (!row) return { ok: false, error: '목표를 찾지 못했어요.' };
    const on = d.stamped !== false;
    sh.getRange(row, G.stamp).setValue(on);
    sh.getRange(row, G.stampAt).setValue(on ? new Date() : '');
    return { ok: true, id: d.id, stamped: on };
  });
}

/* ───────────── 알림 (Firebase Cloud Messaging) ───────────── */

const TZ = 'Asia/Seoul';
const DEFAULT_PUSH = {
  enabled: false,
  time: '07:30',
  start: '',
  end: '',
  title: '오늘의 기말고사 목표',
  body: '{이름}의 기말고사 목표는! "{목표}" 입니다. 오늘도 한 걸음! ({디데이})',
  skipStamped: true
};

function props() { return PropertiesService.getScriptProperties(); }
function readJson(key, fallback) {
  try { const v = props().getProperty(key); return v ? JSON.parse(v) : fallback; } catch (e) { return fallback; }
}
function pushSettings() { return Object.assign({}, DEFAULT_PUSH, readJson('PUSH_SETTINGS', {})); }

/** 학생 페이지가 알림 등록에 쓰는 공개 설정 (비밀 키는 절대 보내지 않습니다) */
function publicPush() {
  const web = readJson('FIREBASE_WEB', null);
  const sa = readJson('FIREBASE_SA', null);
  if (!web || !sa) return null;
  const st = pushSettings();
  return { firebase: web.config, vapidKey: web.vapidKey, enabled: st.enabled, time: st.time, start: st.start, end: st.end };
}

/** 학생 알림 등록/해제: 목표를 쓴 기기(수정키)에서만 */
function subscribe(d, on) {
  return withLock(() => {
    const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(GOAL_SHEET);
    const row = sh && findRow(sh, d.id);
    if (!row || String(sh.getRange(row, G.token).getValue()) !== String(d.token || '')) {
      return { ok: false, error: '내 목표를 찾지 못했어요. 목표를 쓴 기기에서 다시 시도해 주세요.' };
    }
    const fcm = on ? clip(d.fcm, 400) : '';
    if (on && !fcm) return { ok: false, error: '알림 등록 정보가 없어요.' };
    sh.getRange(row, G.push).setValue(fcm);
    return { ok: true, push: on };
  });
}

function getPushSettings(d) {
  if (!checkKey(d.key)) return { ok: false, error: '비밀번호가 맞지 않아요.' };
  const rows = goalRows();
  const web = readJson('FIREBASE_WEB', null);
  return {
    ok: true,
    settings: pushSettings(),
    connected: !!(web && readJson('FIREBASE_SA', null)),
    projectId: web ? web.config.projectId : '',
    subscribers: rows.filter(g => g.push).length,
    total: rows.length,
    examDate: examDate(),
    log: readJson('PUSH_LOG', null)
  };
}

function savePushSettings(d) {
  if (!checkKey(d.key)) return { ok: false, error: '비밀번호가 맞지 않아요.' };
  const v = d.settings || {};
  const dateOk = x => x === '' || /^\d{4}-\d{2}-\d{2}$/.test(x);
  const st = {
    enabled: v.enabled === true,
    time: /^([01]\d|2[0-3]):[0-5]\d$/.test(v.time) ? v.time : DEFAULT_PUSH.time,
    start: dateOk(String(v.start || '')) ? String(v.start || '') : '',
    end: dateOk(String(v.end || '')) ? String(v.end || '') : '',
    title: clip(v.title, 60) || DEFAULT_PUSH.title,
    body: clip(v.body, 300) || DEFAULT_PUSH.body,
    skipStamped: v.skipStamped !== false
  };
  if (st.start && st.end && st.start > st.end) return { ok: false, error: '시작일이 종료일보다 늦어요.' };
  props().setProperty('PUSH_SETTINGS', JSON.stringify(st));
  installDailyTrigger();
  return { ok: true, settings: st };
}

/** Firebase 연결 저장: 웹 설정(공개)과 서비스 계정 키(비밀) */
function saveFirebase(d) {
  if (!checkKey(d.key)) return { ok: false, error: '비밀번호가 맞지 않아요.' };
  const c = d.config || {};
  if (!c.apiKey || !c.projectId || !c.messagingSenderId || !c.appId) {
    return { ok: false, error: '웹 앱 설정(firebaseConfig)에서 apiKey, projectId, messagingSenderId, appId를 찾지 못했어요.' };
  }
  const vapidKey = clip(d.vapidKey, 200);
  if (vapidKey.length < 60) return { ok: false, error: '웹 푸시 인증서 키(키 쌍)를 확인해 주세요.' };
  let sa;
  try { sa = typeof d.serviceAccount === 'string' ? JSON.parse(d.serviceAccount) : d.serviceAccount; } catch (e) { sa = null; }
  if (!sa || !sa.client_email || !sa.private_key) {
    return { ok: false, error: '서비스 계정 JSON 파일 내용을 그대로 붙여 넣어 주세요.' };
  }
  const saSlim = { client_email: sa.client_email, private_key: sa.private_key, project_id: sa.project_id || c.projectId };
  try {
    fcmAccessToken(saSlim, true); // 키가 맞는지 바로 확인
  } catch (e) {
    return { ok: false, error: '서비스 계정 키로 구글에 접속하지 못했어요. 파일 내용을 다시 확인해 주세요.' };
  }
  const config = {
    apiKey: c.apiKey, authDomain: c.authDomain || '', projectId: c.projectId,
    storageBucket: c.storageBucket || '', messagingSenderId: c.messagingSenderId, appId: c.appId
  };
  props().setProperty('FIREBASE_WEB', JSON.stringify({ config: config, vapidKey: vapidKey }));
  props().setProperty('FIREBASE_SA', JSON.stringify(saSlim));
  return { ok: true, projectId: config.projectId };
}

/** 지금 한 번에 보내기 */
function sendNow(d) {
  if (!checkKey(d.key)) return { ok: false, error: '비밀번호가 맞지 않아요.' };
  if (!readJson('FIREBASE_SA', null)) return { ok: false, error: 'Firebase 연결을 먼저 해 주세요.' };
  const st = pushSettings();
  const title = clip(d.title, 60) || st.title;
  const body = clip(d.body, 300) || st.body;
  const r = sendToAll(title, body, d.skipStamped === true);
  logPush('지금 보내기', r);
  return Object.assign({ ok: true }, r);
}

/** 매일 정해진 시각에 실행됩니다 (트리거) */
function dailyPush() {
  const st = pushSettings();
  if (!st.enabled || !readJson('FIREBASE_SA', null)) return;
  const today = Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd');
  if (st.start && today < st.start) return;
  if (st.end && today > st.end) return;
  if (props().getProperty('PUSH_LAST_DAILY') === today) return;
  props().setProperty('PUSH_LAST_DAILY', today);
  logPush('매일 알림', sendToAll(st.title, st.body, st.skipStamped));
}

function installDailyTrigger() {
  ScriptApp.getProjectTriggers().forEach(t => { if (t.getHandlerFunction() === 'dailyPush') ScriptApp.deleteTrigger(t); });
  const st = pushSettings();
  if (!st.enabled) return;
  const hm = st.time.split(':').map(Number);
  ScriptApp.newTrigger('dailyPush').timeBased().atHour(hm[0]).nearMinute(hm[1]).everyDays(1).inTimezone(TZ).create();
}

/** 알림 받는 학생 모두에게 각자 목표를 넣어 보냅니다 */
function sendToAll(titleTpl, bodyTpl, skipStamped) {
  const sa = readJson('FIREBASE_SA', null);
  const targets = goalRows().filter(g => g.push && !(skipStamped && g.stamped));
  if (!targets.length) return { sent: 0, failed: 0, removed: 0, targets: 0 };
  const token = fcmAccessToken(sa, false);
  const url = 'https://fcm.googleapis.com/v1/projects/' + sa.project_id + '/messages:send';
  const dd = ddayText();
  const reqs = targets.map(g => {
    const fill = t => String(t).replace(/\{이름\}/g, g.name).replace(/\{목표\}/g, g.goal).replace(/\{디데이\}/g, dd).replace(/\{장식\}/g, g.deco);
    return {
      url: url, method: 'post', contentType: 'application/json', muteHttpExceptions: true,
      headers: { Authorization: 'Bearer ' + token },
      payload: JSON.stringify({
        message: {
          token: g.push,
          webpush: {
            headers: { Urgency: 'high', TTL: '43200' },
            data: { title: fill(titleTpl), body: fill(bodyTpl), url: './', tag: 'goal-tree' }
          }
        }
      })
    };
  });
  let sent = 0, failed = 0;
  const dead = [];
  const res = [];
  for (let i = 0; i < reqs.length; i += 50) res.push.apply(res, UrlFetchApp.fetchAll(reqs.slice(i, i + 50)));
  res.forEach((r, i) => {
    const code = r.getResponseCode();
    if (code === 200) { sent++; return; }
    failed++;
    if (code === 404 || /UNREGISTERED|INVALID_ARGUMENT/.test(r.getContentText())) dead.push(targets[i].id);
  });
  if (dead.length) {
    withLock(() => {
      const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(GOAL_SHEET);
      dead.forEach(id => { const row = findRow(sh, id); if (row) sh.getRange(row, G.push).setValue(''); });
    });
  }
  return { sent: sent, failed: failed, removed: dead.length, targets: targets.length };
}

function ddayText() {
  const ex = examDate();
  if (!ex) return '';
  const today = Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd');
  const diff = Math.round((Date.parse(ex) - Date.parse(today)) / 86400000);
  return diff > 0 ? 'D-' + diff : diff === 0 ? 'D-DAY' : 'D+' + (-diff);
}

function logPush(kind, r) {
  props().setProperty('PUSH_LOG', JSON.stringify(Object.assign({ kind: kind, at: Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd HH:mm') }, r)));
}

/** 서비스 계정으로 FCM 접속 토큰 받기 (50분 저장) */
function fcmAccessToken(sa, fresh) {
  const cache = CacheService.getScriptCache();
  if (!fresh) { const c = cache.get('FCM_TOKEN'); if (c) return c; }
  const now = Math.floor(Date.now() / 1000);
  const b64 = o => Utilities.base64EncodeWebSafe(typeof o === 'string' ? o : JSON.stringify(o)).replace(/=+$/, '');
  const head = b64({ alg: 'RS256', typ: 'JWT' });
  const claim = b64({
    iss: sa.client_email, scope: 'https://www.googleapis.com/auth/firebase.messaging',
    aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600
  });
  const sig = Utilities.base64EncodeWebSafe(Utilities.computeRsaSha256Signature(head + '.' + claim, sa.private_key)).replace(/=+$/, '');
  const r = UrlFetchApp.fetch('https://oauth2.googleapis.com/token', {
    method: 'post', muteHttpExceptions: true,
    payload: { grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: head + '.' + claim + '.' + sig }
  });
  const j = JSON.parse(r.getContentText() || '{}');
  if (!j.access_token) throw new Error('token');
  cache.put('FCM_TOKEN', j.access_token, 3000);
  return j.access_token;
}

/* ───────────── 도우미 ───────────── */

function goalRows() {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(GOAL_SHEET);
  if (!sh || sh.getLastRow() < 2) return [];
  return sh.getRange(2, 1, sh.getLastRow() - 1, GOAL_HEADERS.length).getValues()
    .filter(r => r[G.id - 1] && r[G.name - 1])
    .map(r => ({
      time: r[G.time - 1] instanceof Date ? r[G.time - 1].getTime() : 0,
      num: r[G.num - 1], name: String(r[G.name - 1]), deco: String(r[G.deco - 1]),
      goal: String(r[G.goal - 1]), plan: String(r[G.plan - 1]),
      stamped: r[G.stamp - 1] === true, stampAt: fmtDate(r[G.stampAt - 1]),
      id: String(r[G.id - 1]), token: String(r[G.token - 1]), push: String(r[G.push - 1] || '')
    }));
}

function findRow(sh, id) {
  if (!id || sh.getLastRow() < 2) return 0;
  const ids = sh.getRange(2, G.id, sh.getLastRow() - 1, 1).getValues();
  for (let i = 0; i < ids.length; i++) if (String(ids[i][0]) === String(id)) return i + 2;
  return 0;
}

/* ───────────── 감사 편지: 누가 누구에게 쓰는지 '감사편지' 탭에 정리 ───────────── */

const LETTER_SHEET = '감사편지';
const LETTER_HEAD = ['편지 번호', '처음 저장', '마지막 저장', '보내는 학생', '받는 분', '편지 내용', '글자 수'];

function letterSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(LETTER_SHEET);
  if (!sh) {
    sh = ss.insertSheet(LETTER_SHEET);
    sh.getRange(1, 1, 1, LETTER_HEAD.length).setValues([LETTER_HEAD]).setFontWeight('bold').setBackground('#fcf1dc');
    sh.setFrozenRows(1);
    sh.setColumnWidth(1, 110); sh.setColumnWidths(2, 2, 140); sh.setColumnWidth(4, 160); sh.setColumnWidth(5, 160); sh.setColumnWidth(6, 420);
    sh.getRange('F:F').setWrap(true);
  }
  return sh;
}
/** 셀에 = + - @ 로 시작하는 글이 수식으로 바뀌지 않게 막음 */
function plainCell(v, max) {
  v = String(v == null ? '' : v).slice(0, max);
  return /^[=+\-@]/.test(v) ? "'" + v : v;
}
/** 같은 기기에서 다시 저장하면 같은 줄을 고칩니다(편지 번호 기준). */
function letterSave(d) {
  const id = String(d.id || '');
  if (!/^[a-z0-9]{6,24}$/.test(id)) return { ok: false, error: '편지 번호가 올바르지 않아요.' };
  const from = plainCell(d.from, 60), to = plainCell(d.to, 60), body = plainCell(d.body, 3000);
  if (!String(d.from || '').trim() || !String(d.to || '').trim()) return { ok: false, error: '받는 분과 보내는 사람을 모두 써 주세요.' };
  return withLock(() => {
    const sh = letterSheet();
    const now = new Date();
    const last = sh.getLastRow();
    let row = 0;
    if (last >= 2) {
      const ids = sh.getRange(2, 1, last - 1, 1).getValues();
      for (let i = 0; i < ids.length; i++) if (String(ids[i][0]) === id) { row = i + 2; break; }
    }
    const len = String(d.body || '').replace(/\s/g, '').length;
    if (row) {
      sh.getRange(row, 3, 1, 5).setValues([[now, from, to, body, len]]);
    } else {
      sh.appendRow([id, now, now, from, to, body, len]);
    }
    return { ok: true };
  });
}

/* ───────────── 희망 분야 조사: '희망분야' 탭에 학번 순으로 정리 ───────────── */

const CAREER_SHEET = '희망분야';
const CAREER_HEAD = ['학번', '이름', '희망 분야', '처음 제출', '마지막 제출'];

function careerSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(CAREER_SHEET);
  if (!sh) {
    sh = ss.insertSheet(CAREER_SHEET);
    sh.getRange(1, 1, 1, CAREER_HEAD.length).setValues([CAREER_HEAD]).setFontWeight('bold').setBackground('#e7f0fa');
    sh.setFrozenRows(1);
    sh.setColumnWidth(1, 80); sh.setColumnWidth(2, 90); sh.setColumnWidth(3, 360); sh.setColumnWidths(4, 2, 140);
    sh.getRange('C:C').setWrap(true);
  }
  return sh;
}
/** 같은 학번으로 다시 내면 그 줄을 고칩니다. 새 학번은 학번 순서에 맞춰 들어갑니다. */
function careerSave(d) {
  const num = String(d.num || '').trim();
  if (!/^\d{5}$/.test(num)) return { ok: false, error: '학번은 숫자 5자리로 써 주세요. (예: 20801)' };
  const name = plainCell(String(d.name || '').trim(), 20);
  const field = plainCell(String(d.field || '').trim(), 300);
  if (!name) return { ok: false, error: '이름을 써 주세요.' };
  if (!field) return { ok: false, error: '희망 분야를 써 주세요.' };
  return withLock(() => {
    const sh = careerSheet();
    sh.getRange('A:A').setNumberFormat('@');
    const now = new Date();
    const last = sh.getLastRow();
    const nums = last >= 2 ? sh.getRange(2, 1, last - 1, 1).getValues().map(r => String(r[0])) : [];
    const at = nums.indexOf(num);
    if (at >= 0) {
      sh.getRange(at + 2, 2, 1, 2).setValues([[name, field]]);
      sh.getRange(at + 2, 5).setValue(now);
      return { ok: true, updated: true };
    }
    let pos = nums.findIndex(n => n > num);
    if (pos < 0) {
      sh.appendRow([num, name, field, now, now]);
    } else {
      sh.insertRowBefore(pos + 2);
      sh.getRange(pos + 2, 1, 1, 5).setValues([[num, name, field, now, now]]);
    }
    return { ok: true, updated: false };
  });
}

/* ───────────── ZEP 매거진 (조별 공동 편집) ───────────── */

const MAG_GROUPS = 5;
const MAG_FIELD_MAX = 20000;   // 글 칸 하나의 최대 길이
const MAG_PHOTO_MAX = 3000000; // 사진 한 장(dataURL)의 최대 길이 (약 2MB)
const MAG_LOCKED_MSG = '선생님이 잠근 매거진이라 고칠 수 없어요.';

function magFolder() {
  const p = props();
  const id = p.getProperty('MAG_FOLDER');
  if (id) {
    try { const f = DriveApp.getFolderById(id); if (!f.isTrashed()) return f; } catch (e) {}
  }
  const f = DriveApp.createFolder('2학년 8반 ZEP 매거진 저장소 (지우지 마세요)');
  p.setProperty('MAG_FOLDER', f.getId());
  return f;
}
function magGroup(g) {
  g = Number(g);
  if (!(g >= 1 && g <= MAG_GROUPS && Math.floor(g) === g)) throw new Error('bad group');
  return g;
}
function magFile(g) {
  const it = magFolder().getFilesByName('group-' + g + '.json');
  return it.hasNext() ? it.next() : null;
}
function magRead(g) {
  const empty = { fields: {}, photos: {}, updated: 0, locked: false };
  const f = magFile(g);
  if (!f) return empty;
  try { return Object.assign(empty, JSON.parse(f.getBlob().getDataAsString('UTF-8'))); } catch (e) { return empty; }
}
function magWrite(g, data, touch) {
  if (touch !== false) data.updated = Date.now();
  const s = JSON.stringify(data);
  const f = magFile(g);
  if (f) f.setContent(s); else magFolder().createFile('group-' + g + '.json', s, MimeType.PLAIN_TEXT);
}
function magInFolder(file) {
  const fid = magFolder().getId();
  const ps = file.getParents();
  while (ps.hasNext()) if (ps.next().getId() === fid) return true;
  return false;
}

/** 조 매거진의 글과 사진 목록 (사진 내용은 magPhotoGet으로 한 장씩) */
function magGet(e) {
  const g = magGroup(e.parameter.g);
  const m = magRead(g);
  return { ok: true, mag: true, g: g, fields: m.fields, photos: m.photos, updated: m.updated, locked: !!m.locked };
}
function magPhotoGet(e) {
  const file = DriveApp.getFileById(String(e.parameter.id || ''));
  if (!magInFolder(file)) return { ok: false };
  return { ok: true, data: file.getBlob().getDataAsString() };
}

/** 바뀐 글 칸만 받아서 합칩니다. 같은 조 친구가 다른 칸을 고쳐도 서로 덮어쓰지 않습니다. */
function magSave(d) {
  const g = magGroup(d.g);
  return withLock(() => {
    const m = magRead(g);
    if (m.locked) return { ok: false, locked: true, error: MAG_LOCKED_MSG };
    const f = d.fields || {};
    let n = 0;
    Object.keys(f).slice(0, 300).forEach(k => {
      if (!/^(e\d{1,4}|zep)$/.test(k)) return;
      m.fields[k] = String(f[k] == null ? '' : f[k]).slice(0, MAG_FIELD_MAX);
      n++;
    });
    magWrite(g, m);
    return { ok: true, saved: n, updated: m.updated };
  });
}
function magPhotoSave(d) {
  const g = magGroup(d.g);
  const slot = String(d.slot || '');
  if (!/^[a-z0-9-]{1,30}$/.test(slot)) return { ok: false, error: '사진 칸을 찾지 못했어요.' };
  const data = String(d.data || '');
  if (!/^data:image\/(jpeg|png|webp);base64,/.test(data) || data.length > MAG_PHOTO_MAX) {
    return { ok: false, error: '사진이 너무 크거나 형식이 맞지 않아요.' };
  }
  const file = magFolder().createFile('g' + g + '-' + slot + '-' + Date.now() + '.txt', data, MimeType.PLAIN_TEXT);
  return withLock(() => {
    const m = magRead(g);
    if (m.locked) { file.setTrashed(true); return { ok: false, locked: true, error: MAG_LOCKED_MSG }; }
    const old = m.photos[slot];
    if (old && old.id) { try { DriveApp.getFileById(old.id).setTrashed(true); } catch (e) {} }
    m.photos[slot] = { id: file.getId(), t: Date.now() };
    magWrite(g, m);
    return { ok: true, id: file.getId() };
  });
}
function magPhotoDel(d) {
  const g = magGroup(d.g);
  const slot = String(d.slot || '');
  return withLock(() => {
    const m = magRead(g);
    if (m.locked) return { ok: false, locked: true, error: MAG_LOCKED_MSG };
    const old = m.photos[slot];
    if (old && old.id) { try { DriveApp.getFileById(old.id).setTrashed(true); } catch (e) {} }
    delete m.photos[slot];
    magWrite(g, m);
    return { ok: true };
  });
}

/** 선생님 화면: 조별 저장 현황 */
function magTeacher(d) {
  if (!checkKey(d.key)) return { ok: false, error: '비밀번호가 맞지 않아요.' };
  const groups = [];
  for (let g = 1; g <= MAG_GROUPS; g++) {
    const m = magRead(g);
    groups.push({ g: g, updated: m.updated, fields: Object.keys(m.fields).length, photos: Object.keys(m.photos).length, locked: !!m.locked });
  }
  return { ok: true, groups: groups };
}
/** 발표가 끝난 조는 잠가서 더 이상 고칠 수 없게 합니다. */
function magLock(d) {
  if (!checkKey(d.key)) return { ok: false, error: '비밀번호가 맞지 않아요.' };
  const g = magGroup(d.g);
  return withLock(() => {
    const m = magRead(g);
    m.locked = !!d.locked;
    magWrite(g, m, false);
    return { ok: true, locked: m.locked };
  });
}

function checkKey(key) {
  const set = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SETTING_SHEET);
  const real = set ? String(set.getRange('B4').getValue()).trim() : '';
  const ok = real !== '' && String(key || '').trim() === real;
  if (!ok) Utilities.sleep(800); // 비밀번호 마구 넣어 보기 방지
  return ok;
}

/** 학급 암호 확인 ('설정' B6). 비어 있으면 암호 없이 통과합니다. */
function checkClass(code) {
  const set = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SETTING_SHEET);
  const real = set ? String(set.getRange('B6').getValue()).trim() : '';
  if (real === '') return true;
  const ok = String(code || '').trim() === real;
  if (!ok) Utilities.sleep(800); // 암호 마구 넣어 보기 방지
  return ok;
}

function className() {
  const set = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SETTING_SHEET);
  return set ? String(set.getRange('B3').getValue() || '') : '';
}

function examDate() {
  const set = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SETTING_SHEET);
  return set ? fmtDate(set.getRange('B5').getValue()) : '';
}

function withLock(fn) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try { return fn(); } finally { lock.releaseLock(); }
}

function json(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
function clip(v, n) { return String(v == null ? '' : v).trim().slice(0, n); }
/** '=', '+', '-', '@'로 시작하는 글이 시트에서 수식으로 실행되지 않게 막습니다. */
function safe(v) { return /^[=+\-@]/.test(v) ? "'" + v : v; }
function fmtDate(v) {
  if (v instanceof Date) return Utilities.formatDate(v, Session.getScriptTimeZone(), 'yyyy-MM-dd');
  return String(v || '');
}
