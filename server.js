const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Mock signal generation
function generateMockSignal(type = 'random', length = 1024) {
  const signal = [];
  for (let i = 0; i < length; i++) {
    if (type === 'cosmic') {
      // Simulate cosmic signal with peaks
      signal.push(Math.sin(i * 0.1) * 50 + (Math.random() - 0.5) * 20 + Math.sin(i * 0.05) * 30);
    } else if (type === 'noise') {
      signal.push((Math.random() - 0.5) * 100);
    } else {
      signal.push((Math.random() - 0.5) * 100);
    }
  }
  return signal;
}

// Agent 1: Noise Filter Agent
function noiseFilterAgent(signal) {
  const filtered = signal.map((val, i) => {
    // Simple moving average filter
    const window = 5;
    const start = Math.max(0, i - window);
    const end = Math.min(signal.length, i + window + 1);
    const avg = signal.slice(start, end).reduce((a, b) => a + b, 0) / (end - start);
    return val - avg * 0.3; // Attenuate noise
  });
  return filtered;
}

// Agent 2: Signal Classifier Agent
function signalClassifierAgent(signal) {
  const energy = signal.reduce((sum, val) => sum + val * val, 0) / signal.length;
  const dominantFreq = detectDominantFreq(signal);
  const isCosmic = energy > 800 || dominantFreq > 0.05;
  const confidence = Math.min(0.95, energy / 2000);
  return {
    type: isCosmic ? 'cosmic' : 'noise',
    confidence: confidence
  };
}

// Helper: FFT-like dominant frequency detection (simplified)
function detectDominantFreq(signal) {
  let maxPower = 0;
  let maxFreq = 0;
  for (let f = 1; f < 20; f++) {
    let power = 0;
    for (let i = 0; i < signal.length; i++) {
      power += signal[i] * Math.sin(2 * Math.PI * f * i / signal.length);
    }
    if (power > maxPower) {
      maxPower = power;
      maxFreq = f / 10;
    }
  }
  return maxFreq;
}

// Agent 3: Explanation Agent
function explanationAgent(type, confidence, filteredSignal) {
  const explanations = {
    cosmic: `Detected cosmic radio signal at dominant frequency ~${detectDominantFreq(filteredSignal).toFixed(3)} Hz. Likely from extraterrestrial source like pulsars or cosmic microwave background. Confidence: ${Math.round(confidence * 100)}%.`,
    noise: `Classified as terrestrial/interstellar noise. No significant periodic patterns detected. Confidence: ${Math.round(confidence * 100)}%. Recommend re-scan.`
  };
  return explanations[type];
}

// POST /analyze-signal
const upload = multer({ dest: 'uploads/' });
app.post('/analyze-signal', upload.single('file'), (req, res) => {
  let signal = req.body.signal ? JSON.parse(req.body.signal) : generateMockSignal();
  
  if (req.file) {
    // Simulate reading uploaded file as signal data
    signal = generateMockSignal('random', 1024); // Mock for now
    fs.unlinkSync(req.file.path); // Clean up
  }

  // Agent steps
  const filtered = noiseFilterAgent(signal);
  const classification = signalClassifierAgent(filtered);
  const explanation = explanationAgent(classification.type, classification.confidence, filtered);

  res.json({
    signal_type: classification.type,
    explanation,
    confidence: classification.confidence,
    agent_steps: {
      raw_signal_length: signal.length,
      filtered_signal_sample: filtered.slice(0, 10),
      classification_details: { energy: Math.round(signal.reduce((sum, v) => sum + v*v, 0)/signal.length), dominant_freq: detectDominantFreq(filtered) }
    }
  });
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});

