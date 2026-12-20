# ActionsBoard-Duo - GitHub Actions Real-time Monitor

[![version](https://img.shields.io/badge/version-1.4.13-blue)](projects/app/manifest.json)
[![Chrome Web Store](https://img.shields.io/chrome-web-store/v/oofegjdjnldkikigimkadlleaiolionm?logo=google-chrome&logoColor=white&label=Chrome%20Web%20Store)](https://chromewebstore.google.com/detail/oofegjdjnldkikigimkadlleaiolionm)
[![License](https://img.shields.io/badge/license-MIT-green)](LICENSE)
[![Privacy: No Relay Server](https://img.shields.io/badge/Privacy-No%20Relay%20Server-brightgreen)](https://masanori-satake.github.io/ActionsBoard-Solo/privacy.html)

<p align="center">
  <strong>Language / 言語:</strong> <a href="#english">English</a> | <a href="#japanese">日本語</a>
</p>

---

<a id="english"></a>

## English

~ Streamline your CI/CD workflow monitoring with a smart, context-oriented Chrome extension dashboard — no relay server ~

## Overview

**ActionsBoard-Duo** is a privacy-first Chrome extension designed to monitor **GitHub Actions** workflows and GitHub Pages deployment statuses in real time.

Managing multiple repositories often leads to scattered build statuses and lost productivity during build wait times. ActionsBoard-Duo consolidates all your **ci-cd** pipelines into a unified **monitoring-dashboard**, tailored specifically to developer roles (Developer, Team Lead, Operations). With no relay server in between, it talks directly to the official GitHub API right from your browser.

For design philosophy and guidelines, please refer to [AGENTS.md](AGENTS.md).

## Key Features

- **Context-Oriented Monitoring Dashboard:** Seamlessly toggle between personal workflow activity (`My Activity`), workspace health, and batch operational monitoring.
- **Two-Stage Deployment & CI/CD Tracking:** Tracks both **github-actions** workflow completions and subsequent GitHub Pages deployments end-to-end.
- **Noiseless Build Failure Alerts:** Get notified immediately upon critical status changes and build failures, reducing cognitive overhead.
- **Adaptive Polling:** Automatically adjusts API polling frequency (30 seconds in foreground, reduced in background) to optimize rate limits.
- **Material Design 3 UI:** Built with a modern, intuitive, and responsive interface using Google Material 3 standards.
- **Essential DevOps Tools:** Designed for modern developer workflows without any external server dependency.

## Installation

### 🚀 Install from Chrome Web Store (Recommended)

[![Available in the Chrome Web Store](projects/web/assets/chrome-web-store-badge.png)](https://chromewebstore.google.com/detail/oofegjdjnldkikigimkadlleaiolionm)

### 🛠️ Install from Source Code

1. Clone or download this repository.
2. Open the extensions page in your browser (`chrome://extensions`).
3. Enable "Developer mode" in the top right.
4. Click "Load unpacked" and select the `projects/app` folder.

## How to Use

1. Open Extension Options and configure your GitHub Personal Access Token (PAT).
2. Register target repositories as Workspaces.
3. View real-time workflow statuses in the popup or side panel.

## 🔒 Privacy & Security

ActionsBoard-Duo is engineered with a strict **Privacy-First** architecture:

- **No Relay Server:** Communicates exclusively with the GitHub API directly from your browser. No middleman servers, external proxies, or tracking services.
- **Zero Data Collection:** No telemetry, analytics, advertising trackers, or user data collection.
- **Pure Vanilla JS:** Built entirely with standard Web APIs and Vanilla JS without third-party runtime libraries, reducing runtime dependency risk and avoiding black-box dependencies.

See the [Privacy Policy](https://masanori-satake.github.io/ActionsBoard-Solo/privacy.html) for details on stored data, external communication, and permissions.

## Directory Structure

- `projects/app/`: Core Chrome extension source code
- `docs/`: System design & specifications

## Disclaimer

This software is an open-source project created by an individual and is provided **"AS IS"** without any warranty of any kind.
The developer assumes no responsibility or liability for any damage, data loss, or business interruption resulting from the use of this software. Use at your own risk.

## License

[MIT License](LICENSE)

---

<a id="japanese"></a>

## 日本語

### 概要

**ActionsBoard-Duo** は、GitHub Actions のワークフローと GitHub Pages のデプロイ状況をリアルタイムに監視する、プライバシー重視の Chrome 拡張機能です。

複数のリポジトリを扱うと、ビルドの状態があちこちに散らばり、ビルド待ちの間に集中が途切れがちです。ActionsBoard-Duo は CI/CD の状況を一つのダッシュボードにまとめ、開発者・チームリード・運用担当といった役割に合わせた見方で表示します。中継サーバーを介さず、ブラウザから直接 GitHub API と通信します。

設計方針については [AGENTS.md](AGENTS.md) を参照してください。

### 主な機能

- **文脈に合わせた監視ダッシュボード:** 自分の作業（`My Activity`）、ワークスペース全体の状態、運用のまとめ監視を切り替えて表示できます。
- **CI/CD とデプロイの2段階追跡:** GitHub Actions のワークフロー完了だけでなく、その後の GitHub Pages への反映まで追跡します。
- **静かな失敗通知:** 重要な状態変化やビルド失敗をすぐに知らせ、気にし続ける負担を減らします。
- **適応型ポーリング:** API の確認間隔を自動で調整します（前面では30秒、背面では間隔を広げます）。API の利用上限に配慮した動作です。
- **Material Design 3 の UI:** Google の Material 3 に沿った、見やすく分かりやすい画面です。
- **外部サーバー不要:** 開発の流れにそのまま組み込める、サーバー依存のない道具です。

### インストール

#### 🚀 Chrome ウェブストアから（推奨）

[![Chrome ウェブストアで入手](projects/web/assets/chrome-web-store-badge.png)](https://chromewebstore.google.com/detail/oofegjdjnldkikigimkadlleaiolionm)

#### 🛠️ ソースコードから

1. このリポジトリをクローンまたはダウンロードします。
2. ブラウザで拡張機能の管理ページ（`chrome://extensions`）を開きます。
3. 右上の「デベロッパー モード」をオンにします。
4. 「パッケージ化されていない拡張機能を読み込む」をクリックし、`projects/app` フォルダを選択します。

### 使い方

1. 拡張機能のオプションを開き、GitHub の Personal Access Token（PAT）を設定します。
2. 監視したいリポジトリをワークスペースとして登録します。
3. ポップアップまたはサイドパネルで、ワークフローの状態をリアルタイムに確認します。

### 🔒 プライバシーとセキュリティ

ActionsBoard-Duo は、プライバシーを最優先に設計しています。

- **中継サーバーなし:** ブラウザから GitHub API と直接通信します。中継サーバーや外部プロキシ、追跡サービスは使いません。
- **データ収集なし:** 利用状況の送信、アクセス解析、広告トラッカー、ユーザーデータの収集は行いません。
- **Pure Vanilla JS:** 標準の Web API と Vanilla JS だけで作られており、外部ライブラリへの依存がありません。

保存データ、外部通信、権限の詳細は[プライバシーポリシー](https://masanori-satake.github.io/ActionsBoard-Solo/privacy.html)を参照してください。

### ディレクトリ構成

- `projects/app/`: Chrome 拡張機能の本体
- `docs/`: 設計と仕様

### 免責事項

本ソフトウェアは個人が提供するオープンソースプロジェクトであり、いかなる種類の保証もなく「現状有姿」で提供されます。本ソフトウェアの利用により生じた損害、データ損失、または業務中断について、開発者は責任を負いません。利用は自己責任でお願いします。

### ライセンス

[MIT License](LICENSE)

---

© 2026 Masanori SATAKE

ストア掲載文の正本: [store-listing/](store-listing/)
