# SpaceSignal AI – Radio Signal Analyzer

## Overview

Simulates detection and analysis of space radio signals for amateur radio astronomy enthusiasts. Features agentic AI for signal classification, noise filtering, and explanations.

## Tech Stack

- Frontend: HTML, CSS, JavaScript (Canvas for spectrum visualization)
- Backend: Node.js (Express)
- Data: Mock signal data (no real hardware required)

## Features

- Upload signal file or simulate random signal
- Real-time frequency spectrum visualization
- AI Agents:
  - **Signal Classifier Agent**: Detects signal type (noise / cosmic)
  - **Noise Filter Agent**: Filters noise
  - **Explanation Agent**: Provides analysis
- Space-themed UI

## Quick Start

1. Install dependencies: `npm install`
2. Start server: `npm start` or `npm run dev`
3. Open `http://localhost:3000` in browser

## API

- `POST /analyze-signal`
  - Body: `{ signal: [array of numbers] }` or `multipart/form-data` file upload
  - Response: `{ signal_type, explanation, confidence, agent_steps }`

## Credits

Jayaditya Malviya

**For amateur radio astronomy simulations.**
