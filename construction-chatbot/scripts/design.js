(function(){
    // ...existing code...
    const u = window.utils || {
        loadFromStorage: () => null,
        saveToStorage: () => {},
        generateId: () => 'id_stub_' + Date.now(),
        showNotification: (msg) => console.log(msg)
    };
    const auth = window.authManager || { isAuthenticated: () => false };
    const chat = window.chat || { getPlotData: () => ({ width:15, length:25, buildingArea:200, gardenArea:50, parkingArea:30, floors:2 }) };

    const els = {
        plotWidth: document.getElementById('plot-width'),
        plotLength: document.getElementById('plot-length'),
        roadWidth: document.getElementById('road-width'),
        buildingArea: document.getElementById('building-area'),
        gardenArea: document.getElementById('garden-area'),
        parkingArea: document.getElementById('parking-area'),
        totalArea: document.getElementById('total-area'),
        summaryBuilding: document.getElementById('summary-building-area'),
        summaryGarden: document.getElementById('summary-garden-area'),
        summaryParking: document.getElementById('summary-parking-area'),
        remainingArea: document.getElementById('remaining-area')
    };

    function safeNumber(v){
        const n = Number(v);
        return Number.isFinite(n) ? n : 0;
    }

    function updateSummary(){
        const w = safeNumber(els.plotWidth && els.plotWidth.value);
        const l = safeNumber(els.plotLength && els.plotLength.value);
        const total = w * l;
        const b = safeNumber(els.buildingArea && els.buildingArea.value);
        const g = safeNumber(els.gardenArea && els.gardenArea.value);
        const p = safeNumber(els.parkingArea && els.parkingArea.value);
        const remaining = Math.max(0, total - (b + g + p));

        if(els.totalArea) els.totalArea.textContent = total + ' sqm';
        if(els.summaryBuilding) els.summaryBuilding.textContent = b + ' sqm';
        if(els.summaryGarden) els.summaryGarden.textContent = g + ' sqm';
        if(els.summaryParking) els.summaryParking.textContent = p + ' sqm';
        if(els.remainingArea) els.remainingArea.querySelector('strong').textContent = remaining + ' sqm';
    }

    // attach listeners if elements exist
    ['plotWidth','plotLength','buildingArea','gardenArea','parkingArea'].forEach(key=>{
        const el = els[key];
        if(el) el.addEventListener('input', updateSummary);
    });

    // initial populate from chat data if inputs empty
    function populateFromChat(){
        try {
            const data = chat.getPlotData && chat.getPlotData();
            if(!data) return;
            if(els.plotWidth && !els.plotWidth.value) els.plotWidth.value = data.width || '';
            if(els.plotLength && !els.plotLength.value) els.plotLength.value = data.length || '';
            if(els.buildingArea && !els.buildingArea.value) els.buildingArea.value = data.buildingArea || '';
            if(els.gardenArea && !els.gardenArea.value) els.gardenArea.value = data.gardenArea || '';
            if(els.parkingArea && !els.parkingArea.value) els.parkingArea.value = data.parkingArea || '';
            updateSummary();
        } catch(e){
            console.warn('design.js: populateFromChat failed', e);
        }
    }

    // expose a minimal API
    window.DesignManager = window.DesignManager || {
        updateSummary,
        populateFromChat,
        generateDesign: function(){
            // safe no-op generator
            const viewer = document.querySelector('.design-viewer');
            if(viewer){
                viewer.classList.remove('empty');
                viewer.innerHTML = '<div style="padding:20px">Design generated (placeholder). Refresh with real AI integration.</div>';
            }
            u.showNotification('Design generated (placeholder)', 'info');
        }
    };

    // run on load
    document.addEventListener('DOMContentLoaded', function(){
        populateFromChat();
    });
    // ...existing code...
})();