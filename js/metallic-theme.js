// تطبيق المظهر المعدني العاكس (Brushed Metallic & Chrome Reflections) على واجهة Lab+
(function applyMetallicReflectiveTheme() {
    const styleId = 'labplus-metallic-theme-css';
    if (document.getElementById(styleId)) return;

    const css = `
        /* 1. خلفية التطبيق المعدنية المصقولة */
        body {
            background: linear-gradient(135deg, #e2e8f0 0%, #f1f5f9 35%, #cbd5e1 70%, #e2e8f0 100%) !important;
            background-attachment: fixed !important;
        }

        /* 2. الشريط العلوي والقائمة الجانبية بتأثير الكروم المصقول */
        header, #sidebar, aside {
            background: linear-gradient(180deg, rgba(255,255,255,0.95) 0%, rgba(226,232,240,0.92) 50%, rgba(203,213,225,0.95) 100%) !important;
            border-color: #94a3b8 !important;
            box-shadow: 0 4px 15px rgba(15, 23, 42, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.9) !important;
        }

        /* 3. البطاقات الملونة الرئيسية بتأثير الانعكاس المعدني ثلاثي الأبعاد */
        main button.card-hover, main .grid > button {
            position: relative !important;
            overflow: hidden !important;
            border: 1px solid rgba(255, 255, 255, 0.45) !important;
            border-bottom: 2px solid rgba(15, 23, 42, 0.35) !important;
            box-shadow:
                0 6px 14px rgba(15, 23, 42, 0.16),
                inset 0 1px 1px rgba(255, 255, 255, 0.65),
                inset 0 -2px 4px rgba(0, 0, 0, 0.22) !important;
            background-image: linear-gradient(
                145deg,
                rgba(255, 255, 255, 0.32) 0%,
                rgba(255, 255, 255, 0.08) 42%,
                rgba(0, 0, 0, 0.14) 52%,
                rgba(255, 255, 255, 0.18) 100%
            ) !important;
            background-blend-mode: overlay !important;
            transition: transform 0.2s ease, box-shadow 0.2s ease !important;
        }

        /* 4. تأثير اللمعة المعدنية المنعكسة عند اللمس أو التمرير */
        main button.card-hover::after, main .grid > button::after {
            content: '';
            position: absolute;
            top: -50%;
            left: -75%;
            width: 50%;
            height: 200%;
            background: linear-gradient(
                to right,
                rgba(255, 255, 255, 0) 0%,
                rgba(255, 255, 255, 0.45) 50%,
                rgba(255, 255, 255, 0) 100%
            );
            transform: rotate(25deg);
            transition: left 0.55s ease;
            pointer-events: none;
        }

        main button.card-hover:hover::after, main .grid > button:hover::after,
        main button.card-hover:active::after, main .grid > button:active::after {
            left: 135%;
        }

        main button.card-hover:active, main .grid > button:active {
            transform: scale(0.98) !important;
        }

        /* 5. بطاقات الإحصائيات السفلية ومربع البحث بإطار فضي لامع */
        main .grid > div.bg-white, input[type="text"], input[type="search"] {
            background: linear-gradient(145deg, #ffffff 0%, #f1f5f9 55%, #e2e8f0 100%) !important;
            border: 1px solid #cbd5e1 !important;
            box-shadow:
                0 4px 10px rgba(15, 23, 42, 0.06),
                inset 0 1px 0 #ffffff !important;
        }

        /* 6. حاويات الأيقونات الدائرية والمربعة داخل البطاقات */
        main button.card-hover > div:last-child, main .grid > button > div:last-child {
            background: linear-gradient(145deg, rgba(255,255,255,0.35), rgba(255,255,255,0.1)) !important;
            border: 1px solid rgba(255,255,255,0.5) !important;
            box-shadow: inset 0 1px 2px rgba(255,255,255,0.6), 0 2px 5px rgba(0,0,0,0.15) !important;
        }
    `;

    const styleEl = document.createElement('style');
    styleEl.id = styleId;
    styleEl.textContent = css;
    document.head.appendChild(styleEl);
})();
