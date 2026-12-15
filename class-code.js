/* 학급 암호: 누적 칭찬 기록 보기·ZEP 매거진에 필요해요.
   한 번 맞게 입력하면 이 기기에 기억해 두고, 다음부터는 묻지 않아요.
   암호는 선생님이 구글 시트 '설정' 시트 B6 칸에서 정하고 바꿀 수 있어요. */
(function () {
  var KEY = "class8_code_v1";
  function get() { try { return localStorage.getItem(KEY) || ""; } catch (e) { return ""; } }
  function set(v) { try { if (v) localStorage.setItem(KEY, v); else localStorage.removeItem(KEY); } catch (e) {} }
  var waiting = null;
  function ask(msg) {
    if (waiting) return waiting;
    waiting = new Promise(function (resolve) {
      var o = document.createElement("div");
      o.setAttribute("role", "dialog");
      o.setAttribute("aria-label", "학급 암호 입력");
      o.style.cssText = "position:fixed;inset:0;z-index:99999;background:rgba(30,26,22,.55);display:flex;align-items:center;justify-content:center;padding:20px";
      o.innerHTML =
        '<form style="background:#fffdf8;color:#2b2622;border-radius:16px;padding:24px 22px;max-width:340px;width:100%;box-shadow:0 12px 40px rgba(0,0,0,.25);font:inherit;text-align:center">' +
        '<div style="font-size:34px">🔒</div>' +
        '<b style="font-size:18px;display:block;margin:6px 0">학급 암호를 입력해 주세요</b>' +
        '<p style="margin:0 0 14px;font-size:14px;color:#7a6f66;line-height:1.6"></p>' +
        '<input inputmode="numeric" autocomplete="off" style="width:100%;box-sizing:border-box;font:inherit;font-size:20px;text-align:center;letter-spacing:.2em;padding:10px;border:2px solid #d9cfc2;border-radius:10px">' +
        '<button type="submit" style="margin-top:12px;width:100%;font:inherit;font-size:16px;padding:10px;border:0;border-radius:10px;background:#3d5a80;color:#fff;cursor:pointer">확인</button>' +
        '</form>';
      o.querySelector("p").textContent = msg || "선생님이 알려 주신 학급 암호예요. 한 번만 입력하면 이 기기에 기억돼요.";
      var f = o.querySelector("form"), inp = o.querySelector("input");
      f.addEventListener("submit", function (e) {
        e.preventDefault();
        var v = inp.value.trim();
        if (!v) { inp.focus(); return; }
        set(v); o.remove(); waiting = null; resolve(v);
      });
      document.body.appendChild(o);
      setTimeout(function () { inp.focus(); }, 50);
    });
    return waiting;
  }
  /* 서버가 needCode라고 답하면: 저장된 암호가 있었으면 틀린 것이니 지우고 다시 물어요 */
  function retry() {
    var had = !!get();
    set("");
    return ask(had ? "암호가 맞지 않아요. 다시 입력해 주세요." : "");
  }
  window.ClassCode = { get: get, set: set, ask: ask, retry: retry };
})();
