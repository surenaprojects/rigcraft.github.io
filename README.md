# Rigcraft PC Builder

[![Build Status](https://github.com/surenaprojects/rigcraft.github.io/actions/workflows/deploy-pages.yml/badge.svg)](https://github.com/surenaprojects/rigcraft.github.io/actions/workflows/deploy-pages.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js Version](https://img.shields.io/badge/Node.js-22+-green.svg)](https://nodejs.org/)

[![Live Demo](https://img.shields.io/badge/Live_Demo-Rigcraft-00d4ff?style=for-the-badge&logo=githubpages&logoColor=white)](https://surenaprojects.github.io/rigcraft.github.io/)

A static, responsive PC configurator with multi-language support (English, Spanish, Russian, Simplified Chinese), dark/light themes, compatibility checks, and estimated performance metrics.

![Rigcraft PC Builder](social-preview.png)

## ✨ Features

### 🎨 User Interface

- **Multi-language support**: English, Spanish, Russian, and Simplified Chinese
- **Dark and light themes** with smooth transitions
- **Responsive design** works on desktop and mobile
- **Reduced motion support** respects user preferences

### 🔧 PC Building

- **7 component categories**: CPU, GPU, Motherboard, RAM, Storage, PSU, and Case
- **Compatibility checks** for socket, generation, and DDR version
- **Estimated power draw** calculation
- **CPU/GPU balance indicator**
- **Estimated FPS** for popular games at 720p, 1080p, 1440p, and 4K

### 🎬 Assembly Preview

- **Animated installation sequence** with realistic part placement
- **Motherboard-first installation** before other internal components
- **Air and liquid cooler** installation sequences
- **Cable routing visualization** for power, CPU, GPU, and storage
- **M.2 vs SATA** drive installation differences
- **RAM configuration** (2 or 4 modules with capacity per stick)
- **RGB/ARGB/LED lighting** effects on installed parts
- **Fan spin animation** and case front I/O details
- **Power-on sequence** after all components installed

### 📦 Component Catalog

- **CPU**: Intel Core 10th gen through Core Ultra 200S Plus (4-24 cores), AMD Ryzen 3000-9000
- **GPU**: NVIDIA GTX 10-series through RTX 50, AMD RX series through RX 9000, Intel Arc A/B
- **Motherboards**: ASUS TUF Z490 and older, various sockets
- **Memory**: DDR3/DDR4/DDR5 at varied data rates (Crucial Pro, Ballistix, and more)
- **Storage**: Samsung NVMe M.2, SATA SSDs, 3.5" SSDs, and HDDs
- **PSU**: Cooler Master (MWE, V, SFX), Corsair, ASUS, Seasonic, MSI
- **Cases**: Fixed visual shell with detailed front I/O

### 🌌 Visual Design

- **Layered starfield** with Milky Way dust band
- **Distant galaxy** background
- **Astronomy-inspired visuals** suggesting deep-space field
- **Motion respects** user's reduced-motion preference

## 🚀 Quick Start

### Prerequisites

- Node.js 22 or newer

### Run Locally

```bash
# Clone the repository
git clone https://github.com/surenaprojects/rigcraft.github.io.git
cd rigcraft.github.io

# Install dependencies
npm install

# Run tests
npm test

# Start development server
npm start
```
