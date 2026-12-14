# ActionsBoard-Duo ストア掲載文正本（Microsoft Edge Add-ons）

> READMEと `_locales` から起こしたもので、2026-12-09 にストア側の現行文と照合済みです。
> **照合結果: この詳細説明は README 転記で、Edge の現行掲載文とは別物です。**
> 詳細本文の大書き換えは行っていないため、提出時は現行文を取り込むかこの文で
> 置き換えるかを決めてから使ってください。

## 基本情報

- ストア: Microsoft Edge Add-ons
- 公開ページ: https://microsoftedge.microsoft.com/addons/detail/coipcfklopapiieokkgdopgnkboaekla
- 製品 ID（Partner Center）: `5966b334-efd1-4bb9-b479-2294d90bcc6b`
- カテゴリ: Productivity（提出時に確定）

## 名前

- English: ActionsBoard-Duo - GitHub Actions Dashboard & Failure Monitor
- 日本語: ActionsBoard-Duo - GitHub Actionsの実行状況を一括監視

## 短い説明（_locales と一致）

> **判断待ち（2026-12-14 改名準備）:** 短い説明末尾の「Fully local / 完全ローカル」は、外とつながるため Duo へ改名する理由と矛盾する可能性があります。文面は未変更で、提出前に判断が必要です（`_locales` の説明文も同じ文言）。

English:

```text
Track GitHub Actions runs in your registered workspaces from one dashboard. Spot CI failures at a glance & jump to logs. Fully local
```

日本語:

```text
全リポジトリの GitHub Actions ワークフローの成功・失敗ステータスを一覧ダッシュボード化。CI/CDの失敗にいち早く気づき、ビルド待ち時間を削減します。完全ローカル。
```

## 詳細説明（READMEから起こしたもの）

# ActionsBoard-Duo - GitHub Actions Real-time Monitor

~ Streamline your CI/CD workflow monitoring with a smart, context-oriented, 100% local Chrome extension dashboard ~

## Overview

**ActionsBoard-Duo** is a privacy-first Chrome extension designed to monitor **GitHub Actions** workflows and GitHub Pages deployment statuses in real time.

Managing multiple repositories often leads to scattered build statuses and lost productivity during build wait times. ActionsBoard-Duo consolidates all your **ci-cd** pipelines into a unified **monitoring-dashboard**, tailored specifically to developer roles (Developer, Team Lead, Operations). Operating 100% locally without external servers, it directly interacts with the official GitHub API right from your browser.

For design philosophy and guidelines, please refer to [AGENTS.md](AGENTS.md).

## Key Features

- **Context-Oriented Monitoring Dashboard:** Seamlessly toggle between personal workflow activity (`My Activity`), workspace health, and batch operational monitoring.
- **Two-Stage Deployment & CI/CD Tracking:** Tracks both **github-actions** workflow completions and subsequent GitHub Pages deployments end-to-end.
- **Noiseless Build Failure Alerts:** Get notified immediately upon critical status changes and build failures, reducing cognitive overhead.
- **Adaptive Polling:** Automatically adjusts API polling frequency (30 seconds in foreground, reduced in background) to optimize rate limits.
- **Material Design 3 UI:** Built with a modern, intuitive, and responsive interface using Google Material 3 standards.
- **Essential DevOps Tools:** Designed for modern developer workflows without any external server dependency.

## Installation

### 🚀 Install from Microsoft Edge Add-ons (Recommended)

[Microsoft Edge Add-ons](https://microsoftedge.microsoft.com/addons/detail/coipcfklopapiieokkgdopgnkboaekla)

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

- **100% Local Execution:** Communicates exclusively with the GitHub API directly from your browser. No middleman servers, external proxies, or tracking services.
- **Zero Data Collection:** No telemetry, analytics, advertising trackers, or user data collection.
- **Pure Vanilla JS:** Built entirely with standard Web APIs and Vanilla JS without third-party runtime libraries, reducing runtime dependency risk and avoiding black-box dependencies.

## Directory Structure

- `projects/app/`: Core Chrome extension source code
- `docs/`: System design & specifications

## Disclaimer

This software is an open-source project created by an individual and is provided **"AS IS"** without any warranty of any kind.
The developer assumes no responsibility or liability for any damage, data loss, or business interruption resulting from the use of this software. Use at your own risk.

## License

[MIT License](LICENSE)

---

## 🇯🇵 日本語

### タイトル

`ActionsBoard-Duo - GitHub Actionsの実行状況を一括監視`

### 概要

**ActionsBoard-Duo** は、全リポジトリの GitHub Actions ワークフローの成功・失敗ステータスを一覧ダッシュボード化し、CI/CD の失敗にいち早く気づいてビルド待ち時間を削減するローカル完結型 Chrome 拡張機能です。

開発者、チームリード、運用保守といったユーザーのコンテキストに合わせた視点で情報を集約。外部サーバーを介さず、ブラウザから直接 GitHub API を通信する安全な設計です。

### 主要機能

- **コンテキスト指向型ダッシュボード:** 自分自身のアクティビティ（My Activity）、ワークスペース全体の健全性、運用バッチ監視など目的別に切り替え可能。
- **2段階デプロイ追跡:** ワークフローの実行完了だけでなく、GitHub Pages への反映までを一気通貫で監視。
- **ノイズレス通知:** 自分に関連するビルド失敗などの重要な状態変化のみを通知。
- **完全ローカル＆プライバシー重視:** 外部サーバー通信・データ収集・外部依存ライブラリを一切使用しない Pure Vanilla JS 構成。

### 免責事項

本ソフトウェアは個人が提供するオープンソースプロジェクトであり、いかなる種類の保証もなく「現状有姿」で提供されます。本ソフトウェアの利用により生じた損害、データ損失、または業務中断について、開発者は責任を負いません。利用は自己責任でお願いします。

---

© 2026 Masanori SATAKE

## プライバシー関連の申告メモ

- データ収集: なし。設定とデータは端末内（chrome.storage.local）に保存し、開発者のサーバーへ送信しません。
- リモートコード: 使用しません。
- 権限: storage, alarms, notifications, sidePanel
- ホスト権限: `https://api.github.com/*`、任意で `https://*/*`, `http://*/*`

## 提出時チェック

- 提出時点のストア現行文との再照合（前回照合: 2026-12-09。詳細説明は現行文と別物のため、どちらを正とするか提出時に確定）
- 短い説明と `_locales` の一致
- 申告内容と manifest 権限の一致
