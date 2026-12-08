// تطبيق المظهر المعدني العاكس القوي على جميع بطاقات Lab+ أينما كانت في الصفحة
(function applyStrongMetallicTheme() {
    const oldStyle = document.getElementById('labplus-metallic-theme-css');
    if (oldStyle) oldStyle.remove();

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
        button[onclick] > * {
            position: relative !important;
            z-index: 2 !important;
            text-shadow: 0 1px 2px rgba(0, 0, 0, 0.3) !important;
        }
        button[onclick]::after {
            content: '' !important;
            position: absolute !important;
            top: -50%; left: -80%; width: 55%; height: 200%;
            background: linear-gradient(to right, transparent 0%, rgba(255,255,255,0.65) 50%, transparent 100%) !important;
            transform: rotate(25deg); transition: left 0.5s ease; pointer-events: none; z-index: 3 !important;
        }
        button[onclick]:hover::after, button[onclick]:active::after { left: 140%; }
        .bg-white, input[type="text"], input[type="search"] {
            background: linear-gradient(145deg, #ffffff 0%, #e2e8f0 50%, #f8fafc 100%) !important;
            border: 1.5px solid #94a3b8 !important;
            box-shadow: 0 5px 12px rgba(15, 23, 42, 0.1), inset 0 1px 0 #ffffff !important;
        }
    `;
    const styleEl = document.createElement('style');
    styleEl.id = styleId;
    styleEl.textContent = css;
    document.head.appendChild(styleEl);
})();

// ترقية شاملة لجميع النوافذ المنبثقة (سواء بكلاس Tailwind أو style مباشر)
(function upgradeModalsModernUI() {
    const modalCss = `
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
            animation: modalPopIn 0.22s cubic-bezier(0.16, 1, 0.3, 1) !important;
        }
        @keyframes modalPopIn {
            from { opacity: 0; transform: scale(0.95) translateY(8px); }
            to { opacity: 1; transform: scale(1) translateY(0); }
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
            color: #0f172a !important;
            transition: all 0.2s ease !important;
        }
        [id$="-modal"] input:focus, [id$="-modal"] select:focus {
            border-color: #0f766e !important;
            background: #ffffff !important;
            box-shadow: 0 0 0 3px rgba(15, 118, 110, 0.15) !important;
            outline: none !important;
        }
        label:has(input[type="checkbox"]) {
            background: #ffffff !important;
            border: 1.5px solid #e2e8f0 !important;
            border-radius: 10px !important;
            padding: 7px 10px !important;
            margin-bottom: 4px !important;
            transition: all 0.18s ease !important;
            cursor: pointer !important;
        }
        label:has(input[type="checkbox"]:checked) {
            background: linear-gradient(135deg, #f0fdfa 0%, #ccfbf1 100%) !important;
            border-color: #0d9488 !important;
            color: #0f766e !important;
            box-shadow: 0 2px 6px rgba(13, 148, 136, 0.15) !important;
        }
    `;
    const st = document.createElement('style');
    st.textContent = modalCss;
    document.head.appendChild(st);
})();
// إخفاء القائمة الجانبية افتراضياً في جميع حالات التصغير وتفعيل زر الفتح والإغلاق
(function forceSidebarCollapsibleAlways() {
    const sbCss = `
        #sidebar, aside {
            position: fixed !important;
            top: 0 !important;
            right: 0 !important;
            bottom: 0 !important;
            z-index: 9990 !important;
            transition: transform 0.25s ease !important;
        }
        #sidebar.translate-x-full, aside.translate-x-full {
            transform: translateX(110%) !important;
            visibility: hidden !important;
            pointer-events: none !important;
        }
        /* إظهار زر القائمة العلوي دائماً حتى عند تصغير الشاشة */
        header button, nav button {
            display: inline-flex !important;
        }
    `;
    const st = document.createElement('style');
    st.textContent = sbCss;
    document.head.appendChild(st);

    // التأكد من إضافة زر الإغلاق الأحمر داخل القائمة وربط زر الفتح العلوي
    setInterval(() => {
        const sb = document.getElementById('sidebar') || document.querySelector('aside');
        if (!sb) return;

        // إغلاق القائمة تلقائياً عند أول تحميل إذا كانت مفتوحة بسبب التصغير
        if (!sb.dataset.initClosed) {
            sb.dataset.initClosed = '1';
            sb.classList.add('translate-x-full');
        }

        if (!document.getElementById('force-close-sb-btn')) {
            const closeBtn = document.createElement('button');
            closeBtn.id = 'force-close-sb-btn';
            closeBtn.type = 'button';
            closeBtn.innerHTML = '&times;';
            closeBtn.style.cssText = 'position:absolute;top:12px;left:12px;width:34px;height:34px;border-radius:10px;background:#ef4444;color:#ffffff;font-size:22px;font-weight:900;border:none;cursor:pointer;z-index:9999;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 6px rgba(0,0,0,0.2);';
            closeBtn.onclick = function(e) {
                e.stopPropagation();
                sb.classList.add('translate-x-full');
                document.getElementById('mobile-overlay')?.classList.add('hidden');
            };
            sb.appendChild(closeBtn);
        }
    }, 300);
})();
// ضبط القائمة الجانبية لتبدأ مغلقة على الهاتف وتوفير زر تحكم واضح لفتحها وإغلاقها
(function fixSidebarAndToggleButton() {
    function setupSidebar() {
        const sb = document.getElementById('sidebar') || document.querySelector('aside');
        if (!sb) return;

        // إغلاق القائمة تلقائياً عند تحميل الصفحة على الهواتف
        if (window.innerWidth < 1024 && !sb.dataset.initClosed) {
            sb.dataset.initClosed = '1';
            sb.classList.add('translate-x-full');
            document.getElementById('mobile-overlay')?.classList.add('hidden');
        }

        // إظهار وتنسيق زر القائمة في الشريط العلوي بوضوح
        const menuBtn = document.querySelector('header button[onclick*="sidebar"], header button[onclick*="Menu"], header button:has(svg)');
        if (menuBtn) {
            menuBtn.style.cssText = 'display:inline-flex !important;align-items:center;justify-content:center;width:40px;height:40px;border-radius:10px;background:#0f766e !important;color:#ffffff !important;border:none !important;box-shadow:0 2px 6px rgba(0,0,0,0.2);z-index:50;';
            menuBtn.onclick = function(e) {
                e.preventDefault();
                sb.classList.toggle('translate-x-full');
                document.getElementById('mobile-overlay')?.classList.toggle('hidden');
            };
        }
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', setupSidebar);
    else setupSidebar();
    setTimeout(setupSidebar, 500);
})();
