lucide.createIcons();

function toggleSidebar() {
    document.getElementById('sidebar').classList.toggle('translate-x-full');
    document.getElementById('mobile-overlay').classList.toggle('hidden');
}

function toggleLabMenu() {
    document.getElementById('lab-submenu').classList.toggle('hidden');
    document.getElementById('lab-menu-arrow').classList.toggle('rotate-180');
}

function openFeature(name) {
    alert('جاري فتح قسم: ' + name);
}

function updateClock() {
    const now = new Date();
    document.getElementById('live-time').textContent = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
}
setInterval(updateClock, 1000);
updateClock();
