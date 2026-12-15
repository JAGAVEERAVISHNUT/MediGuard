# 💊 MediGuard – Medication Compliance & Patient Safety System

![AI Powered](https://img.shields.io/badge/AI-Powered-7C3AED?style=for-the-badge)
![Healthcare](https://img.shields.io/badge/Healthcare-Innovation-0D9488?style=for-the-badge)
![SmartBottle](https://img.shields.io/badge/SmartBottle-IoT-2563EB?style=for-the-badge)
![Status](https://img.shields.io/badge/Status-Prototype-F59E0B?style=for-the-badge)

### 💚 Making Every Dose Safer, Smarter & Simpler.

An AI-powered medication management and patient safety platform that connects prescription intelligence, medication monitoring, and smart technology to help patients stay safe and on schedule.

---

## 🚀 Live Demo

[![Open MediGuard](https://img.shields.io/badge/🚀_TRY_MEDIGUARD-Live_Demo-0D9488?style=for-the-badge)](https://mediguard-ai-build-prompt.vercel.app/)

**🌐 Application:** https://mediguard-ai-build-prompt.vercel.app/

---

## 📌 Table of Contents

- 🌍 The Problem
- 💡 Our Solution
- ✨ Key Features
- 📷 Smartphone Intelligence
- 🧴 SmartBottle Technology
- ⚙️ How It Works
- 🏗️ System Architecture
- 🛠️ Technology Stack
- 🎯 What Makes MediGuard Different
- 🚀 Live Deployment
- 💻 Getting Started
- 🔮 Future Enhancements
- ⚠️ Safety & Privacy
---


## 🌍 The Problem

Managing multiple medications every day can be confusing, especially for elderly people and patients with chronic illnesses.

Patients and caregivers often face challenges such as:

- ❌ Forgetting scheduled medication doses.
- ❌ Misunderstanding prescriptions and dosage instructions.
- ❌ Accidentally taking incorrect quantities.
- ❌ Overlooking potential drug interactions and allergy risks.
- ❌ Confusion when pharmacies dispense different medicine strengths.
- ❌ Difficulty tracking whether a scheduled dose was taken.

**Medication management should not be a daily struggle. It should be simple, reliable, and safe.**

## 💡 Our Solution

**MediGuard** is an AI-powered medication compliance and patient safety platform designed to make everyday medication management easier.

It combines prescription scanning, medication safety checks, intelligent reminders, video-based dose records, and an IoT-enabled SmartBottle into one connected ecosystem.

Our goal is simple: help patients understand their medicines, manage their schedules, and keep caregivers informed when support is needed.

## ✨ Key Features

| Feature                   | Description                                                                                     |
| ------------------------- | ----------------------------------------------------------------------------------------------- |
| 📸 Prescription OCR       | Scan prescriptions and medicine labels to extract medication information.                       |
| 💊 Medicine Comparison    | Compare prescribed and dispensed medicines and flag possible strength differences.              |
| 🛡️ Medication Safety     | Identify potential interactions, allergy conflicts, and duplicate ingredients for verification. |
| ⏰ Smart Reminders         | Receive timely medication reminders and track scheduled doses.                                  |
| 🧴 SmartBottle            | Monitor tablet removal using calibrated weight-sensing technology.                              |
| 🎥 Video Verification     | Capture a short, timestamped three-second video as supporting evidence.                         |
| 👨‍👩‍👧 Caregiver Alerts | Keep authorised family members informed about missed or unusual medication events.              |
| 📊 Dose Tracking          | Maintain medication history and adherence records.                                              |

## 📷 Smartphone Intelligence

The smartphone acts as the central control system of MediGuard.

| Smartphone Capability | Role in MediGuard                                                                               |
| --------------------- | ----------------------------------------------------------------------------------------------- |
| 📸 Camera             | Scans prescriptions and medicine labels; captures short dose-related videos.                    |
| 🎙️ Voice Assistance  | Helps patients understand reminders and medication instructions.                                |
| 🧠 On-device AI       | Can support private, low-latency processing of suitable medication information where supported. |
| 🔔 Notifications      | Sends medication reminders and authorised caregiver alerts.                                     |
| 📡 Connectivity       | Connects the app with the SmartBottle and other supported services.                             |
| 📋 Data Management    | Maintains schedules, dose records, and medication history.                                      |

## 🧴 SmartBottle Technology

**A smarter way to monitor medication removal.**

The MediGuard SmartBottle is an IoT-enabled medicine container designed to monitor how many tablets are removed during a scheduled dose.

### How does it work?

1. **Calibration:** The bottle learns the weight of a single tablet for the current batch.
2. **Monitoring:** A weight sensor measures changes in the bottle's weight.
3. **Calculation:** The system estimates the number of tablets removed.
4. **Comparison:** The detected quantity is compared with the scheduled dose.
5. **Notification:** Unusual or unexpected removal events can trigger alerts.
6. **Confirmation:** The patient confirms the dose in the application.

### SmartBottle Detection Scenarios

| Scenario                    | System Response                                     |
| --------------------------- | --------------------------------------------------- |
| ✅ Expected quantity removed | Records removal detected and requests confirmation. |
| ⚠️ Fewer tablets removed    | Prompts the patient to check the quantity.          |
| 🚨 More tablets removed     | Alerts the patient and authorised caregiver.        |
| ⏰ Unscheduled removal       | Records the event and raises an alert.              |
| ❌ Wrong bottle opened       | Flags a bottle ID mismatch.                         |
| 🔄 Refill detected          | Requests recalibration or verification.             |

**Hardware concept:** ESP32, load cell, HX711 amplifier, LED/display, and a unique bottle identification tag.

> Important: Weight changes indicate tablet removal, not confirmed ingestion. Video and sensor readings are supporting evidence; patient confirmation remains essential.

## ⚙️ How It Works

MediGuard follows a simple workflow to help patients manage their medication safely.

```mermaid
flowchart TD
    A["Patient scans prescription"] --> B["OCR extracts medicine details"]
    B --> C["Medication safety checks"]
    C --> D["Create medication schedule"]
    D --> E["Smartphone sends reminder"]
    E --> F["SmartBottle monitors tablet removal"]
    F --> G["Compare detected and expected quantity"]
    G --> H["Patient confirms dose"]
    H --> I["Update medication history"]
    I --> J["Notify caregiver when needed"]

    style A fill:#dbeafe,stroke:#2563eb,color:#111
    style C fill:#d1fae5,stroke:#059669,color:#111
    style F fill:#ede9fe,stroke:#7c3aed,color:#111
    style H fill:#fef3c7,stroke:#d97706,color:#111
```

### Workflow Explanation

1. **Scan:** Capture a prescription using the smartphone camera.
2. **Understand:** OCR extracts medicine names, strengths, and instructions.
3. **Check:** Identify potential interactions, allergy conflicts, and duplicate ingredients.
4. **Schedule:** Create a medication schedule after required verification.
5. **Remind:** The smartphone sends timely reminders.
6. **Monitor:** SmartBottle detects tablet removal using weight sensors.
7. **Confirm:** The patient confirms the medication event.
8. **Track:** Update dose history and notify authorised caregivers when necessary.

## 🏗️ System Architecture

MediGuard connects the patient, smartphone application, AI services, SmartBottle hardware, and caregiver notification system.

```mermaid

flowchart TB
    P["Patient"] --> APP["MediGuard Smartphone Application"]

    APP --> CAM["Camera and Prescription OCR"]
    APP --> AI["AI and Medication Safety Engine"]
    APP --> REM["Reminder and Notification System"]
    APP --> VID["Video Capture and Dose Records"]

    APP <--> SB["SmartBottle"]

    SB --> ESP["ESP32 Controller"]
    ESP --> SENSOR["Load Cell and HX711"]
    ESP --> DISP["LED or Display"]

    CAM --> DB[("Medication Database")]
    AI --> DB
    VID --> DB
    SB --> DB
    REM --> CG["Authorised Caregiver"]

    style P fill:#dbeafe,stroke:#2563eb,color:#111
    style APP fill:#ccfbf1,stroke:#0d9488,color:#111
    style SB fill:#ede9fe,stroke:#7c3aed,color:#111
    style DB fill:#fef3c7,stroke:#d97706,color:#111
    style CG fill:#dcfce7,stroke:#16a34a,color:#111
```

### Architecture Components

| Component | Responsibility |
|---|---|
| Patient | Uses the MediGuard application. |
| Smartphone App | Central interface for all medication activities. |
| Camera & OCR | Reads prescriptions and medicine labels. |
| AI Engine | Supports medicine information analysis and safety checks. |
| SmartBottle | Monitors tablet removal using weight sensors. |
| ESP32 | Processes sensor readings and communicates with the app. |
| Database | Stores medication schedules and dose records. |
| Caregiver System | Receives authorised medication-related alerts. |

## 🛠️ Technology Stack

The following technologies represent the intended development architecture. Actual integrations may vary by prototype implementation.

| Layer         | Technology                                       |
| ------------- | ------------------------------------------------ |
| Frontend      | Next.js, React, TypeScript                       |
| Styling       | Tailwind CSS, shadcn/ui                          |
| Visualisation | Recharts                                         |
| AI / OCR      | OCR and AI-based medicine information processing |
| Hardware      | ESP32, Load Cell, HX711                          |
| Connectivity  | API-based communication                          |
| Deployment    | Vercel                                           |

## 🎯 What Makes MediGuard Different?

Most medication reminder applications focus mainly on notifying patients when it is time to take medicine.

MediGuard aims to go further by combining:

- 🧠 Prescription understanding and medicine comparison.
- 🛡️ Medication safety and potential risk detection.
- 🧴 Physical tablet-removal monitoring through SmartBottle.
- 🎥 Timestamped video records as supporting evidence.
- 👨‍👩‍👧 Patient confirmation and caregiver involvement.

**MediGuard connects digital medication management with physical monitoring to create a more complete patient safety experience.**

## 🚀 Live Deployment

🔗 **Live Website:** [https://mediguard-ai-build-prompt.vercel.app/](https://mediguard-ai-build-prompt.vercel.app/)

Explore the MediGuard prototype and experience its medication management interface.

## 💻 Getting Started

Follow these steps to run the project locally.

### Prerequisites

- Node.js (LTS version recommended)
- npm, yarn, or pnpm
- Git

### Installation

**1. Clone the repository**

```bash
git clone https://github.com/YOUR_USERNAME/YOUR_REPOSITORY.git
```

**2. Navigate to the project directory**

```bash
cd YOUR_REPOSITORY
```

**3. Install dependencies**

```bash
npm install
```

**4. Start the development server**

```bash
npm run dev
```

**5. Open the application**

Visit:

```text
http://localhost:3000
```

> Add the required environment variables to your local `.env.local` file if your integrations need API credentials. Never commit API keys or secrets to GitHub.

## 🔮 Future Enhancements

- 🔬 Improved prescription OCR for handwritten prescriptions.
- 📡 Real-time SmartBottle hardware integration.
- 🎙️ Multilingual voice assistance.
- 🧠 Privacy-focused on-device AI capabilities.
- 🏥 Pharmacist review and verification portal.
- 📈 Advanced medication adherence analytics.
- 🔐 Stronger patient consent and secure health-data management.

## ⚠️ Safety & Privacy

MediGuard is a prototype intended to support medication management, not replace professional medical advice.

- Medication interactions and allergy alerts require reliable, validated clinical data.
- Unclear prescription information must be verified by a qualified professional.
- Medicine substitutions and dosage calculations must not be automatically approved without appropriate verification.
- SmartBottle readings and videos cannot independently prove that medication was swallowed.
- Patient consent and appropriate access controls are required for video and caregiver information.
