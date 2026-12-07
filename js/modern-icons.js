// ترقية جميع أيقونات البرنامج (الإيموجي) إلى أيقونات Lucide SVG طبية حديثة تلقائياً
(function upgradeToModernIcons() {
    const iconMap = {
        '🗂️': 'folder-heart',
        '📊': 'bar-chart-3',
        '⚙️': 'settings',
        '📅': 'calendar-check',
        '⏱️': 'timer',
        '🏷️': 'scan-barcode',
        '💬': 'message-circle',
        '🩺': 'stethoscope',
        '🧠': 'brain-circuit',
        '🖨️': 'printer',
        '👁️': 'eye',
        '🗑️': 'trash-2',
        '☁️': 'cloud',
        '🔍': 'search',
        '💰': 'wallet',
        '📈': 'trending-up',
        '🧾': 'receipt',
        '✅': 'check-circle-2',
        '⚠️': 'alert-triangle',
        '👤': 'user-round'
    };

    const sortedKeys = Object.keys(iconMap).sort((a, b) => b.length - a.length);

    function replaceEmojisInNode(root) {
        if (!root) return;
        const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null, false);
        const nodes = [];
        let node;
        while ((node = walker.nextNode())) {
            if (node.parentElement && ['SCRIPT', 'STYLE', 'TEXTAREA', 'INPUT'].includes(node.parentElement.tagName)) continue;
            if (sortedKeys.some(k => node.nodeValue.includes(k))) {
                nodes.push(node);
            }
        }

        nodes.forEach(textNode => {
            let html = textNode.nodeValue;
            let changed = false;
            sortedKeys.forEach(emoji => {
                if (html.includes(emoji)) {
                    const iconName = iconMap[emoji];
                    const svgTag = `<i data-lucide="${iconName}" style="width:1.15em;height:1.15em;display:inline-block;vertical-align:-0.2em;stroke-width:2.2;margin-left:3px;"></i>`;
                    html = html.split(emoji).join(svgTag);
                    changed = true;
                }
            });
            if (changed) {
                const span = document.createElement('span');
                span.innerHTML = html;
                textNode.parentNode.replaceChild(span, textNode);
            }
        });

        if (typeof lucide !== 'undefined' && lucide.createIcons) {
            lucide.createIcons();
        }
    }

    // التشغيل عند تحميل الصفحة وعند فتح أي نافذة منبثقة جديدة
    setInterval(() => replaceEmojisInNode(document.body), 450);
})();
