import { initializeApp } from "https://www.gstatic.com/firebasejs/12.12.1/firebase-app.js";
import { getDatabase, ref, onValue } from "https://www.gstatic.com/firebasejs/12.12.1/firebase-database.js";
// 🔥 حط بياناتك من Firebase هنا
const firebaseConfig = {
    apiKey: "AIzaSyB-rjEHsFiOKy3MmdEKVkwNVoErCW5OItE",
    authDomain: "project-feddb.firebaseapp.com",
    databaseURL: "https://project-feddb-default-rtdb.firebaseio.com",
    projectId: "project-feddb",
    storageBucket: "project-feddb.firebasestorage.app",
    messagingSenderId: "619944715338",
    appId: "1:619944715338:web:6c6849eceb1d6b9baff2b3",
  };

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

// ----------------- Chart -----------------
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

// ----------------- Firebase -----------------
const dataRef = ref(db, "sensor");

onValue(dataRef, (snapshot) => {
    const data = snapshot.val();

    if (data) {
        updateDashboard(data);

        // تحديث حالة الاتصال
        document.getElementById('status').textContent = 'متصل بـ Firebase ✅';
        document.getElementById('status').className = 'status connected';
    } else {
        document.getElementById('status').textContent = 'لا توجد بيانات ❌';
        document.getElementById('status').className = 'status disconnected';
    }
}, (error) => {
    console.error(error);
    document.getElementById('status').textContent = 'خطأ في الاتصال ❌';
    document.getElementById('status').className = 'status disconnected';
});

// ----------------- Update UI -----------------
function updateDashboard(data) {
    document.getElementById('voltageGauge').textContent = `${data.voltage.toFixed(2)} V`;
    document.getElementById('currentGauge').textContent = `${data.current.toFixed(2)} A`;
    document.getElementById('batteryGauge').textContent = `${data.battery.toFixed(1)}%`;

    const power = data.voltage * data.current;
    document.getElementById('powerGauge').textContent = `${power.toFixed(2)} W`;

    // Update chart
    const now = new Date().toLocaleTimeString();
    powerData.push({ x: now, y: power });

    if (powerData.length > 20) powerData.shift();

    chart.data.labels = powerData.map(d => d.x);
    chart.data.datasets[0].data = powerData.map(d => d.y);
    chart.update('none');
}

