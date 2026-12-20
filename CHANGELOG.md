# Changelog

## [1.4.13] - 2026-12-20

### English

- Rewrote the privacy policy page (`projects/web/privacy.html`) in the series-standard structure (basic policy, stored data, external transmission, permissions, retention and deletion, third-party provision, policy changes, contact), based on the actual implementation: data is stored only in `chrome.storage.local`, and the only external communication is a direct connection to the GitHub API (`api.github.com`, or a user-specified GitHub Enterprise instance) with no relay server. The README Privacy badge now links to the published privacy policy page. No behaviour change, and no store submission for this version.

### 日本語

- プライバシーポリシーページ（`projects/web/privacy.html`）をシリーズ標準の節構成（基本方針、扱うデータと保存場所、外部送信、権限の利用目的、保持と削除、第三者提供、ポリシーの変更、問い合わせ）へ書き換えました。内容は実態に基づき、保存先は `chrome.storage.local` のみ、外部通信は GitHub API（`api.github.com`、または利用者が指定した GitHub Enterprise インスタンス）への中継サーバーなしの直接接続だけであることを明記しています。README の Privacy バッヂのリンク先も公開中のプライバシーポリシーページへ統一しました。動作の変更はなく、この版はストアへ提出しません。

## [1.4.12] - 2026-12-14

### English

- Renamed the extension from ActionsBoard-Solo to ActionsBoard-Duo: this extension connects to the GitHub API, so it does not fit the Solo series promise of not connecting to anything. Display names, documentation, and store listing text were updated, and the "Fully local" wording was replaced with "No relay server" phrasing to match the rename; the extension ID, stored settings, and repository name are unchanged, and there is no behaviour change. Store submission is pending a separate decision.

### 日本語

- 拡張機能名を ActionsBoard-Solo から ActionsBoard-Duo へ改名しました。GitHub API と通信する拡張であり、「つながない」という Solo シリーズの約束に合わないためです。表示名・文書・ストア掲載文を更新し、「完全ローカル」の表記は改名に合わせて「中継サーバーなし」の表現へ差し替えました。拡張ID・保存済み設定・リポジトリ名は変更していません。動作の変更はなく、ストアへの提出は別途判断します。

## [1.4.11] - 2026-12-09

### English

- Reconciled the canonical store listing text under `store-listing/` against the live store text (2026-12-09) and recorded the result in both files: the detailed description in `edge.md` is a transcription of the README and differs from the live Edge listing, so which text wins must be decided at submission time (the body was not rewritten). Also fixed clear errors: the Chrome Web Store link in the `edge.md` installation section now points to Microsoft Edge Add-ons, the Edge public page URL and product ID were added, the Japanese name in the detailed description was unified to the `_locales` name (「GitHub Actionsの実行状況を一括監視」) in both files, and the collapsed host-permission notation was restored with code formatting. No behaviour change, and no store submission for this version.

### 日本語

- ストア掲載文の正本（`store-listing/`）をストア側の現行文と照合し（2026-12-09）、結果を両ファイルに記録しました。`edge.md` の詳細説明は README 転記で Edge の現行掲載文とは別物であり、どちらを正とするかは提出時に決める必要があります（本文の大書き換えは行っていません）。あわせて明らかな誤りを直しました。`edge.md` のインストール節の Chrome ウェブストアへのリンクを Microsoft Edge アドオンへ差し替えて Edge 公開ページの URL と製品 ID を追加し、両ファイルの詳細説明内の日本語名を `_locales` の名前（「GitHub Actionsの実行状況を一括監視」）に統一し、崩れていたホスト権限の表記をコード表記に戻しました。動作の変更はなく、この版はストアへ提出しません。

## [1.4.10] - 2026-12-09

### English

- Expanded the Japanese README to a full translation with the same sections as the English text, and added a language switch. No behaviour change.

### 日本語

- README の日本語を、英語と同じ節構成の全文に拡張し、言語切替を追加しました。動作の変更はありません。

## [1.4.9] - 2026-12-08

### English

- Added the store-listing source of truth under `store-listing/` (Chrome / Edge). No behaviour change.

### 日本語

- ストア掲載文の正本を `store-listing/`（Chrome / Edge）に追加しました。動作の変更はありません。

## [1.4.8] - 2026-12-08

### English

- Replaced the browser's built-in alert and confirmation dialogs on the options page with the extension's own dialog, matching the existing modal style.
- Confirmed that the popup already guides first-time users (no account or workspace registered) to the settings page from its empty state.

### 日本語

- 設定画面で使っていたブラウザ標準の警告・確認ダイアログを、既存のモーダルと同じ見た目の自前ダイアログに置き換えました。
- 初回利用時（アカウント・ワークスペース未登録）にポップアップの空状態から設定画面へ進める導線が既にあることを確認しました。
