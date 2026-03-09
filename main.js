// Configuration & State
const state = {
    pricePSF: 850,
    constructionPSF: 350,
    landPSF: 200,
    gfa: 100000,
    efficiency: 0.85, // GFA to NFA (Sellable Area)
    softCostRate: 0.15, // 15% of hard costs
    landSizeAcres: 5,
    devType: 'residential',
    unitTypes: [
        { name: 'Type A', count: 50, size: 800 },
        { name: 'Type B', count: 100, size: 1200 },
        { name: 'Shop Lot', count: 20, size: 2000 }
    ],
    bumiDiscount: 7,
    bumiQuota: 30,
    earlyDiscount: 5,
    earlyQuota: 50,
    sellingExp: 3
};

// UI Elements
const els = {
    inputs: {
        price: document.getElementById('input-price'),
        construction: document.getElementById('input-construction'),
        land: document.getElementById('input-land'),
        gfa: document.getElementById('input-gfa'),
        landSize: document.getElementById('input-land-size'),
        devType: document.getElementById('input-dev-type'),
        bumiDiscount: document.getElementById('input-bumi-discount'),
        bumiQuota: document.getElementById('input-bumi-quota'),
        earlyDiscount: document.getElementById('input-early-discount'),
        earlyQuota: document.getElementById('input-early-quota'),
        sellingExp: document.getElementById('input-selling-exp'),
        unitNames: document.querySelectorAll('.unit-name'),
        unitCounts: document.querySelectorAll('.unit-count'),
        unitSizes: document.querySelectorAll('.unit-size'),
        addUnitBtn: document.getElementById('btn-add-unit'),
        removeUnitBtn: document.getElementById('btn-remove-unit')
    },
    labels: {
        price: document.getElementById('label-price'),
        construction: document.getElementById('label-construction'),
        land: document.getElementById('label-land'),
        bumiDiscount: document.getElementById('label-bumi-discount'),
        bumiQuota: document.getElementById('label-bumi-quota'),
        earlyDiscount: document.getElementById('label-early-discount'),
        earlyQuota: document.getElementById('label-early-quota'),
        sellingExp: document.getElementById('label-selling-exp')
    },
    metrics: {
        revenue: document.getElementById('val-gd-revenue'),
        totalCost: document.getElementById('val-total-cost'),
        profit: document.getElementById('val-net-profit'),
        roi: document.getElementById('trend-profit'),
        margin: document.getElementById('margin-label'),
        ndvGDV: document.getElementById('val-ndv-gdv'),
        bumiDiscount: document.getElementById('val-bumi-discount'),
        earlyDiscount: document.getElementById('val-early-discount'),
        sellingExp: document.getElementById('val-selling-exp'),
        ndv: document.getElementById('val-ndv'),
        totalUnits: document.getElementById('val-total-units'),
        totalSqft: document.getElementById('trend-total-sqft'),
        trendBumi: document.getElementById('trend-bumi'),
        trendEarly: document.getElementById('trend-early'),
        trendSelling: document.getElementById('trend-selling')
    }
};

// Charts
let mainChart, marginChart;

function initCharts() {
    const ctxMain = document.getElementById('mainChart').getContext('2d');
    const ctxMargin = document.getElementById('marginChart').getContext('2d');

    Chart.defaults.color = '#94a3b8';
    Chart.defaults.font.family = "'Outfit', sans-serif";

    mainChart = new Chart(ctxMain, {
        type: 'bar',
        data: {
            labels: ['Revenue', 'Land', 'Cons.', 'Soft Costs', 'Profit'],
            datasets: [{
                data: [0, 0, 0, 0, 0],
                backgroundColor: [
                    'rgba(56, 189, 248, 0.2)',
                    'rgba(244, 114, 182, 0.2)',
                    'rgba(129, 140, 248, 0.2)',
                    'rgba(251, 191, 36, 0.2)',
                    'rgba(74, 222, 128, 0.2)'
                ],
                borderColor: [
                    '#38bdf8', '#f472b6', '#818cf8', '#fbbf24', '#4ade80'
                ],
                borderWidth: 2,
                borderRadius: 8
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
                y: { beginAtZero: true, grid: { color: 'rgba(255,255,255,0.05)' } },
                x: { grid: { display: false } }
            }
        }
    });

    marginChart = new Chart(ctxMargin, {
        type: 'doughnut',
        data: {
            labels: ['Profit', 'Cost'],
            datasets: [{
                data: [0, 100],
                backgroundColor: ['#38bdf8', 'rgba(255,255,255,0.05)'],
                borderWidth: 0,
                cutout: '85%'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } }
        }
    });
}

function formatCurrency(val) {
    if (val >= 1000000) return `$${(val / 1000000).toFixed(2)}M`;
    return `$${val.toLocaleString()}`;
}

function calculate() {
    // Calculate total units and NFA from unit configuration
    let totalUnits = 0;
    let totalNFA = 0;
    state.unitTypes.forEach((unit) => {
        totalUnits += unit.count;
        totalNFA += unit.count * unit.size;
    });

    const nfa = totalNFA > 0 ? totalNFA : state.gfa * state.efficiency;
    const grossRevenue = nfa * state.pricePSF;
    
    // NDV Calculations
    const bumiDiscountAmount = grossRevenue * (state.bumiQuota / 100) * (state.bumiDiscount / 100);
    const earlyDiscountAmount = grossRevenue * (state.earlyQuota / 100) * (state.earlyDiscount / 100);
    const sellingExpAmount = grossRevenue * (state.sellingExp / 100);
    const ndv = grossRevenue - bumiDiscountAmount - earlyDiscountAmount - sellingExpAmount;
    
    const landCost = state.gfa * state.landPSF;
    const constructionCost = state.gfa * state.constructionPSF;
    const softCosts = (landCost + constructionCost) * state.softCostRate;
    
    const totalCost = landCost + constructionCost + softCosts;
    const netProfit = ndv - totalCost;
    const roi = totalCost > 0 ? (netProfit / totalCost) * 100 : 0;
    const margin = grossRevenue > 0 ? (netProfit / grossRevenue) * 100 : 0;

    // Update UI - Original Metrics
    els.metrics.revenue.innerText = formatCurrency(grossRevenue);
    els.metrics.totalCost.innerText = formatCurrency(totalCost);
    els.metrics.profit.innerText = formatCurrency(netProfit);
    els.metrics.roi.innerText = `ROI: ${roi.toFixed(1)}%`;
    els.metrics.margin.innerText = `${Math.max(0, margin).toFixed(0)}%`;

    // Update UI - NDV Metrics
    els.metrics.ndvGDV.innerText = formatCurrency(grossRevenue);
    els.metrics.bumiDiscount.innerText = `-${formatCurrency(bumiDiscountAmount)}`;
    els.metrics.earlyDiscount.innerText = `-${formatCurrency(earlyDiscountAmount)}`;
    els.metrics.sellingExp.innerText = `-${formatCurrency(sellingExpAmount)}`;
    els.metrics.ndv.innerText = formatCurrency(ndv);
    els.metrics.totalUnits.innerText = totalUnits.toLocaleString();
    els.metrics.totalSqft.innerText = `${nfa.toLocaleString()} sqft NFA`;
    
    // Update trend labels
    els.metrics.trendBumi.innerText = `${state.bumiDiscount}% × ${state.bumiQuota}% units`;
    els.metrics.trendEarly.innerText = `${state.earlyDiscount}% × ${state.earlyQuota}% units`;
    els.metrics.trendSelling.innerText = `${state.sellingExp}% of GDV`;

    // Update charts
    mainChart.data.datasets[0].data = [
        grossRevenue, landCost, constructionCost, softCosts, Math.max(0, netProfit)
    ];
    mainChart.update();

    marginChart.data.datasets[0].data = [Math.max(0, margin), 100 - Math.max(0, margin)];
    marginChart.update();
}

// Event Listeners
function setupListeners() {
    els.inputs.price.addEventListener('input', (e) => {
        state.pricePSF = parseFloat(e.target.value);
        els.labels.price.innerText = state.pricePSF;
        calculate();
    });

    els.inputs.construction.addEventListener('input', (e) => {
        state.constructionPSF = parseFloat(e.target.value);
        els.labels.construction.innerText = state.constructionPSF;
        calculate();
    });

    els.inputs.land.addEventListener('input', (e) => {
        state.landPSF = parseFloat(e.target.value);
        els.labels.land.innerText = state.landPSF;
        calculate();
    });

    els.inputs.gfa.addEventListener('change', (e) => {
        state.gfa = parseFloat(e.target.value) || 0;
        calculate();
    });

    // Land Size
    els.inputs.landSize.addEventListener('change', (e) => {
        state.landSizeAcres = parseFloat(e.target.value) || 0;
        calculate();
    });

    // Development Type
    els.inputs.devType.addEventListener('change', (e) => {
        state.devType = e.target.value;
        updateUnitVisibility();
        calculate();
    });

    // NDV Inputs
    els.inputs.bumiDiscount.addEventListener('input', (e) => {
        state.bumiDiscount = parseFloat(e.target.value);
        els.labels.bumiDiscount.innerText = state.bumiDiscount;
        calculate();
    });

    els.inputs.bumiQuota.addEventListener('input', (e) => {
        state.bumiQuota = parseFloat(e.target.value);
        els.labels.bumiQuota.innerText = state.bumiQuota;
        calculate();
    });

    els.inputs.earlyDiscount.addEventListener('input', (e) => {
        state.earlyDiscount = parseFloat(e.target.value);
        els.labels.earlyDiscount.innerText = state.earlyDiscount;
        calculate();
    });

    els.inputs.earlyQuota.addEventListener('input', (e) => {
        state.earlyQuota = parseFloat(e.target.value);
        els.labels.earlyQuota.innerText = state.earlyQuota;
        calculate();
    });

    els.inputs.sellingExp.addEventListener('input', (e) => {
        state.sellingExp = parseFloat(e.target.value);
        els.labels.sellingExp.innerText = state.sellingExp;
        calculate();
    });

    // Add/Remove Unit Type Buttons
    document.getElementById('btn-add-unit').addEventListener('click', addUnitType);
    document.getElementById('btn-remove-unit').addEventListener('click', () => {
        if (state.unitTypes.length > 1) {
            removeUnitType(state.unitTypes.length - 1);
        }
    });
}

function updateUnitVisibility() {
    const unitRows = document.querySelectorAll('.unit-type-row');
    unitRows.forEach(row => {
        row.style.display = 'block';
    });
}

function getUnitTypeData(index) {
    const defaults = [
        { name: 'Type A', count: 50, size: 800 },
        { name: 'Type B', count: 100, size: 1200 },
        { name: 'Shop Lot', count: 20, size: 2000 }
    ];
    return state.unitTypes[index] || defaults[index] || { name: `Type ${String.fromCharCode(65 + index)}`, count: 0, size: 1000 };
}

function renderUnitTypes() {
    const container = document.getElementById('unit-types-container');
    const countDisplay = document.getElementById('unit-type-count');
    
    container.innerHTML = '';
    countDisplay.innerText = state.unitTypes.length;
    
    state.unitTypes.forEach((unit, index) => {
        const row = document.createElement('div');
        row.className = 'unit-type-row';
        row.setAttribute('data-index', index);
        row.innerHTML = `
            <div class="unit-row-header">
                <label>Unit Type ${index + 1}</label>
                <button type="button" class="btn-delete-unit" data-index="${index}" title="Remove this unit type">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                </button>
            </div>
            <input type="text" class="unit-name" data-index="${index}" value="${unit.name}" placeholder="Unit Name">
            <div class="unit-inputs">
                <div class="unit-input-group">
                    <label class="input-sublabel">Quantity</label>
                    <input type="number" class="unit-count" data-index="${index}" value="${unit.count}" placeholder="Qty" min="0">
                </div>
                <div class="unit-input-group">
                    <label class="input-sublabel">Size (sqft)</label>
                    <input type="number" class="unit-size" data-index="${index}" value="${unit.size}" placeholder="Size" min="0">
                </div>
            </div>
        `;
        container.appendChild(row);
    });
    
    // Attach event listeners to new elements
    attachUnitTypeListeners();
}

function attachUnitTypeListeners() {
    // Delete buttons
    document.querySelectorAll('.btn-delete-unit').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const index = parseInt(e.currentTarget.getAttribute('data-index'));
            removeUnitType(index);
        });
    });
    
    // Input changes
    document.querySelectorAll('.unit-name').forEach(input => {
        input.addEventListener('change', (e) => {
            const index = parseInt(e.target.getAttribute('data-index'));
            state.unitTypes[index].name = e.target.value;
            calculate();
        });
    });
    
    document.querySelectorAll('.unit-count').forEach(input => {
        input.addEventListener('change', (e) => {
            const index = parseInt(e.target.getAttribute('data-index'));
            state.unitTypes[index].count = parseInt(e.target.value) || 0;
            calculate();
        });
    });
    
    document.querySelectorAll('.unit-size').forEach(input => {
        input.addEventListener('change', (e) => {
            const index = parseInt(e.target.getAttribute('data-index'));
            state.unitTypes[index].size = parseInt(e.target.value) || 0;
            calculate();
        });
    });
}

function addUnitType() {
    const index = state.unitTypes.length;
    const defaultData = getUnitTypeData(index);
    state.unitTypes.push({ ...defaultData });
    renderUnitTypes();
    calculate();
}

function removeUnitType(index) {
    if (state.unitTypes.length <= 1) {
        alert('You must have at least one unit type.');
        return;
    }
    state.unitTypes.splice(index, 1);
    renderUnitTypes();
    calculate();
}

// Start App
initCharts();
renderUnitTypes();
setupListeners();
updateUnitVisibility();
calculate();
