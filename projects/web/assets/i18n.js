const i18n = {
  ja: {
    title: 'ActionsBoard-Duo - GitHub Actions ダッシュボード',
    subtitle: '自分専用の視点で GitHub Actions をスマートに監視',
    about_title: 'プロジェクト概要',
    about_p1:
      'ActionsBoard-Duo は、GitHub Actions の実行状態と GitHub Pages のデプロイステータスをリアルタイムで追跡し、開発者の「待ち時間」を最小化するための Chrome 拡張機能です。',
    about_p2:
      '複数リポジトリを跨ぐプロジェクトにおいて、情報が分散しがちな GitHub Actions の状態を、ユーザーの役割（開発者、チームリード、運用保守）に合わせた「コンテキスト指向」の視点で集約します。',
    features_title: '主な特徴',
    feature1_title: 'コンテキスト指向型',
    feature1_p:
      '自分のアクティビティ、チーム全体の健全性、運用監視など、目的に合わせた表示モードの切り替えが可能です。',
    feature2_title: '2段階デプロイ追跡',
    feature2_p:
      'Actions の完了だけでなく、その後の GitHub Pages への反映（デプロイ完了）までを一気通貫で監視します。',
    feature3_title: '中継サーバーなし・プライバシー',
    feature3_p:
      'GitHub PATや設定データはすべてブラウザ内に保存。中継サーバーを介さず、GitHub API と直接通信します。',
    feature4_title: 'アダプティブ・ポーリング',
    feature4_p: '利用状況に応じて API 通信頻度を最適化。通知も最小限の認知負荷で受け取れます。',
    cta_title: '今すぐ始めましょう',
    cta_p: 'Microsoft Edge アドオンから無料でインストールできます。',
    links_title: 'リンク',
    link_usage: '使いかたガイド',
    link_privacy: 'プライバシーポリシー',
    link_repo: 'GitHub リポジトリ',
    nav_home: 'ホーム',
    nav_usage: '使いかた',
    nav_privacy: 'プライバシー',
    privacy_doc_title: 'プライバシーポリシー - ActionsBoard-Duo',
    privacy_title: 'プライバシーポリシー',
    privacy_meta:
      '対象拡張機能: ActionsBoard-Duo / 最終更新日: 2026年12月20日 / 開発者: masanori-satake',
    privacy_intro:
      'ActionsBoard-Duo（以下「本拡張機能」）は、中継サーバーなし（No Relay Server）で動作します。通信は利用者のブラウザから GitHub API へ直接行われ、開発者のサーバーを経由することはありません。',
    privacy_s1_h: '1. 基本方針',
    privacy_s1_p:
      '開発者は、利用者のデータを収集しません。本拡張機能には、テレメトリ、アクセス解析、広告、クラッシュレポート送信、利用者追跡のいずれも含まれていません。',
    privacy_s2_h: '2. 扱うデータと保存場所',
    privacy_s2_p:
      '本拡張機能が扱うデータは、すべて利用者のブラウザ内の chrome.storage.local に保存されます。chrome.storage.sync による同期や IndexedDB への保存は行いません。保存されるのは次のデータです。',
    privacy_s2_li1: '認証設定: 設定名、GitHub のアクセストークン（PAT）、API の接続先 URL',
    privacy_s2_li2:
      'ワークスペース設定（リポジトリの所有者・名前、ワークフロー）、通知設定、表示モード、取得した GitHub のログイン名',
    privacy_s2_li3:
      '取得結果のキャッシュ: ワークフローの実行状態と履歴、GitHub Pages のデプロイ状態',
    privacy_s3_h: '3. 外部送信',
    privacy_s3_p:
      '本拡張機能の外部通信は、利用者が指定した GitHub API への直接接続だけです。中継サーバーや外部プロキシは使いません。接続先は次のいずれかです。',
    privacy_s3_li1: '既定の接続先: api.github.com（GitHub 公式 API）',
    privacy_s3_li2:
      '利用者が認証設定で指定した GitHub Enterprise（GHE）インスタンスの API 接続先（そのホストへのアクセス権限を利用者が許可した場合のみ）',
    privacy_s3_p2:
      'これらの接続先へ送るのは、認証のためのアクセストークン（Authorization ヘッダー）と、状態を取得するリポジトリの所有者・名前、ワークフローを特定する情報を含む API リクエストです（ログイン名、ワークフロー一覧、実行状態、GitHub Pages のデプロイ状態、失敗したジョブの情報の取得）。上記以外の送信先との通信は行いません。',
    privacy_s4_h: '4. 権限の利用目的',
    privacy_s4_li1: 'storage: 設定と取得結果のキャッシュをブラウザ内に保存するため',
    privacy_s4_li2: 'alarms: ワークフローの実行状態を定期的に取得するため',
    privacy_s4_li3: 'notifications: ワークフローの失敗やデプロイ完了を知らせるため',
    privacy_s4_li4: 'sidePanel: ダッシュボードをサイドパネルに表示するため',
    privacy_s4_li5:
      'host_permissions（https://api.github.com/*）: GitHub 公式 API と直接通信するため',
    privacy_s4_li6:
      'optional_host_permissions（https://*/*、http://*/*）: 利用者が指定した GHE インスタンスのホストへ、その都度許可を得て接続するため',
    privacy_s5_h: '5. 保持と削除',
    privacy_s5_p:
      '保存されたデータは、利用者が設定画面で削除またはリセットするまで、あるいは本拡張機能をアンインストールするまで、ブラウザ内に保持されます。リセットでは保存データがすべて消去されます。同期は行わないため、本拡張機能がデータを他の端末へ複製することはありません。設定のエクスポートは利用者の操作でのみ行われ、エクスポートファイルにアクセストークンは含まれません。',
    privacy_s6_h: '6. 第三者提供',
    privacy_s6_p:
      '開発者が利用者のデータを第三者に提供することはありません。アクセストークンと API リクエストの送信先は、利用者が指定した GitHub（または GHE インスタンス）だけであり、その取り扱いは当該サービスのポリシーに従います。',
    privacy_s7_h: '7. ポリシーの変更',
    privacy_s7_p: '本ポリシーを変更する場合は、本ページを更新し、最終更新日を改めます。',
    privacy_s8_h: '8. 問い合わせ',
    privacy_s8_p: '本ポリシーに関する問い合わせは、GitHub リポジトリの',
    privacy_s8_link: 'Issues',
    privacy_s8_p2: 'へお願いします。',
    back_home: 'ホームに戻る',
    usage_title: 'ActionsBoard-Duo の使いかた',
    usage_step1_t: '1. アカウントの設定',
    usage_step1_p:
      '拡張機能のオプション画面から、GitHub の Personal Access Token (PAT) を登録します。リポジトリの読み取り権限が必要です。',
    usage_step2_t: '2. ワークスペースの追加',
    usage_step2_p:
      '監視したいリポジトリをワークスペースとして登録します。リポジトリURLを貼り付けるだけで、ワークフローを自動検出します。',
    usage_step3_t: '3. ダッシュボードの利用',
    usage_step3_p: 'サイドパネルまたはポップアップで、各ワークフローの稼働状況を確認できます。',
    usage_step4_t: '4. モードの切り替え',
    usage_step4_p:
      '「My Activity」「ワークスペース」「運用保守」の3つのモードを切り替えて、目的に最適な情報を表示します。',
    language_label: '言語',
    lang_ja: '日本語',
    lang_en: 'English',
  },
  en: {
    title: 'ActionsBoard-Duo - GitHub Actions Dashboard',
    subtitle: 'Smart monitoring of GitHub Actions from your own perspective',
    about_title: 'Project Overview',
    about_p1:
      "ActionsBoard-Duo is a Chrome extension that tracks the execution status of GitHub Actions and GitHub Pages deployment status in real-time, minimizing 'wait time' for developers.",
    about_p2:
      "It aggregates information from multiple repositories in a 'context-oriented' view tailored to the user's role (Developer, Team Lead, Operations).",
    features_title: 'Key Features',
    feature1_title: 'Context-Oriented',
    feature1_p:
      'Switch between display modes based on your needs, such as My Activity, Workspace, or Operations.',
    feature2_title: 'Two-Stage Deployment Tracking',
    feature2_p:
      'Monitors everything from Actions completion to the subsequent GitHub Pages reflection (deployment complete).',
    feature3_title: 'No Relay Server & Private',
    feature3_p:
      'GitHub PATs and configuration data are stored within the browser. No relay server — talks directly to the GitHub API.',
    feature4_title: 'Adaptive Polling',
    feature4_p:
      'Optimizes API communication frequency based on usage. Receive notifications with minimal cognitive load.',
    cta_title: 'Get Started Now',
    cta_p: 'Available for free on Microsoft Edge Add-ons.',
    links_title: 'Links',
    link_usage: 'Usage Guide',
    link_privacy: 'Privacy Policy',
    link_repo: 'GitHub Repository',
    nav_home: 'Home',
    nav_usage: 'Usage',
    nav_privacy: 'Privacy',
    privacy_doc_title: 'Privacy Policy - ActionsBoard-Duo',
    privacy_title: 'Privacy Policy',
    privacy_meta:
      'Extension: ActionsBoard-Duo / Last updated: December 20, 2026 / Developer: masanori-satake',
    privacy_intro:
      'ActionsBoard-Duo ("this extension") works with no relay server. All communication goes directly from your browser to the GitHub API and never passes through a server operated by the developer.',
    privacy_s1_h: '1. Basic Policy',
    privacy_s1_p:
      'The developer does not collect any user data. This extension contains no telemetry, analytics, advertising, crash reporting, or user tracking.',
    privacy_s2_h: '2. Data Handled and Where It Is Stored',
    privacy_s2_p:
      'All data handled by this extension is stored in chrome.storage.local inside your browser. It does not use chrome.storage.sync or IndexedDB. The stored data is:',
    privacy_s2_li1:
      'Authentication settings: setting name, GitHub personal access token (PAT), and API base URL',
    privacy_s2_li2:
      'Workspace settings (repository owner and name, workflows), notification settings, display mode, and the fetched GitHub login name',
    privacy_s2_li3:
      'Cache of fetched results: workflow run status and history, and GitHub Pages deployment status',
    privacy_s3_h: '3. External Transmission',
    privacy_s3_p:
      'The only external communication by this extension is a direct connection to the GitHub API you specify. No relay server or external proxy is used. The destination is one of the following:',
    privacy_s3_li1: 'Default destination: api.github.com (the official GitHub API)',
    privacy_s3_li2:
      'The API endpoint of a GitHub Enterprise (GHE) instance you specify in the authentication settings (only after you grant access permission for that host)',
    privacy_s3_p2:
      'What is sent to these destinations is your access token for authentication (Authorization header) and API requests that identify the repository owner, repository name, and workflow whose status is being fetched (login name, workflow list, run status, GitHub Pages deployment status, and failed job details). No communication with any other destination takes place.',
    privacy_s4_h: '4. Purpose of Permissions',
    privacy_s4_li1: 'storage: to store settings and the cache of fetched results in your browser',
    privacy_s4_li2: 'alarms: to fetch workflow run status periodically',
    privacy_s4_li3: 'notifications: to notify you of workflow failures and completed deployments',
    privacy_s4_li4: 'sidePanel: to show the dashboard in the side panel',
    privacy_s4_li5:
      'host_permissions (https://api.github.com/*): to communicate directly with the official GitHub API',
    privacy_s4_li6:
      'optional_host_permissions (https://*/*, http://*/*): to connect, with your permission each time, to the host of a GHE instance you specify',
    privacy_s5_h: '5. Retention and Deletion',
    privacy_s5_p:
      'Stored data remains in your browser until you delete or reset it on the settings page, or uninstall this extension. Resetting erases all stored data. Because no sync is used, this extension never copies your data to other devices. Settings are exported only by your own action, and exported files do not contain your access token.',
    privacy_s6_h: '6. Provision to Third Parties',
    privacy_s6_p:
      'The developer does not provide your data to any third party. Your access token and API requests are sent only to GitHub (or the GHE instance) that you specify, and their handling there is governed by that service\u2019s policies.',
    privacy_s7_h: '7. Changes to This Policy',
    privacy_s7_p:
      'If this policy changes, this page will be updated and the last-updated date revised.',
    privacy_s8_h: '8. Contact',
    privacy_s8_p: 'For questions about this policy, please use the',
    privacy_s8_link: 'Issues',
    privacy_s8_p2: 'page of the GitHub repository.',
    back_home: 'Back to Home',
    usage_title: 'How to Use ActionsBoard-Duo',
    usage_step1_t: '1. Account Configuration',
    usage_step1_p:
      "Register your GitHub Personal Access Token (PAT) from the extension's options page. Repository read access is required.",
    usage_step2_t: '2. Adding Workspaces',
    usage_step2_p:
      'Register repositories you want to monitor as workspaces. Simply paste the repository URL to automatically detect workflows.',
    usage_step3_t: '3. Using the Dashboard',
    usage_step3_p: 'Check the status of each workflow in the side panel or popup.',
    usage_step4_t: '4. Switching Modes',
    usage_step4_p:
      "Switch between 'My Activity', 'Workspace', and 'Operations' modes to display information best suited for your purpose.",
    language_label: 'Language',
    lang_ja: '日本語',
    lang_en: 'English',
  },
};

function getLanguage() {
  const saved = localStorage.getItem('actionsboard_lang');
  if (saved && (saved === 'ja' || saved === 'en')) {
    return saved;
  }
  return navigator.language?.startsWith('ja') ? 'ja' : 'en';
}

function setLanguage(lang) {
  if (lang === 'ja' || lang === 'en') {
    localStorage.setItem('actionsboard_lang', lang);
    updateContent();
  }
}

function updateContent() {
  const lang = getLanguage();
  document.documentElement.lang = lang;
  const texts = i18n[lang] || i18n.en;

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (texts[key]) {
      el.textContent = texts[key];
    }
  });

  const select = document.getElementById('lang-select');
  if (select) {
    select.value = lang;
    select.setAttribute('aria-label', texts.language_label);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  updateContent();
  const select = document.getElementById('lang-select');
  if (select) {
    select.addEventListener('change', (e) => {
      setLanguage(e.target.value);
    });
  }
});
