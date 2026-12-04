window.searchSpecificTestStats = function() {
    const q = (document.getElementById('stats-test-search')?.value || '').trim().toLowerCase();
    const resBox = document.getElementById('stats-search-result');
    if (!resBox) return;
    if (!q) { resBox.innerHTML = ''; return; }

    const allVisits = JSON.parse(localStorage.getItem('labplus_visits') || '[]');
    const found = {};
    allVisits.forEach(v => {
        (v.tests || []).forEach(t => {
            if ((t.name || '').toLowerCase().includes(q) || (t.code || '').toLowerCase().includes(q)) {
                if (!found[t.name]) found[t.name] = { count: 0, rev: 0 };
                found[t.name].count += 1;
                found[t.name].rev += (Number(t.price) || 0);
            }
        });
    });

    const entries = Object.entries(found);
    resBox.innerHTML = entries.length === 0
        ? '<p style="text-align:center;color:#94a3b8;font-size:11px;padding:6px;">لم يُعمل هذا التحليل في السجلات بعد.</p>'
        : entries.map(([name, info]) => `
            <div style="background:#e0f2fe;border:1px solid #7dd3fc;padding:8px 10px;border-radius:8px;display:flex;justify-content:space-between;align-items:center;margin-bottom:5px;">
                <strong style="color:#0369a1;">${name}</strong>
                <span style="font-weight:800;color:#0f172a;">عُمل ${info.count} مرة | ${info.rev.toLocaleString()} د.ع</span>
            </div>
        `).join('');
};

window.openStatsScreenDirect = function(period = 'all') {
    const sb = document.getElementById('sidebar');
    if (sb && !sb.classList.contains('translate-x-full')) sb.classList.add('translate-x-full');
    document.getElementById('mobile-overlay')?.classList.add('hidden');

    let modal = document.getElementById('stats-modal');
    if (modal) modal.remove();

    const allVisits = JSON.parse(localStorage.getItem('labplus_visits') || '[]');
    const allExpenses = JSON.parse(localStorage.getItem('labplus_expenses') || '[]');
    const now = new Date();
    const todayStr = now.toISOString().split('T')[0];

    const filterByDate = (dateStr) => {
        if (!dateStr || period === 'all') return true;
        if (period === 'today') return dateStr === todayStr;
        const diffDays = (now - new Date(dateStr)) / (1000 * 60 * 60 * 24);
        if (period === 'week') return diffDays <= 7;
        if (period === 'month') return diffDays <= 30;
        return true;
    };

    const visitsList = allVisits.filter(v => filterByDate(v.date));
    const expList = allExpenses.filter(e => filterByDate(e.date));

    const totalRev = visitsList.reduce((s, v) => s + (Number(v.finalTotal) || 0), 0);
    const totalExp = expList.reduce((s, e) => s + (Number(e.amount) || 0), 0);
    const netProfit = totalRev - totalExp;
    const avgTicket = visitsList.length > 0 ? Math.round(totalRev / visitsList.length) : 0;

    const completed = visitsList.filter(v => v.status === 'Completed').length;
    const compRate = visitsList.length > 0 ? Math.round((completed / visitsList.length) * 100) : 0;
    const males = visitsList.filter(v => v.gender === 'ذكر').length;
    const females = visitsList.filter(v => v.gender === 'أنثى').length;

    const last7 = [];
    for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const ds = d.toISOString().split('T')[0];
        const dayRev = allVisits.filter(v => v.date === ds).reduce((s, v) => s + (Number(v.finalTotal) || 0), 0);
        last7.push({ label: ds.slice(5), rev: dayRev });
    }
    const maxRev = Math.max(...last7.map(x => x.rev), 1000);

    const testStats = {};
    visitsList.forEach(v => {
        (v.tests || []).forEach(t => {
            if (!testStats[t.name]) testStats[t.name] = { count: 0, rev: 0 };
            testStats[t.name].count += 1;
            testStats[t.name].rev += (Number(t.price) || 0);
        });
    });
    const topTests = Object.entries(testStats).sort((a, b) => b[1].count - a[1].count).slice(0, 5);
     const tabBtn = (key, label) => `<button type="button" onclick="openStatsScreenDirect('${key}')" style="background:${period===key?'#0f766e':'#f1f5f9'};color:${period===key?'#ffffff':'#334155'};padding:6px 12px;border-radius:8px;font-weight:bold;border:none;cursor:pointer;">${label}</button>`;

    const html = `
    <div id="stats-modal" style="position:fixed;inset:0;background:rgba(15,23,42,0.65);z-index:99999;display:flex;align-items:center;justify-content:center;padding:12px;overflow-y:auto;">
        <div style="background:#ffffff;border-radius:18px;width:100%;max-width:560px;box-shadow:0 20px 40px rgba(0,0,0,0.25);overflow:hidden;margin:auto;">
            <div style="background:linear-gradient(135deg,#0f766e,#115e59);color:#ffffff;padding:16px 20px;display:flex;align-items:center;justify-content:space-between;">
                <h3 style="font-size:17px;font-weight:800;margin:0;">📊 لوحة الإحصائيات والتحليلات الذكية</h3>
                <button onclick="document.getElementById('stats-modal').remove()" style="background:#ef4444;color:#000;width:40px;height:32px;border-radius:8px;font-size:22px;font-weight:900;border:1.5px solid #991b1b;cursor:pointer;">&times;</button>
            </div>
            <div style="padding:16px;max-height:82vh;overflow-y:auto;font-size:12px;" class="space-y-3">
                <div style="display:flex;gap:6px;justify-content:center;background:#f8fafc;padding:6px;border-radius:10px;border:1px solid #e2e8f0;">
                    ${tabBtn('today', 'اليوم')}
                    ${tabBtn('week', 'آخر 7 أيام')}
                    ${tabBtn('month', 'هذا الشهر')}
                    ${tabBtn('all', 'الإجمالي الكلي')}
                </div>
                <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:8px;">
                    <div style="background:#f0fdfa;border:1px solid #99f6e4;padding:10px;border-radius:12px;"><span style="color:#475569;display:block;font-size:11px;">💰 إجمالي الإيرادات:</span><strong style="font-size:16px;color:#0f766e;">${totalRev.toLocaleString()} د.ع</strong></div>
                    <div style="background:#eff6ff;border:1px solid #bfdbfe;padding:10px;border-radius:12px;"><span style="color:#475569;display:block;font-size:11px;">📈 صافي الربح (بعد المصاريف):</span><strong style="font-size:16px;color:#1d4ed8;">${netProfit.toLocaleString()} د.ع</strong></div>
                    <div style="background:#fefce8;border:1px solid #fef08a;padding:10px;border-radius:12px;"><span style="color:#475569;display:block;font-size:11px;">🧾 متوسط فاتورة المراجع:</span><strong style="font-size:15px;color:#a16207;">${avgTicket.toLocaleString()} د.ع</strong></div>
                    <div style="background:#f8fafc;border:1px solid #cbd5e1;padding:10px;border-radius:12px;"><span style="color:#475569;display:block;font-size:11px;">✅ نسبة إنجاز النتائج:</span><strong style="font-size:15px;color:#0f172a;">${compRate}% (${completed}/${visitsList.length})</strong></div>
                </div>
                <div style="background:#f8fafc;border:1px solid #e2e8f0;padding:12px;border-radius:12px;">
                    <p style="font-weight:800;color:#1e293b;margin-bottom:10px;">📅 أداء الإيرادات اليومية (آخر 7 أيام):</p>
                    <div style="display:flex;align-items:flex-end;justify-content:space-between;height:95px;gap:6px;padding-top:10px;">
                        ${last7.map(d => {
                            const h = Math.max(8, Math.round((d.rev / maxRev) * 75));
                            return `<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:4px;"><span style="font-size:9px;color:#0f766e;font-weight:bold;">${d.rev > 0 ? Math.round(d.rev/1000)+'k' : '0'}</span><div style="width:100%;max-width:28px;height:${h}px;background:#0d9488;border-radius:6px 6px 2px 2px;"></div><span style="font-size:9px;color:#64748b;" dir="ltr">${d.label}</span></div>`;
                        }).join('')}
                    </div>
                </div>
                <div style="background:#ffffff;border:1px solid #e2e8f0;padding:10px 12px;border-radius:12px;display:flex;justify-content:space-between;align-items:center;">
                    <span style="font-weight:800;color:#334155;">👥 توزيع المراجعين:</span>
                    <div style="display:flex;gap:10px;font-weight:bold;"><span style="color:#0284c7;">👨 ذكور: ${males}</span><span style="color:#db2777;">👩 إناث: ${females}</span></div>
                </div>
                <div style="background:#f8fafc;border:1px solid #e2e8f0;padding:12px;border-radius:12px;">
                    <p style="font-weight:800;color:#1e293b;margin-bottom:8px;">🔍 استعلام عن عدد مرات عمل أي تحليل:</p>
                    <input id="stats-test-search" type="text" oninput="searchSpecificTestStats()" placeholder="اكتب اسم التحليل (مثلاً: CBC أو TSH أو Vit D)..." style="width:100%;border:1px solid #cbd5e1;border-radius:8px;padding:8px 10px;margin-bottom:8px;background:#ffffff;font-weight:bold;">
                    <div id="stats-search-result"></div>
                    <p style="font-weight:800;color:#1e293b;margin:10px 0 8px;">🏆 أكثر 5 تحاليل طلباً وإيراداً:</p>
                    ${topTests.length === 0 ? '<p style="text-align:center;color:#94a3b8;padding:8px;">لا توجد بيانات في هذه الفترة.</p>' :
                    topTests.map(([name, info], i) => `<div style="display:flex;justify-content:space-between;align-items:center;background:#ffffff;padding:7px 10px;border-radius:8px;border:1px solid #f1f5f9;margin-bottom:5px;"><span style="font-weight:bold;color:#0f172a;">${i + 1}. ${name}</span><div style="display:flex;gap:6px;align-items:center;"><span style="font-size:11px;color:#64748b;">${info.rev.toLocaleString()} د.ع</span><span style="background:#ccfbf1;color:#0f766e;font-weight:800;padding:2px 8px;border-radius:99px;">${info.count} مرة</span></div></div>`).join('')}
                </div>
            </div>
        </div>
    </div>`;
    document.body.insertAdjacentHTML('beforeend', html);
};
