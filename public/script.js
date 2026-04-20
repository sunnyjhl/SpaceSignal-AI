const canvas = document.getElementById('spectrumCanvas');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const results = document.getElementById('results');
const resultContent = document.getElementById('resultContent');
const uploadBtn = document.getElementById('uploadBtn');
const simulateBtn = document.getElementById('simulateBtn');
const fileInput = document.getElementById('signalFile');

let currentSignal = [];

// Canvas resize
function resizeCanvas() {
  canvas.width = canvas.clientWidth;
  canvas.height = canvas.clientHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

// Draw spectrum
function drawSpectrum(signal) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  
  if (signal.length === 0) return;
  
  const barWidth = canvas.width / signal.length;
  const maxAmp = Math.max(...signal.map(Math.abs));
  
  signal.forEach((amp, i) => {
    const height = Math.abs(amp) / maxAmp * canvas.height * 0.8;
    const x = i * barWidth;
    
    // Gradient bars
    const gradient = ctx.createLinearGradient(x, canvas.height, x, canvas.height - height);
    gradient.addColorStop(0, '#00ff88');
    gradient.addColorStop(1, '#0088ff');
    
    ctx.fillStyle = gradient;
    ctx.fillRect(x, canvas.height - height, barWidth - 1, height);
    
    // Glow effect
    ctx.shadowColor = '#00ff88';
    ctx.shadowBlur = 10;
    ctx.fillRect(x, canvas.height - height, barWidth - 1, height);
    ctx.shadowBlur = 0;
  });
  
  // Axes
  ctx.strokeStyle = 'rgba(0, 255, 136, 0.3)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, canvas.height);
  ctx.lineTo(canvas.width, canvas.height);
  ctx.moveTo(0, 0);
  ctx.lineTo(0, canvas.height);
  ctx.stroke();
}

// Simulate signal
async function simulateSignal() {
  status.textContent = 'Simulating signal...';
  status.classList.add('loading');
  
  // Generate mock signal client-side first for viz
  currentSignal = Array.from({length: 512}, () => (Math.random() - 0.5) * 200);
  drawSpectrum(currentSignal);
  
  try {
    const response = await fetch('/analyze-signal', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ signal: currentSignal })
    });
    const data = await response.json();
    showResults(data);
  } catch (error) {
    status.textContent = 'Error: ' + error.message;
  }
  
  status.classList.remove('loading');
  status.textContent = 'Analysis complete!';
}

// Upload file
uploadBtn.addEventListener('click', () => fileInput.click());
fileInput.addEventListener('change', async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  
  status.textContent = 'Processing file...';
  status.classList.add('loading');
  
  const formData = new FormData();
  formData.append('file', file);
  
  try {
    const response = await fetch('/analyze-signal', {
      method: 'POST',
      body: formData
    });
    const data = await response.json();
    showResults(data);
    
    // Simulate signal viz from result
    currentSignal = data.agent_steps.filtered_signal_sample.concat(Array(502).fill(0));
    drawSpectrum(currentSignal);
  } catch (error) {
    status.textContent = 'Upload error: ' + error.message;
  }
  
  status.classList.remove('loading');
  status.textContent = 'File processed!';
});

simulateBtn.addEventListener('click', simulateSignal);

// Show results
function showResults(data) {
  results.style.display = 'block';
  
  const typeClass = data.signal_type === 'cosmic' ? 'cosmic' : 'noise';
  const confPercent = (data.confidence * 100).toFixed(1);
  
  resultContent.innerHTML = `
    <div class="signal-type ${typeClass}">${data.signal_type.toUpperCase()} SIGNAL</div>
    <div style="--conf: ${data.confidence};">Confidence: ${confPercent}%</div>
    <div style="margin: 20px 0; padding: 15px; background: rgba(0,255,136,0.05); border-radius: 8px;">
      ${data.explanation}
    </div>
    <details class="agent-steps">
      <summary>Agent Steps (debug)</summary>
      <pre>${JSON.stringify(data.agent_steps, null, 2)}</pre>
    </details>
  `;
}

