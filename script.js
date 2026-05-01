let ws;
let chart;
let powerData = [];

const ctx = document.getElementById('powerChart').getContext('2d');
chart = new Chart(ctx, {
    type: 'line',
    data: {
        labels: [],
        datasets: [{
            label: 'الطاقة (وات)',
            data: [],
            borderColor: '#3b82f6',
            backgroundColor: 'rgba(59, 130, 246, 0.2)',
            tension: 0.4,
            fill: true
        }]
    },
    options: {
        responsive: true,
        scales: {
            y: { beginAtZero: true }
        }
    }
});

function connectWS() {
    const ip = document.getElementById('ipInput').value;
    const wsUrl = `ws://${ip}:81/ws`;
    
    if (ws) ws.close();
    
    ws = new WebSocket(wsUrl);
    
    ws.onopen = () => {
        document.getElementById('status').textContent = 'متصل ✅';
        document.getElementById('status').className = 'status connected';
    };
    
    ws.onclose = () => {
        document.getElementById('status').textContent = 'غير متصل ❌';
        document.getElementById('status').className = 'status disconnected';
    };
    
    ws.onerror = (err) => {
        console.error('WebSocket error:', err);
        document.getElementById('status').textContent = 'خطأ في الاتصال ❌';
        document.getElementById('status').className = 'status disconnected';
    };
    
    ws.onmessage = (event) => {
        try {
            const data = JSON.parse(event.data);
            updateDashboard(data);
        } catch (e) {
            console.error('JSON parse error:', e);
        }
    };
}

function updateDashboard(data) {
    document.getElementById('voltageGauge').textContent = `${data.voltage.toFixed(2)} V`;
    document.getElementById('currentGauge').textContent = `${data.current.toFixed(2)} A`;
    document.getElementById('batteryGauge').textContent = `${data.battery.toFixed(1)}%`;
    
    const power = data.voltage * data.current;
    document.getElementById('powerGauge').textContent = `${power.toFixed(2)} W`;
    
    // Update chart
    const now = new Date().toLocaleTimeString();
    powerData.push({x: now, y: power});
    if (powerData.length > 20) powerData.shift();
    
    chart.data.labels = powerData.map(d => d.x);
    chart.data.datasets[0].data = powerData.map(d => d.y);
    chart.update('none');
}

// Auto-connect on load
window.onload = () => connectWS();

