/* ═══════════════════════════════════════════════════════════════
   THEDEVSCHRONICLE — Editorial Desk
   Extended with:
     • Inline image toolbar button (`![alt](url)`)
     • Cover image URL (online source) in addition to upload
     • Download report as high‑quality PNG image (html2canvas)
   ═══════════════════════════════════════════════════════════════ */
(function(){
'use strict';

var NM = window.matchMedia('(prefers-reduced-motion:reduce)').matches;
var MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
var DRAFT_KEY = 'tdc-draft';

/* ── State ── */
var state = {
    dirty: false,
    imageData: null,        // data URL or external URL
    imageName: null,        // filename or 'online'
    imageSource: 'local',   // 'local' | 'url'
    publishing: false
};

/* ── DOM refs ── */
var $ = function(id){ return document.getElementById(id); };
var fTitle     = $('f-title'),
    fSummary   = $('f-summary'),
    fCat       = $('f-cat'),
    fEdition   = $('f-edition'),
    fAuthor    = $('f-author'),
    fReadtime  = $('f-readtime'),
    fContent   = $('f-content'),
    fImg       = $('f-img'),
    fCoverUrl  = $('f-cover-url'),
    imgZone    = $('img-zone'),
    imgPh      = $('img-ph'),
    imgPv      = $('img-pv'),
    imgPvSrc   = $('img-pv-src'),
    imgRm      = $('img-rm');
var btnDraft    = $('btn-draft'),
    btnDownload = $('btn-download'),
    btnPublish  = $('btn-publish');
var cTitle      = $('c-title'),
    cSummary    = $('c-summary'),
    cWords      = $('c-words');
var vTitle      = $('v-title'),
    vSummary    = $('v-summary'),
    vCat        = $('v-cat'),
    vEdition    = $('v-edition'),
    vContent    = $('v-content'),
    vReadtime   = $('v-readtime');
var pvEmpty     = $('pv-empty'),
    pvContent   = $('pv-content'),
    pvCat       = $('pv-cat'),
    pvTitle     = $('pv-title'),
    pvAuthor    = $('pv-author'),
    pvReadtime  = $('pv-readtime'),
    pvDate      = $('pv-date'),
    pvImgWrap   = $('pv-img-wrap'),
    pvImg       = $('pv-img'),
    pvSummary   = $('pv-summary'),
    pvBody      = $('pv-body');
var saveStatus  = $('save-status'),
    saveStatusM = $('save-status-m'),
    notif       = $('notif'),
    notifText   = $('notif-text');

/* ── Theme ── */
var html = document.documentElement;
var thBtn = $('th-btn');
function setTh(t) {
    if (t === 'dark') { html.classList.add('dark'); html.classList.remove('light'); }
    else { html.classList.remove('dark'); html.classList.add('light'); }
    localStorage.setItem('tdc-theme', t);
    var ov = $('ov'); if (ov && ov.style.opacity !== '0') ov.style.background = t === 'dark' ? '#090908' : '#f6f3ec';
}
if (thBtn) thBtn.addEventListener('click', function() { setTh(html.classList.contains('dark') ? 'light' : 'dark'); });

/* ── Date ── */
var hdDate = $('hd-date');
if (hdDate) hdDate.textContent = new Date().toLocaleDateString('en-US', { weekday:'long', year:'numeric', month:'long', day:'numeric' });

/* ── Overlay ── */
function initOv() {
    if (NM) { var o = $('ov'); if (o) o.style.display = 'none'; return; }
    var o = $('ov'); if (!o) return;
    requestAnimationFrame(function() { requestAnimationFrame(function() { o.style.opacity = '0'; }); });
    o.addEventListener('transitionend', function handler() { o.style.display = 'none'; o.removeEventListener('transitionend', handler); });
}

/* ── Build Editions ── */
function buildEditions() {
    var sel = fEdition; if (!sel) return;
    var now = new Date();
    for (var i = 0; i < 8; i++) {
        var d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        var num = (d.getFullYear() - 2025) * 12 + d.getMonth() + 1;
        var val = String(Math.max(1, num)).padStart(3, '0');
        var label = 'Issue #' + val + ' \u2014 ' + MONTHS[d.getMonth()] + ' ' + d.getFullYear();
        var opt = document.createElement('option');
        opt.value = val; opt.textContent = label;
        if (i === 0) opt.selected = true;
        sel.appendChild(opt);
    }
}

/* ── Image Upload (local) ── */
imgZone.addEventListener('click', function(e) {
    if (e.target === imgRm || e.target.closest('#img-rm')) return;
    fImg.click();
});
fImg.addEventListener('change', function() {
    var file = this.files && this.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { showNotif('Image must be under 5MB'); return; }
    state.imageName = file.name;
    state.imageSource = 'local';
    var reader = new FileReader();
    reader.onload = function(e) {
        state.imageData = e.target.result;
        imgPvSrc.src = e.target.result;
        imgPh.classList.add('hidden');
        imgPv.classList.remove('hidden');
        fCoverUrl.value = '';  // clear URL if local image chosen
        state.dirty = true;
        updatePreview();
    };
    reader.readAsDataURL(file);
});
imgRm.addEventListener('click', function(e) {
    e.stopPropagation();
    state.imageData = null; state.imageName = null; state.imageSource = 'local';
    fImg.value = '';
    fCoverUrl.value = '';
    imgPh.classList.remove('hidden');
    imgPv.classList.add('hidden');
    state.dirty = true;
    updatePreview();
});

/* ── Cover URL handler ── */
fCoverUrl.addEventListener('input', function() {
    var url = this.value.trim();
    if (url && /^https?:\/\/.+/.test(url)) {
        state.imageData = url;
        state.imageName = 'cover-online';
        state.imageSource = 'url';
        fImg.value = '';
        imgPvSrc.src = url;
        imgPh.classList.add('hidden');
        imgPv.classList.remove('hidden');
        state.dirty = true;
        updatePreview();
    } else if (!url) {
        if (state.imageSource === 'url') {
            state.imageData = null;
            state.imageName = null;
            state.imageSource = 'local';
            imgPh.classList.remove('hidden');
            imgPv.classList.add('hidden');
            state.dirty = true;
            updatePreview();
        }
    }
});

/* ── Toolbar ── */
var tbBtns = document.querySelectorAll('[data-tb]');
for (var i = 0; i < tbBtns.length; i++) {
    tbBtns[i].addEventListener('click', function() {
        var type = this.dataset.tb;
        var ta = fContent; if (!ta) return;
        var s = ta.selectionStart, e = ta.selectionEnd, sel = ta.value.substring(s, e);
        var before = '', after = '';

        if (type === 'image') {
            var alt = sel || 'image';
            var url = prompt('Enter image URL:');
            if (url) {
                var mdImg = '![' + alt + '](' + url + ')';
                ta.setRangeText(mdImg, s, e, 'end');
                ta.focus();
                ta.dispatchEvent(new Event('input'));
            }
            return;
        }

        switch (type) {
            case 'h2': before = '## '; after = ''; break;
            case 'quote': before = '> '; after = ''; break;
            case 'code': before = '```\n'; after = '\n```'; break;
            case 'bold': before = '**'; after = '**'; break;
            case 'italic': before = '*'; after = '*'; break;
            case 'inline': before = '`'; after = '`'; break;
        }
        var txt = sel || 'text';
        var rep = before + txt + after;
        ta.value = ta.value.substring(0, s) + rep + ta.value.substring(e);
        if (sel) {
            ta.selectionStart = s + before.length;
            ta.selectionEnd = s + before.length + sel.length;
        } else {
            ta.selectionStart = s + before.length;
            ta.selectionEnd = s + before.length + txt.length;
        }
        ta.focus();
        ta.dispatchEvent(new Event('input'));
    });
}

fContent.addEventListener('keydown', function(e) {
    if (e.key === 'Tab') {
        e.preventDefault();
        var s = this.selectionStart;
        this.value = this.value.substring(0, s) + '    ' + this.value.substring(this.selectionEnd);
        this.selectionStart = this.selectionEnd = s + 4;
        this.dispatchEvent(new Event('input'));
    }
});

/* ── Content Parsing ── */
function escHtml(s) { return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
function parseInline(s) {
    return s
        .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.+?)\*/g, '<em>$1</em>')
        .replace(/`(.+?)`/g, '<span class="pv-code">$1</span>');
}
function parseContent(md, cls) {
    if (!md || !md.trim()) return '';
    var lines = md.split('\n'), h = '', inCode = false, codeBuf = '';
    for (var i = 0; i < lines.length; i++) {
        var line = lines[i];
        if (line.trim() === '```') {
            if (inCode) {
                h += '<pre class="' + cls + '-pre"><code>' + escHtml(codeBuf.trim()) + '</code></pre>';
                codeBuf = ''; inCode = false;
            } else { inCode = true; }
            continue;
        }
        if (inCode) { codeBuf += line + '\n'; continue; }

        // image: ![alt](url)
        var imgMatch = line.trim().match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
        if (imgMatch) {
            var alt = imgMatch[1] || '';
            var src = imgMatch[2];
            h += '<img class="' + cls + '-img" src="' + escHtml(src) + '" alt="' + escHtml(alt) + '">';
            continue;
        }

        if (line.startsWith('## ')) {
            h += '<h2 class="' + cls + '-h2">' + parseInline(line.substring(3).trim()) + '</h2>';
        } else if (line.startsWith('> ')) {
            h += '<div class="' + cls + '-bq">' + parseInline(line.substring(2).trim()) + '</div>';
        } else if (line.trim() === '') {
            // paragraph separator
        } else {
            h += '<p class="' + cls + '-p">' + parseInline(line) + '</p>';
        }
    }
    return h;
}

/* ── Live Preview ── */
var pvTimeout;
function schedulePreview() { clearTimeout(pvTimeout); pvTimeout = setTimeout(updatePreview, 180); }
function updatePreview() {
    var title = fTitle.value.trim();
    var summary = fSummary.value.trim();
    var content = fContent.value.trim();
    var cat = fCat.value;
    var author = fAuthor.value.trim() || 'thedevschronicle';
    var readtime = fReadtime.value.trim();

    if (!title && !summary && !content && !state.imageData) {
        pvEmpty.classList.remove('hidden');
        pvContent.classList.add('hidden');
        return;
    }
    pvEmpty.classList.add('hidden');
    pvContent.classList.remove('hidden');

    var catMap = { ai:'Artificial Intelligence', web:'Web Development', startups:'Startups', developers:'Developer Culture', security:'Security', programming:'Programming' };
    pvCat.textContent = catMap[cat] || '';
    pvCat.style.display = cat ? 'inline-block' : 'none';
    pvTitle.textContent = title || 'Untitled';
    pvAuthor.textContent = author;
    pvReadtime.textContent = readtime || '';
    pvReadtime.style.display = readtime ? '' : 'none';
    pvDate.textContent = new Date().toLocaleDateString('en-US', { month:'long', day:'numeric', year:'numeric' });

    if (state.imageData) { pvImg.src = state.imageData; pvImgWrap.classList.remove('hidden'); }
    else { pvImgWrap.classList.add('hidden'); }

    pvSummary.textContent = summary;
    pvSummary.style.display = summary ? '' : 'none';
    pvBody.innerHTML = parseContent(content, 'pv') || '<p class="pv-p" style="opacity:.3;font-style:italic">Article body will appear here...</p>';
}

/* ── Counters ── */
function updateCounters() {
    cTitle.textContent = fTitle.value.length + ' / 200';
    cSummary.textContent = fSummary.value.length + ' / 400';
    var words = fContent.value.trim() ? fContent.value.trim().split(/\s+/).length : 0;
    cWords.textContent = words + ' word' + (words !== 1 ? 's' : '');
}

/* ── Validation ── */
function validate() {
    var ok = true;
    if (fTitle.value.trim().length < 10) { vTitle.classList.add('show'); ok = false; } else vTitle.classList.remove('show');
    if (fSummary.value.trim().length < 20) { vSummary.classList.add('show'); ok = false; } else vSummary.classList.remove('show');
    if (!fCat.value) { vCat.classList.add('show'); ok = false; } else vCat.classList.remove('show');
    if (!fEdition.value) { vEdition.classList.add('show'); ok = false; } else vEdition.classList.remove('show');
    if (!fReadtime.value.trim()) { vReadtime.classList.add('show'); ok = false; } else vReadtime.classList.remove('show');
    if (fContent.value.trim().length < 50) { vContent.classList.add('show'); ok = false; } else vContent.classList.remove('show');
    return ok;
}
function clearValidation() {
    var vs = [vTitle, vSummary, vCat, vEdition, vContent, vReadtime];
    for (var i = 0; i < vs.length; i++) vs[i].classList.remove('show');
}

/* ── Collect data ── */
function collectData(status) {
    return {
        title: fTitle.value.trim(),
        summary: fSummary.value.trim(),
        content: fContent.value.trim(),
        category: fCat.value,
        author: fAuthor.value.trim() || 'thedevschronicle',
        edition_id: fEdition.value,
        image_url: state.imageData || null,
        reading_time: fReadtime.value.trim(),
        status: status,
        created_at: new Date().toISOString()
    };
}

/* ── Draft persistence ── */
function saveDraftLocal() {
    var data = collectData('draft');
    data._imageName = state.imageName;
    data._imageSource = state.imageSource;
    localStorage.setItem(DRAFT_KEY, JSON.stringify(data));
}
function loadDraftLocal() {
    try { var raw = localStorage.getItem(DRAFT_KEY); if (!raw) return null; return JSON.parse(raw); }
    catch (e) { return null; }
}
function restoreDraft(d) {
    if (!d) return;
    if (d.title) fTitle.value = d.title;
    if (d.summary) fSummary.value = d.summary;
    if (d.category) fCat.value = d.category;
    if (d.edition_id) fEdition.value = d.edition_id;
    if (d.author) fAuthor.value = d.author;
    if (d.reading_time) fReadtime.value = d.reading_time;
    if (d.content) fContent.value = d.content;
    if (d.image_url) {
        state.imageData = d.image_url;
        state.imageName = d._imageName || null;
        state.imageSource = d._imageSource || 'local';
        imgPvSrc.src = d.image_url;
        imgPh.classList.add('hidden');
        imgPv.classList.remove('hidden');
        if (state.imageSource === 'url' && d._imageName) {
            fCoverUrl.value = d.image_url;
        }
    }
    updateCounters();
    updatePreview();
}
function clearDraftLocal() { localStorage.removeItem(DRAFT_KEY); }

/* ── Status & notifications ── */
function setStatus(txt) { if (saveStatus) saveStatus.textContent = txt; if (saveStatusM) saveStatusM.textContent = txt; }
var notifTimer;
function showNotif(msg) {
    notifText.textContent = msg;
    notif.classList.add('show');
    clearTimeout(notifTimer);
    notifTimer = setTimeout(function() { notif.classList.remove('show'); }, 3000);
}

/* ── Auto‑save ── */
setInterval(function() {
    if (state.dirty && !state.publishing) {
        setStatus('Saving...');
        saveDraftLocal();
        setTimeout(function() { setStatus('All changes saved'); state.dirty = false; }, 400);
    }
}, 6000);

/* ── Input listeners ── */
var allInputs = [fTitle, fSummary, fAuthor, fReadtime, fContent];
for (var i = 0; i < allInputs.length; i++) {
    allInputs[i].addEventListener('input', function() {
        state.dirty = true; setStatus('Unsaved changes'); updateCounters(); schedulePreview();
    });
}
fCat.addEventListener('change', function() { if (this.value) vCat.classList.remove('show'); state.dirty = true; schedulePreview(); });
fEdition.addEventListener('change', function() { if (this.value) vEdition.classList.remove('show'); state.dirty = true; });

fTitle.addEventListener('input', function() { if (this.value.trim().length >= 10) vTitle.classList.remove('show'); });
fSummary.addEventListener('input', function() { if (this.value.trim().length >= 20) vSummary.classList.remove('show'); });
fReadtime.addEventListener('input', function() { if (this.value.trim()) vReadtime.classList.remove('show'); });
fContent.addEventListener('input', function() { if (this.value.trim().length >= 50) vContent.classList.remove('show'); });

/* ══════════════════════════════════════════════
   REPORT GENERATION (HTML → PNG)
   ══════════════════════════════════════════════ */
function escAttr(s) { return s.replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
function escHtmlR(s) { return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }

function parseReportInline(s) {
    return s.replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>').replace(/\*(.+?)\*/g,'<em>$1</em>').replace(/`(.+?)`/g,'<code>$1</code>');
}

function parseReportBody(md) {
    if (!md || !md.trim()) return '';
    var lines = md.split('\n'), h = '', inCode = false, codeBuf = '';
    for (var i = 0; i < lines.length; i++) {
        var line = lines[i];
        if (line.trim() === '```') {
            if (inCode) {
                h += '<pre class="r-code-block"><code>' + escHtmlR(codeBuf.trim()) + '</code></pre>';
                codeBuf = ''; inCode = false;
            } else { inCode = true; }
            continue;
        }
        if (inCode) { codeBuf += line + '\n'; continue; }

        var imgMatch = line.trim().match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
        if (imgMatch) {
            var alt = imgMatch[1] || '';
            var src = imgMatch[2];
            h += '<figure class="r-figure"><img class="r-img-inline" src="' + escHtmlR(src) + '" alt="' + escHtmlR(alt) + '"></figure>';
            continue;
        }

        if (line.startsWith('## ')) {
            h += '<h2 class="r-heading">' + parseReportInline(line.substring(3).trim()) + '</h2>';
        } else if (line.startsWith('> ')) {
            h += '<blockquote class="r-quote">' + parseReportInline(line.substring(2).trim()) + '</blockquote>';
        } else if (line.trim() === '') {
            /* paragraph break */
        } else {
            h += '<p class="r-para">' + parseReportInline(line) + '</p>';
        }
    }
    return h;
}

function generateReportHTML() {
    var data = collectData('report');
    var catMap = { ai:'Artificial Intelligence', web:'Web Development', startups:'Startups', developers:'Developer Culture', security:'Security', programming:'Programming' };
    var catLabel = catMap[data.category] || 'Technology';
    var now = new Date();
    var dateStr = now.toLocaleDateString('en-US', { weekday:'long', year:'numeric', month:'long', day:'numeric' });
    var editionLabel = 'Issue #' + data.edition_id;
    var bodyHtml = parseReportBody(data.content);
    var imgHtml = '';
    if (data.image_url) {
        imgHtml = '<div class="r-img-wrap"><img class="r-img" src="' + data.image_url + '" alt="' + escAttr(data.title) + '"></div>';
    }
    var summaryHtml = data.summary ? '<p class="r-summary">' + escHtmlR(data.summary) + '</p>' : '';
    var wordCount = data.content.trim() ? data.content.trim().split(/\s+/).length : 0;

    return '<!DOCTYPE html>' +
'<html lang="en">' +
'<head>' +
'<meta charset="UTF-8">' +
'<meta name="viewport" content="width=device-width, initial-scale=1.0">' +
'<title>' + escAttr(data.title) + ' — THEDEVSCHRONICLE</title>' +
'<link rel="preconnect" href="https://fonts.googleapis.com">' +
'<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>' +
'<link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,600;0,700;0,800;0,900;1,400;1,600&family=Lora:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Inter:wght@300;400;500;600&display=swap" rel="stylesheet">' +
'<style>' +
'*,*::before,*::after{margin:0;padding:0;box-sizing:border-box}' +
'html{-webkit-print-color-adjust:exact;print-color-adjust:exact}' +
'body{background:#f6f3ec;color:#111;font-family:"Lora",Georgia,serif;font-size:17px;line-height:1.75;-webkit-font-smoothing:antialiased}' +
'.r-masthead{text-align:center;padding:48px 24px 0;max-width:780px;margin:0 auto}' +
'.r-logo{font-family:"Playfair Display",serif;font-size:clamp(28px,5vw,42px);font-weight:800;letter-spacing:.09em;line-height:1}' +
'.r-subtitle{font-family:"Inter",sans-serif;font-size:9px;letter-spacing:.38em;text-transform:uppercase;color:#8a8580;margin-top:8px}' +
'.r-top-bar{display:flex;justify-content:space-between;align-items:center;padding:12px 24px;max-width:780px;margin:16px auto 0;border-top:1px solid #d5d0c6;border-bottom:1px solid #d5d0c6;font-family:"Inter",sans-serif;font-size:9px;letter-spacing:.18em;text-transform:uppercase;color:#8a8580}' +
'.r-article{max-width:640px;margin:0 auto;padding:40px 24px 60px}' +
'.r-cat{display:inline-block;font-family:"Inter",sans-serif;font-size:9px;letter-spacing:.3em;text-transform:uppercase;color:#8a8580;border:1px solid #d5d0c6;padding:5px 12px;margin-bottom:24px}' +
'.r-title{font-family:"Playfair Display",serif;font-size:clamp(26px,4.5vw,38px);font-weight:700;line-height:1.12;letter-spacing:-.01em;margin-bottom:20px}' +
'.r-meta{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;font-family:"Inter",sans-serif;font-size:11px;color:#8a8580;margin-bottom:28px;padding-bottom:28px;border-bottom:1px solid #d5d0c6}' +
'.r-meta-author{font-weight:500;color:#111}' +
'.r-dot{width:3px;height:3px;border-radius:50%;background:#ccc6bb}' +
'.r-summary{font-size:16px;line-height:1.8;color:rgba(17,17,17,.6);margin-bottom:32px;padding-bottom:32px;border-bottom:1px solid #e8e3da}' +
'.r-img-wrap{margin:0 0 36px;overflow:hidden}' +
'.r-img{width:100%;height:auto;display:block;filter:grayscale(100%) contrast(1.05)}' +
'.r-img-inline{max-width:100%;height:auto;display:block;margin:24px 0;filter:grayscale(100%) contrast(1.05)}' +
'.r-para{margin-bottom:18px;font-size:17px;line-height:1.85;color:rgba(17,17,17,.78)}' +
'.r-para:first-of-type::first-letter{float:left;font-family:"Playfair Display",serif;font-size:3.8em;font-weight:700;line-height:.78;margin:4px 8px 0 0}' +
'.r-heading{font-family:"Playfair Display",serif;font-size:24px;font-weight:700;line-height:1.2;margin:36px 0 16px;letter-spacing:-.01em}' +
'.r-quote{border-left:2px solid #111;padding-left:20px;margin:32px 0;font-family:"Playfair Display",serif;font-size:20px;font-style:italic;line-height:1.6;color:rgba(17,17,17,.7)}' +
'.r-code-block{background:#eee9df;padding:20px 24px;margin:28px 0;overflow-x:auto;font-family:"Courier New",Courier,monospace;font-size:13px;line-height:1.65;color:#333}' +
'.r-para code{font-family:"Courier New",Courier,monospace;font-size:14px;padding:1px 5px;background:#eee9df}' +
'.r-footer{max-width:780px;margin:0 auto;padding:24px;border-top:1px solid #d5d0c6;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;font-family:"Inter",sans-serif;font-size:9px;letter-spacing:.15em;text-transform:uppercase;color:#8a8580}' +
'.r-footer-logo{font-family:"Playfair Display",serif;font-weight:700;font-size:12px;letter-spacing:.1em;color:#111}' +
'.r-badge{text-align:center;padding:20px 24px 0;font-family:"Inter",sans-serif;font-size:8px;letter-spacing:.2em;text-transform:uppercase;color:#bbb6ad}' +
'@media print{body{background:#fff;font-size:16px}.r-masthead{padding-top:32px}.r-article{padding-top:28px;padding-bottom:40px}.r-img{filter:grayscale(100%) contrast(1.1)}.r-footer{margin-bottom:0}.r-badge{display:none}@page{margin:2cm 2.5cm;size:A4}}' +
'@media screen and (max-width:640px){.r-masthead{padding:32px 20px 0}.r-top-bar{padding:10px 20px;font-size:8px}.r-article{padding:28px 20px 48px}.r-title{margin-bottom:16px}.r-meta{margin-bottom:20px;padding-bottom:20px;gap:6px 10px;font-size:10px}.r-summary{font-size:15px;margin-bottom:24px;padding-bottom:24px}.r-para{font-size:16px;line-height:1.8}.r-para:first-of-type::first-letter{font-size:3.2em}.r-heading{font-size:21px;margin:28px 0 14px}.r-quote{font-size:18px;padding-left:16px;margin:24px 0}.r-code-block{font-size:12px;padding:16px}.r-footer{padding:20px;flex-direction:column;align-items:flex-start;gap:6px}}' +
'</style>' +
'</head>' +
'<body>' +
'<header class="r-masthead">' +
'<div class="r-logo">THEDEVSCHRONICLE</div>' +
'<div class="r-subtitle">The Daily Chronicle of Technology, Developers &amp; Innovation</div>' +
'</header>' +
'<div class="r-top-bar"><span>' + dateStr + '</span><span>' + editionLabel + '</span></div>' +
'<article class="r-article">' +
'<span class="r-cat">' + escHtmlR(catLabel) + '</span>' +
'<h1 class="r-title">' + escHtmlR(data.title) + '</h1>' +
'<div class="r-meta">' +
'<span class="r-meta-author">' + escHtmlR(data.author) + '</span>' +
'<span class="r-dot"></span>' +
'<span>' + escHtmlR(data.reading_time) + '</span>' +
'<span class="r-dot"></span>' +
'<span>' + dateStr + '</span>' +
'</div>' +
summaryHtml +
imgHtml +
'<div>' + bodyHtml + '</div>' +
'</article>' +
'<div class="r-footer">' +
'<span class="r-footer-logo">THEDEVSCHRONICLE</span>' +
'<span>' + wordCount + ' words</span>' +
'<span>Internal Report</span>' +
'</div>' +
'<div class="r-badge">This document is an internal editorial report. Not for public distribution.</div>' +
'</body></html>';
}

async function downloadAsImage() {
    if (fTitle.value.trim().length < 3) {
        vTitle.classList.add('show'); fTitle.focus();
        showNotif('Add a title before downloading the report');
        return;
    }
    clearValidation();
    setStatus('Rendering image...');
    btnDownload.textContent = 'RENDERING...';
    btnDownload.style.opacity = '0.6';
    btnDownload.style.pointerEvents = 'none';

    try {
        var reportHTML = generateReportHTML();
        var iframe = document.createElement('iframe');
        iframe.style.position = 'fixed';
        iframe.style.left = '-9999px';
        iframe.style.top = '0';
        iframe.style.width = '1200px';
        iframe.style.height = 'auto';
        iframe.srcdoc = reportHTML;
        document.body.appendChild(iframe);

        await new Promise(function(resolve, reject) {
            iframe.onload = function() {
                var iframeDoc = iframe.contentDocument || iframe.contentWindow.document;
                if (iframeDoc.fonts && iframeDoc.fonts.ready) {
                    iframeDoc.fonts.ready.then(function() { setTimeout(resolve, 800); }).catch(reject);
                } else { setTimeout(resolve, 1500); }
            };
            iframe.onerror = reject;
        });

        var iframeDoc = iframe.contentDocument || iframe.contentWindow.document;
        var body = iframeDoc.body;
        var canvas = await html2canvas(body, {
            scale: 2,
            useCORS: true,
            allowTaint: false,
            backgroundColor: '#f6f3ec',
            windowWidth: 1200,
            windowHeight: body.scrollHeight,
            logging: false
        });

        canvas.toBlob(function(blob) {
            var url = URL.createObjectURL(blob);
            var slug = fTitle.value.trim().toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').substring(0,60);
            var a = document.createElement('a');
            a.href = url;
            a.download = 'tdc-report-' + slug + '.png';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            setStatus('Report downloaded');
            showNotif('High-quality image report saved');
        }, 'image/png', 1.0);

        document.body.removeChild(iframe);
    } catch (e) {
        console.error(e);
        showNotif('Failed to generate image. Check console.');
    } finally {
        btnDownload.textContent = 'Download Report';
        btnDownload.style.opacity = '';
        btnDownload.style.pointerEvents = '';
        setStatus('Ready');
    }
}

if (btnDownload) btnDownload.addEventListener('click', downloadAsImage);

/* ── Save Draft ── */
btnDraft.addEventListener('click', function() {
    if (fTitle.value.trim().length < 3) { vTitle.classList.add('show'); fTitle.focus(); return; }
    clearValidation();
    setStatus('Saving draft...');
    saveDraftLocal();
    state.dirty = false;
    setTimeout(function() { setStatus('Draft saved'); showNotif('Draft saved successfully'); }, 400);
});

/* ── Publish ── */
btnPublish.addEventListener('click', function() {
    if (state.publishing) return;
    if (!validate()) return;
    state.publishing = true;
    btnPublish.textContent = 'PUBLISHING...';
    btnPublish.style.opacity = '.5';
    btnPublish.style.pointerEvents = 'none';
    setStatus('Publishing...');
    clearDraftLocal();
    var data = collectData('published');
    console.log('[THEDEVSCHRONICLE] Article to publish:', data);
    // Insert Supabase / backend call here
    setTimeout(function() {
        state.publishing = false;
        btnPublish.textContent = 'PUBLISH ARTICLE';
        btnPublish.style.opacity = '';
        btnPublish.style.pointerEvents = '';
        setStatus('Published');
        showNotif('Article published successfully');
        resetForm();
    }, 1500);
});

/* ── Reset Form ── */
function resetForm() {
    fTitle.value = ''; fSummary.value = ''; fCat.value = ''; fEdition.selectedIndex = 1;
    fAuthor.value = 'thedevschronicle'; fReadtime.value = ''; fContent.value = '';
    state.imageData = null; state.imageName = null; state.imageSource = 'local'; fImg.value = ''; fCoverUrl.value = '';
    imgPh.classList.remove('hidden'); imgPv.classList.add('hidden');
    state.dirty = false;
    clearValidation(); updateCounters(); updatePreview();
    setStatus('Ready');
}

/* ── Beforeunload ── */
window.addEventListener('beforeunload', function(e) {
    if (state.dirty) { e.preventDefault(); e.returnValue = ''; }
});

/* ── Init ── */
function init() {
    initOv();
    buildEditions();
    var draft = loadDraftLocal();
    if (draft) {
        restoreDraft(draft);
        setStatus('Draft restored');
        showNotif('Previous draft restored');
    } else {
        updateCounters();
    }
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();

})();