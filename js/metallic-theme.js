// تطبيق المظهر المعدني العاكس القوي (Brushed Chrome & Metallic Steel Reflections)
(function applyStrongMetallicTheme() {
    const oldStyle = document.getElementById('labplus-metallic-theme-css');
    if (oldStyle) oldStyle.remove();

    const css = `
        /* 1. خلفية معدنية فضية مصقولة مع انعكاس قطري */
        body {
            background: linear-gradient(135deg, #cbd5e1 0%, #f8fafc 28%, #94a3b8 52%, #e2e8f0 78%, #cbd5e1 100%) !important;
            background-attachment: fixed !important;
        }

        /* 2. الشريط العلوي والقائمة الجانبية بتأثير الفولاذ والكروم اللامع */
        header, #sidebar, aside {
            background: linear-gradient(180deg, #ffffff 0%, #e2e8f0 48%, #cbd5e1 52%, #f1f5f9 100%) !important;
            border-color: #94a3b8 !important;
            box-shadow: 0 6px 18px rgba(15, 23, 42, 0.14), inset 0 1px 0 #ffffff !important;
        }

        /* 3. البطاقات الرئيسية بتأثير المعدن المصقول والانعكاس الضوئي البارز */
        main button.card-hover, main .grid > button {
            position: relative !important;
            overflow: hidden !important;
            border: 1px solid rgba(255, 255, 255, 0.65) !important;
            border-bottom: 3px solid rgba(15, 23, 42, 0.45) !important;
            box-shadow:
                0 8px 16px rgba(15, 23, 42, 0.22),
                inset 0 2px 2px rgba(255, 255, 255, 0.75),
                inset 0 -3px 6px rgba(0, 0, 0, 0.35) !important;
            transition: transform 0.2s ease, box-shadow 0.2s ease !important;
        }

        /* طبقة الانعكاس المعدني (Metallic Specular Reflection) فوق لون كل بطاقة */
        main button.card-hover::before, main .grid > button::before {
            content: '' !important;
            position: absolute !important;
            inset: 0 !important;
            background: linear-gradient(
                135deg,
                rgba(255, 255, 255, 0.48) 0%,
                rgba(255, 255, 255, 0.15) 35%,
                rgba(0, 0, 0, 0.18) 50%,
                rgba(255, 255, 255, 0.28) 72%,
                rgba(255, 255, 255, 0.05) 100%
            ) !important;
            pointer-events: none !important;
            z-index: 1 !important;
        }

        /* إبراز النصوص والأيقونات فوق طبقة الانعكاس */
        main button.card-hover > *, main .grid > button > * {
            position: relative !important;
            z-index: 2 !important;
            text-shadow: 0 1px 2px rgba(0, 0, 0, 0.28) !important;
        }

        /* 4. وميض الانعكاس المتحرك عند اللمس */
        main button.card-hover::after, main .grid > button::after {
            content: '' !important;
            position: absolute !important;
            top: -50%;
            left: -80%;
            width: 55%;
            height: 200%;
            background: linear-gradient(to right, transparent 0%, rgba(255,255,255,0.65) 50%, transparent 100%) !important;
            transform: rotate(25deg);
            transition: left 0.5s ease;
            pointer-events: none;
            z-index: 3 !important;
        }

        main button.card-hover:hover::after, main .grid > button:hover::after,
        main button.card-hover:active::after, main .grid > button:active::after {
            left: 140%;
        }

        /* 5. بطاقات الإحصائيات السفلية ومربع البحث بإطار كروم فضي */
        main .grid > div.bg-white, input[type="text"], input[type="search"] {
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

