import Chart from 'chart.js/auto';

let chartInstance;

export function updateChart(studyList) {
  const canvas = document.getElementById('chart-hours');
  if(!canvas) return;
  
  const dataMap = {};
  studyList.forEach(s => {
    if(!dataMap[s.subject]) dataMap[s.subject] = 0;
    dataMap[s.subject] += parseFloat(s.hours);
  });
  
  const labels = Object.keys(dataMap);
  const data = Object.values(dataMap);
  
  if (labels.length === 0) {
      labels.push('No Data');
      data.push(0);
  }

  if(chartInstance) {
    chartInstance.data.labels = labels;
    chartInstance.data.datasets[0].data = data;
    chartInstance.update();
  } else {
    chartInstance = new Chart(canvas, {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [{
          label: 'Total Hours',
          data: data,
          backgroundColor: 'rgba(245, 158, 11, 0.5)',
          borderColor: 'rgb(245, 158, 11)',
          borderWidth: 1,
          borderRadius: 4
        }]
      },
      options: {
        responsive: true,
        plugins: {
          legend: { display: false }
        },
        scales: {
          y: { beginAtZero: true, grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#94a3b8' } },
          x: { grid: { display: false }, ticks: { color: '#94a3b8' } }
        }
      }
    });
  }
}
