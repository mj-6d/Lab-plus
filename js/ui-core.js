// 1. المظهر المعدني العاكس + النوافذ الزجاجية الحديثة
(function initModernMetallicUI() {
    const css = `
        html, body {
            background: linear-gradient(135deg, #cbd5e1 0%, #f8fafc 28%, #94a3b8 52%, #e2e8f0 78%, #cbd5e1 100%) !important;
            background-attachment: fixed !important;
        }
        header, #sidebar, aside {
            background: linear-gradient(180deg, #ffffff 0%, #e2e8f0 48%, #cbd5e1 52%, #f1f5f9 100%) !important;
            border-color: #94a3b8 !important;
            box-shadow: 0 6px 18px rgba(15, 23, 42, 0.14), inset 0 1px 0 #ffffff !important;
        }
        button[onclick] {
            position: relative !important;
            overflow: hidden !important;
            border: 1px solid rgba(255, 255, 255, 0.7) !important;
            border-bottom: 3px solid rgba(15, 23, 42, 0.45) !important;
            box-shadow: 0 8px 16px rgba(15, 23, 42, 0.22), inset 0 2px 2px rgba(255, 255, 255, 0.75), inset 0 -3px 6px rgba(0, 0, 0, 0.35) !important;
            transition: transform 0.2s ease, box-shadow 0.2s ease !important;
        }
        button[onclick]::before {
            content: '' !important;
            position: absolute !important;
            inset: 0 !important;
            background: linear-gradient(135deg, rgba(255, 255, 255, 0.52) 0%, rgba(255, 255, 255, 0.15) 35%, rgba(0, 0, 0, 0.22) 50%, rgba(255, 255, 255, 0.32) 72%, rgba(255, 255, 255, 0.05) 100%) !important;
            pointer-events: none !important;
            z-index: 1 !important;
        }
        button[onclick] > * { position: relative !important; z-index: 2 !important; text-shadow: 0 1px 2px rgba(0, 0, 0, 0.3) !important; }
        .bg-white, input[type="text"], input[type="search"] {
            background: linear-gradient(145deg, #ffffff 0%, #e2e8f0 50%, #f8fafc 100%) !important;
            border: 1.5px solid #94a3b8 !important;
            box-shadow: 0 5px 12px rgba(15, 23, 42, 0.1), inset 0 1px 0 #ffffff !important;
        }
        .fixed.inset-0, [id$="-modal"], div[style*="position:fixed"][style*="inset:0"] {
            backdrop-filter: blur(7px) !important;
            -webkit-backdrop-filter: blur(7px) !important;
            background: rgba(15, 23, 42, 0.58) !important;
        }
        .fixed.inset-0 > div, [id$="-modal"] > div, div[style*="position:fixed"][style*="inset:0"] > div {
            border-radius: 22px !important;
            border: 1.5px solid rgba(255, 255, 255, 0.85) !important;
            box-shadow: 0 25px 50px -12px rgba(15, 23, 42, 0.38), inset 0 1px 0 #ffffff !important;
            overflow: hidden !important;
        }
        [id$="-modal"] input:not([type="checkbox"]):not([type="color"]),
        [id$="-modal"] select,
        div[style*="position:fixed"][style*="inset:0"] input:not([type="checkbox"]):not([type="color"]),
        div[style*="position:fixed"][style*="inset:0"] select {
            height: 40px !important;
            border-radius: 12px !important;
            border: 1.5px solid #cbd5e1 !important;
            background: #f8fafc !important;
            padding: 0 12px !important;
            font-size: 13px !important;
            font-weight: 600 !important;
        }
        label:has(input[type="checkbox"]:checked) {
            background: linear-gradient(135deg, #f0fdfa 0%, #ccfbf1 100%) !important;
            border-color: #0d9488 !important;
            color: #0f766e !important;
        }
    `;
    const st = document.createElement('style');
    st.id = 'labplus-ui-core-css';
    st.textContent = css;
    document.head.appendChild(st);
})();

// 2. التحكم الموحد بالقائمة الجانبية في كافة مقاسات الشاشة
function setupCleanSidebar() {
    const sb = document.getElementById('sidebar') || document.querySelector('aside');
    if (!sb || sb.dataset.ready) return;
    sb.dataset.ready = '1';
    sb.style.cssText += ';position:fixed;top:0;right:0;height:100vh;z-index:99980;transition:transform 0.3s ease;transform:translateX(100%);';
    sb.dataset.isOpen = '0';

    const btn = document.createElement('button');
    btn.id = 'custom-menu-toggle';
    btn.innerHTML = '☰ القائمة';
    btn.style.cssText = 'position:fixed;top:10px;right:12px;z-index:99990;background:linear-gradient(135deg,#0f766e,#115e59);color:#fff;border:1.5px solid rgba(255,255,255,0.7);border-radius:12px;padding:7px 14px;font-size:13px;font-weight:800;box-shadow:0 4px 12px rgba(15,23,42,0.25);cursor:pointer;';
    btn.onclick = () => {
        const open = sb.dataset.isOpen === '1';
        sb.style.transform = open ? 'translateX(100%)' : 'translateX(0)';
        if (!open) sb.classList.remove('translate-x-full');
        sb.dataset.isOpen = open ? '0' : '1';
        btn.innerHTML = open ? '☰ القائمة' : '✕ إغلاق';
    };
    document.body.appendChild(btn);

    sb.querySelectorAll('a, button').forEach(el => {
        el.addEventListener('click', () => {
            sb.style.transform = 'translateX(100%)';
            sb.dataset.isOpen = '0';
            btn.innerHTML = '☰ القائمة';
        });
    });
}

// 3. محرك الأيقونات العصرية الخفيف (يعمل عند تغير الشاشة فقط بدلاً من التكرار المستمر)
const emojiToLucide = { '🗂️':'folder-heart','📊':'bar-chart-3','⚙️':'settings','📅':'calendar-check','⏱️':'timer','🏷️':'scan-barcode','💬':'message-circle','🩺':'stethoscope','🧠':'brain-circuit','🖨️':'printer','👁️':'eye','🗑️':'trash-2','☁️':'cloud','🔍':'search','💰':'wallet','📈':'trending-up','🧾':'receipt','✅':'check-circle-2','⚠️':'alert-triangle','👤':'user-round' };
function upgradeIconsOnce(root = document.body) {
    if (!root) return;
    const keys = Object.keys(emojiToLucide);
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null, false);
    const targets = [];
    let n;
    while ((n = walker.nextNode())) {
        if (n.parentElement && !['SCRIPT','STYLE','TEXTAREA','INPUT'].includes(n.parentElement.tagName) && keys.some(k => n.nodeValue.includes(k))) targets.push(n);
    }
    targets.forEach(t => {
        let html = t.nodeValue;
        keys.forEach(k => { if (html.includes(k)) html = html.split(k).join(`<i data-lucide="${emojiToLucide[k]}" style="width:1.15em;height:1.15em;display:inline-block;vertical-align:-0.2em;stroke-width:2.2;margin-left:3px;"></i>`); });
        const sp = document.createElement('span');
        sp.innerHTML = html;
        t.parentNode.replaceChild(sp, t);
    });
    if (typeof lucide !== 'undefined' && lucide.createIcons) lucide.createIcons();
}

document.addEventListener('DOMContentLoaded', () => { setupCleanSidebar(); upgradeIconsOnce(); });
new MutationObserver(() => { setupCleanSidebar(); upgradeIconsOnce(); }).observe(document.documentElement, { childList: true, subtree: true });
// 4. تفعيل البحث الفوري بالاسم أو الباركود أو الهاتف وإظهار النتائج فوق البطاقات
(function bindInstantGlobalSearch() {
    function attachSearch() {
        const searchInp = document.querySelector('input[placeholder*="بحث عن مريض"], input[id*="search"]');
        if (!searchInp || searchInp.dataset.instantSearchReady) return;
        searchInp.dataset.instantSearchReady = '1';

        const parent = searchInp.parentElement;
        if (parent) {
            parent.style.position = 'relative';
            parent.style.zIndex = '99950';
        }

        let drop = document.getElementById('labplus-instant-search-drop');
        if (!drop) {
            drop = document.createElement('div');
            drop.id = 'labplus-instant-search-drop';
            drop.style.cssText = 'position:absolute;top:105%;right:0;left:0;background:#ffffff;border:1.5px solid #0f766e;border-radius:14px;box-shadow:0 15px 35px rgba(15,23,42,0.25);max-height:280px;overflow-y:auto;z-index:99999;display:none;padding:6px;';
            parent.appendChild(drop);
        }

        searchInp.addEventListener('input', function() {
            const q = (this.value || '').trim().toLowerCase();
            if (!q) {
                drop.style.display = 'none';
                return;
            }
            const allVisits = JSON.parse(localStorage.getItem('labplus_visits') || '[]');
            const matches = allVisits.filter(v =>
                (v.name && v.name.toLowerCase().includes(q)) ||
                (v.barcode && v.barcode.toLowerCase().includes(q)) ||
                (v.phone && v.phone.includes(q))
            );

            if (matches.length === 0) {
                drop.innerHTML = '<div style="padding:12px;text-align:center;color:#64748b;font-size:12px;">لا توجد نتائج مطابقة لهذا البحث</div>';
            } else {
                drop.innerHTML = matches.slice(0, 10).map(v => `
                    <div style="display:flex;justify-content:space-between;align-items:center;padding:9px 12px;border-bottom:1px solid #f1f5f9;border-radius:8px;cursor:pointer;" onclick="document.getElementById('labplus-instant-search-drop').style.display='none'; if(typeof triggerCustomPrintForCurrent==='function') triggerCustomPrintForCurrent(${v.id});">
                        <div>
                            <strong style="color:#0f172a;font-size:13px;display:block;">${v.name}</strong>
                            <span style="font-size:11px;color:#64748b;">${v.date || ''} | الرمز: ${v.barcode || '-'}</span>
                        </div>
                        <span style="background:#0f766e;color:#fff;padding:4px 10px;border-radius:8px;font-size:11px;font-weight:bold;">طباعة التقرير</span>
                    </div>
                `).join('');
            }
            drop.style.display = 'block';
        });

        document.addEventListener('click', (e) => {
            if (!parent.contains(e.target)) drop.style.display = 'none';
        });
    }

    document.addEventListener('DOMContentLoaded', attachSearch);
    setTimeout(attachSearch, 600);
})();
