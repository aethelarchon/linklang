# 🔗 LinkLang — The URL is the Program

> **A Zero-Server, Database-Free Portable URL OS.**  
> Pack entire playable micro-games, AES-256 encrypted tools, time-travel esoteric language debuggers, and interactive apps inside a single URL hash—or hide them invisibly inside the pixels of a PNG image.

🚀 **Live Demo:** [linklang-gpcf.vercel.app](https://linklang-gpcf.vercel.app)

---

## ⚡ Why LinkLang?

Most web apps depend on servers, databases, and user accounts just to share a simple form, calculator, or mini-game. **LinkLang eliminates the backend completely.**

Everything—code, state, design, encryption metadata, and expiry rules—is serialized, validated with **Zod**, compressed via **LZ-String**, and stored strictly inside the client-side URL fragment (`#p=...` or `#e=...`). Because browsers never transmit URL hashes to servers, **zero user data ever touches a backend.**

---

## 🔥 Core Capabilities

### 1. 🖼️ PNG Steganography Mode (`Stealth PNG`)
- Hide an entire compressed or encrypted application inside the **Least Significant Bits (LSB)** of a procedurally generated geometric PNG cover image using HTML5 Canvas.
- Looks like an ordinary image to the naked eye—drop it into LinkLang's **Stealth Drop** decoder to instantly extract and boot the hidden application.

### 2. 🔐 Client-Side AES-256 Encryption & Self-Destruct Timers
- Powered by the browser-native **Web Crypto API (`SubtleCrypto` AES-GCM + PBKDF2)**.
- Lock any link with a password (`#e=...`)—impossible to decrypt without the key.
- Set an optional **Self-Destruct Timestamp (`exp`)** so links automatically expire and lock permanently after a chosen time.

### 3. ⏪ Time-Travel Memory Tape Debugger
- Built-in interpreters for **Brainfuck** and **Whitespace** with a `50,000`-step infinite-loop guard.
- Inspect live memory cells, active pointers, and output streams in real time, or scrub backward and forward step-by-step like a video player.

### 4. 🕹️ Byte-Arcade & Interactive Templates
- **Byte-Arcade:** Design custom snake/maze levels and compress the entire playable game into a shareable URL.
- **Practical Micro-Apps:** Formulas/Calculators, Privacy-First Forms, Polls, and Markdown Pages—all portable and forkable (`#edit=...`).

### 5. 📊 Byte-Golf Compression Meter & QR Export
- Live payload size telemetry comparing raw JSON bytes against LZ-compressed URL lengths, alongside instant SVG QR code generation.

---

## 🛠️ Tech Stack

- **Framework:** Next.js 15 (App Router) & React 19
- **Language:** TypeScript (Strict Mode)
- **Styling:** Tailwind CSS
- **Compression & Validation:** `lz-string`, `zod`
- **Security & Media:** Native Web Crypto API (`SubtleCrypto`), HTML5 Canvas LSB Steganography, `qrcode.react`
- **Testing:** Vitest (Unit tests for codec, crypto, steganography, Brainfuck, and Whitespace engines)

---

## 🏗️ Architecture Overview

```text
src/
├── app/                  # Next.js App Router (Builder, /run executor, /about)
├── components/
│   ├── templates/        # Modular app engines (Game, BF, WS, Calc, Form, Poll, Text)
│   ├── RunnerView.tsx    # Client-side hash parser, AES decryptor & expiry guard
│   ├── StegoDrop.tsx     # Drag-and-drop PNG pixel payload extractor
│   └── LinkResult.tsx    # Byte-Golf meter, QR generator & Stealth PNG exporter
├── lib/
│   ├── codec.ts          # Payload serialization & LZ-String compression
│   ├── crypto.ts         # Web Crypto PBKDF2 + AES-GCM encryption/decryption
│   ├── stego.ts          # LSB image steganography encoder/decoder
│   ├── schema.ts         # Strict Zod schemas & type definitions
│   └── interpreters/     # Step-recording Brainfuck & Whitespace engines
└── tests/                # Vitest test suites
