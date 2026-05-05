let cpuChart, memChart;

function initCharts() {
    const cpuCtx = document.getElementById('cpuChart');
    const memCtx = document.getElementById('memChart');

    cpuChart = new Chart(cpuCtx, {
        type: 'line',
        data: {
            labels: [],
            datasets: [{ label: 'CPU %', data: [] }]
        }
    });

    memChart = new Chart(memCtx, {
        type: 'line',
        data: {
            labels: [],
            datasets: [{ label: 'Memory %', data: [] }]
        }
    });
}

async function loadData() {
    const res = await fetch('/stats');
    const data = await res.json();

    updateChart(cpuChart, data.cpu);
    updateChart(memChart, data.memory);

    let table = "";
    data.processes.forEach(p => {
        table += `
        <tr>
            <td>${p.pid}</td>
            <td>${p.name}</td>
            <td>${p.cpu_percent}</td>
            <td><button onclick="killProcess(${p.pid})">Kill</button></td>
        </tr>`;
    });

    document.getElementById('processTable').innerHTML = table;
}

function updateChart(chart, value) {
    if (chart.data.labels.length > 10) {
        chart.data.labels.shift();
        chart.data.datasets[0].data.shift();
    }

    chart.data.labels.push('');
    chart.data.datasets[0].data.push(value);
    chart.update();
}

async function killProcess(pid) {
    await fetch('/kill', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pid })
    });
}

async function runScheduler() {
    const processes = JSON.parse(document.getElementById('processInput').value);
    const algorithm = document.getElementById('algorithm').value;
    const quantum = document.getElementById('quantum').value;

    const res = await fetch('/schedule', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ processes, algorithm, quantum })
    });

    const data = await res.json();

    let ganttHTML = "";
    data.forEach(p => {
        ganttHTML += `<div class="block">P${p.pid}<br>${p.start}-${p.end}</div>`;
    });

    document.getElementById('gantt').innerHTML = ganttHTML;
}

initCharts();
setInterval(loadData, 2000);