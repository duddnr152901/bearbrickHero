(function () {
  'use strict';

  // [BACKEND] 공유 설정 (카카오 키, OG 이미지)
  var CFG = {
    title: '베어브릭 히어로즈 X 피카플레이 PC방 혜택 이벤트',
    description: '히어로의 즐거움은 두 배! PICA PC방에서 베어브릭 히어로즈를 플레이하고 특별한 마일리지 보상을 받아보세요!',
    kakaoKey: 'd1c0c39f4dbac0062bf36527a3021357',
    ogImage: 'https://ics.mediaweb.co.kr/_event/20261218_bearbrick/assets/Thumbnail_1200x630.jpg'
  };

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var mqMo = window.matchMedia('(max-width: 768px)');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ===== 혜택 02 경품 이미지: 좌측 내용 높이에 맞춤 (최대 폭 40%) ===== */
  function initPrize() {
    var body = $('#m2Body'), side = $('#m2Side'), img = $('#m2Img');
    if (!body || !side || !img) return;
    var RATIO = 1254 / 993;
    function fit() {
      if (mqMo.matches) {
        side.style.width = ''; side.style.alignSelf = '';
        img.style.position = ''; img.style.height = '';
        return;
      }
      var h = body.offsetHeight, w = body.parentElement.clientWidth;
      var full = h * RATIO, cap = w * 0.4, capped = full > cap;
      side.style.width = Math.round(Math.min(full, cap)) + 'px';
      side.style.alignSelf = capped ? 'center' : 'stretch';
      img.style.position = capped ? 'static' : 'absolute';
      img.style.height = capped ? 'auto' : '100%';
    }
    if ('ResizeObserver' in window) {
      var ro = new ResizeObserver(fit);
      ro.observe(body); ro.observe(body.parentElement);
    } else {
      window.addEventListener('resize', fit);
    }
    fit();
  }

  /* ===== 공유 ===== */
  var modal = $('#shareModal'), closeBtn = $('#shareModalClose'), toastEl = $('#copyToast'), opener = null, toastTimer;

  function openShare(e) {
    opener = e && e.currentTarget;
    document.body.style.overflow = 'hidden';
    modal.classList.add('is-open');
    closeBtn.focus();
  }
  function closeShare() {
    document.body.style.overflow = '';
    modal.classList.remove('is-open');
    if (opener && opener.focus) opener.focus();
  }
  function toast(msg) {
    clearTimeout(toastTimer);
    toastEl.textContent = msg;
    toastEl.classList.add('is-show');
    toastTimer = setTimeout(function () { toastEl.classList.remove('is-show'); }, 2200);
  }
  function copy(text, msg) {
    var fb = function () {
      var ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); } catch (err) {}
      ta.remove(); toast(msg);
    };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(function () { toast(msg); }, fb);
    else fb();
  }
  function popup(url) {
    var w = 600, h = 600, l = (screen.width - w) / 2, t = (screen.height - h) / 2;
    window.open(url, 'share', 'width=' + w + ',height=' + h + ',left=' + l + ',top=' + t);
  }
  function share(type) {
    var url = location.href, u = encodeURIComponent(url), ti = encodeURIComponent(CFG.title);
    switch (type) {
      case 'kakao':
        var K = window.Kakao;
        if (K && CFG.kakaoKey) {
          if (!K.isInitialized()) K.init(CFG.kakaoKey);
          K.Share.sendDefault({
            objectType: 'feed',
            content: { title: CFG.title, description: CFG.description, imageUrl: CFG.ogImage, link: { mobileWebUrl: url, webUrl: url } },
            buttons: [{ title: '자세히 보기', link: { mobileWebUrl: url, webUrl: url } }]
          });
        } else copy(url, 'URL이 복사되었습니다. 카카오톡에 붙여넣어 주세요.');
        break;
      case 'facebook': popup('https://www.facebook.com/sharer/sharer.php?u=' + u); break;
      case 'twitter': popup('https://twitter.com/intent/tweet?url=' + u + '&text=' + ti); break;
      case 'naver': popup('https://share.naver.com/web/shareView?url=' + u + '&title=' + ti); break;
      case 'instagram': copy(url, 'URL이 복사되었습니다. 인스타그램에 붙여넣어 주세요.'); break;
      case 'copy': copy(url, '클립보드에 복사되었습니다.'); break;
    }
  }

  $$('.js-share-open').forEach(function (b) { b.addEventListener('click', openShare); });
  closeBtn.addEventListener('click', closeShare);
  modal.addEventListener('click', function (e) { if (e.target === modal) closeShare(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && modal.classList.contains('is-open')) closeShare(); });
  $$('[data-share]').forEach(function (b) { b.addEventListener('click', function () { share(b.getAttribute('data-share')); }); });

  $('#btnScrollTop').addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  });

  /* ===== [BACKEND] 외부 연동 API =====
   * window.setPcRoomToggleState(true|false)   PC방 접속 토글
   * window.EventState.setMissionsDone([1,2])  미션 완료 오버레이 표시
   */
  window.setPcRoomToggleState = function (v) {
    var t = $('#pcRoomToggle'); if (t) t.setAttribute('data-state', v ? 'on' : 'off');
  };
  var done = [];
  window.EventState = {
    setMissionsDone: function (arr) {
      done = (arr || []).map(Number);
      $$('.mission[data-mission]').forEach(function (m) {
        m.classList.toggle('is-done', done.indexOf(Number(m.getAttribute('data-mission'))) > -1);
      });
    },
    getMissionsDone: function () { return done.slice(); }
  };

  /* ===== KV: 이미지 로드·레이아웃이 끝난 뒤 페이드인 ===== */
  function initKv() {
    var vis = $('.kv__visual');
    if (!vis) return;
    var shown = false;
    function show() {
      if (shown) return;
      shown = true;
      requestAnimationFrame(function () { requestAnimationFrame(function () {
        vis.classList.add('is-ready');
        setTimeout(function () { vis.classList.add('is-eyes'); }, 1200); // KV 페이드(0.8초)가 끝난 뒤 눈 효과 표시
      }); });
    }
    if (document.readyState === 'complete') show();
    else window.addEventListener('load', show);
    setTimeout(show, 4000); // 로드가 늦어도 4초 뒤엔 표시
  }

  initKv();
  initPrize();
})();
