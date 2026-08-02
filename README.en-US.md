# Self Translation - All-in-One Web Immersive Translation Assistant

![Version](https://img.shields.io/badge/version-1.0.0-blue) ![License](https://img.shields.io/badge/license-MIT-green) ![Authors](https://img.shields.io/badge/authors-zzyt6%20%26%20ZedongCao-orange)

**Self Translation** is an open-source Chrome browser immersive translation extension based on Large Language Models (LLM). It breaks through the stiffness of traditional machine translation, utilizing the understanding capabilities of advanced AI models like DeepSeek to provide you with accurate, fluent, and layout-preserving translation experiences.

It has been deeply optimized for **academic reading**, **document lookup**, and **GitHub browsing**

---

## ✨ Core Features

### 1. Three Immersive Translation Modes

**Effect Demonstration**
Before translation:
![Original page](assets/picture.png)


*   **📝 Inline (Original Text Replacement)**:
    *   **(Recommended)** Directly replaces page text, suitable for quickly browsing the overall meaning.
    *   ![Inline](assets/replace_picture.png)
*   **📖 Split View (Side-by-side)【Currently Under Development】**:
    *   Original text on the left, translated text on the right, synchronized scrolling.
    *   ![Split View](assets/split_picture.png)
*   **☯ Bilingual (Original-Text-Under-Translation)**:
    *   Immersive experience. Intelligently identifies webpage paragraphs and elegantly inserts translations below the original text without disrupting the original layout.
    *   ![Bilingual](assets/compare_picture.png)

### 2. ⚡️ Smart Interference-Resistant Engine

To solve the pain point of translation plugins damaging webpage layouts, we have built in filtering algorithms:

*   **Code Protection**: Automatically identifies and skips code blocks (`pre`, `code`) to prevent mistranslation of code.
*   **Navigation Filtering**: Automatically ignores top navigation bars, side menus (`nav`), maintaining clean functional areas of the website.
*   **Layout Protection**: Smartly detects "pure link lists" (such as GitHub file lists, Commit records), automatically skips translation to prevent page misalignment.
*   **Phrase Filtering**: Automatically ignores meaningless phrases like "3 days ago", "v1.0.0", providing a cleaner visual field.

### 3. 🎨 Modern UI Design

*   **Glassmorphism Style**: Brand-new dark glass panel configuration interface, extremely elegant.
*   **Smart Floating Ball**:
    *   **Idle State**: Elegant "translate" floating ball, quietly coexisting with reading.
    *   **Working State**: Shows dynamic loading circle.
    *   **Completed State**: Transforms into a "↺ Reset" button, one-click to restore original text.
*   **Custom Icons**: Supports custom images as plugin icons.

### 4. 🤖 Model Support
*   **DeepSeek AI** (Focused on providing an ultimate translation experience)

---

## 🛠️ Installation Instructions

### Method 1: Quick Install (Recommended for Beginners ⚡️)

**No additional environment setup required, ready to use after download.**

1.  **Download Plugin**: Visit the [Releases page](https://github.com/zzyt6/self_translation/releases) to download the latest `self-translation-release.zip` compression package.
2.  **Decompress Files**: Decompress the package to a folder that you will not easily delete.
3.  **Load into Chrome**:
    *   Enter `chrome://extensions` in the browser address bar and press Enter.
    *   Toggle the **"Developer mode"** switch in the top right corner.
    *   Click **"Load unpacked"** in the upper left corner.
    *   Select the folder you just decompressed.
    *   🎉 Installation complete!

### Method 2: Source Code Build (Recommended for Developers 💻)

If you want to modify the code yourself or experience the latest development version:

1.  **Environment Preparation**: Ensure Node.js (v16+) and Git are installed.
2.  **Download Source Code**:
    ```bash
    git clone https://github.com/zzyt6/self_translation.git
    ```
3.  **Install Dependencies and Build**:
    ```bash
    cd self_translation
    npm install
    npm run build
    ```
4.  **Load Plugin**:
    *   Follow the steps in Method 1, but in the last step, select the **`dist`** folder in the project directory.

---

## 🚀 Usage Guide (Must Read)

**⚠️ Note: This plugin depends on DeepSeek model capabilities. You need to prepare your own API Key to use it.**

### 1. Get DeepSeek API Key
1.  Visit [DeepSeek Open Platform](https://platform.deepseek.com/) and register/log in to your account.
2.  Enter the **API Keys** menu on the left side, click "Create new API key".
3.  Copy the generated key (usually starting with `sk-`).

### 2. Configure Plugin
1.  Click the **Self Translation** plugin icon in the top right corner of the browser.
2.  **Select Target Language**: Choose the translation target (Simplified Chinese / Traditional Chinese / English / 日本語) from the "Target language" dropdown box.
3.  Paste the DeepSeek Key you just copied into the **API Key** input box.
4.  Click the **"Save Configuration"** button at the bottom (you can choose a larger parallelism for faster translation if needed).
    *   *If you see the prompt "✨ Configuration saved successfully", the configuration is complete.*

> **💡 Tip**: If you need to use the reasoning (chain-of-thought) mode, fill in `deepseek-reasoner` in the "Model name" (which is the alias of DeepSeek V4 Flash's reasoning mode).

### 3. Start Translation

1.  Open any English webpage (recommended GitHub project page or English technical documentation).
2.  Click the **"Translate"** floating ball in the bottom right corner of the page.
3.  Wait a moment, and AI will present you with a high-quality bilingual content.

---

## 💻 Tech Stack

*   **Core**: TypeScript, HTML5, CSS3
*   **Build Tool**: Vite
*   **Framework**: Vanilla JS (no heavy framework, maintaining extreme speed and lightweight)
*   **Extension API**: Manifest V3, Chrome Scripting API

---

## 📝 Function Suggestions and Feedback

If you have any new features you would like to develop or encounter any problems, please feel free to contact the open-source authors:
📧 **Email**: zouzhenyu03@gmail.com

---

## 📄 License

[MIT License](LICENSE) © 2025 zzyt6

---
*Code by zzyt6 & ZedongCao*
