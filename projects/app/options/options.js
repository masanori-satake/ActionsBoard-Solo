/**
 * ActionsBoard-Solo Options Script
 */

document.addEventListener('DOMContentLoaded', async () => {
  const elements = {
    authList: document.getElementById('auth-list'),
    addAuthBtn: document.getElementById('add-auth'),
    workspaceList: document.getElementById('workspace-list'),
    addWorkspaceBtn: document.getElementById('add-workspace'),
    addWorkspaceRepoBtn: document.getElementById('add-workspace-repo'),
    toast: document.getElementById('toast'),
    modal: document.getElementById('modal'),
    modalTitle: document.getElementById('modal-title'),
    errorMsg: document.getElementById('error-msg'),
    modalContent: document.getElementById('modal-content'),
    modalSave: document.getElementById('modal-save'),
    modalCancel: document.getElementById('modal-cancel'),
    notifScope: document.getElementById('notif-scope'),
    notifWorkspacesContainer: document.getElementById('notif-workspaces-container'),
    notifWorkspacesList: document.getElementById('notif-workspaces-list'),
    notifEventFailure: document.getElementById('notif-event-failure'),
    notifEventPages: document.getElementById('notif-event-pages'),
    versionDisplay: document.getElementById('version-display'),
    soloBtn: document.getElementById('solo-btn'),
    soloModal: document.getElementById('solo-modal'),
    soloModalClose: document.getElementById('solo-modal-close'),
    soloModalContent: document.getElementById('solo-modal-content'),
    messageDialog: document.getElementById('message-dialog'),
    messageDialogText: document.getElementById('message-dialog-text'),
    messageDialogOk: document.getElementById('message-dialog-ok'),
    messageDialogCancel: document.getElementById('message-dialog-cancel'),
  };

  function applyI18n() {
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const msg = chrome.i18n.getMessage(el.dataset.i18n);
      if (msg) el.textContent = msg;
    });
    document.querySelectorAll('[data-i18n-tooltip]').forEach((el) => {
      const msg = chrome.i18n.getMessage(el.dataset.i18nTooltip);
      if (msg) el.dataset.tooltip = msg;
    });
    document.querySelectorAll('[data-i18n-aria-label]').forEach((el) => {
      const msg = chrome.i18n.getMessage(el.dataset.i18nAriaLabel);
      if (msg) el.setAttribute('aria-label', msg);
    });
  }

  applyI18n();

  // Display version from manifest
  const manifest = chrome.runtime.getManifest();
  if (elements.versionDisplay) {
    elements.versionDisplay.textContent = `v${manifest.version}`;
  }

  let config = {
    authConfigs: [],
    workspaces: [],
    notificationSettings: {
      scope: 'all', // all, my-activity, workspaces
      workspaces: [], // list of workspace IDs
      events: ['failure'], // failure, pages
    },
  };

  const DEFAULT_API_URL = 'https://api.github.com';

  // --- Initialization ---

  async function loadConfig() {
    const data = await chrome.storage.local.get([
      'authConfigs',
      'settings',
      'workspaces',
      'notificationSettings',
    ]);

    // Migration
    if (data.authConfigs) {
      config.authConfigs = data.authConfigs;
    } else if (data.settings?.pat) {
      config.authConfigs = [
        {
          id: 'default',
          name: chrome.i18n.getMessage('defaultAuthName'),
          pat: data.settings.pat,
          baseUrl: data.settings.baseUrl || DEFAULT_API_URL,
        },
      ];
      await chrome.storage.local.set({ authConfigs: config.authConfigs });
    }

    if (data.workspaces) {
      config.workspaces = data.workspaces;
      // Ensure all workspaces reference an existing auth configuration.
      let changed = false;
      config.workspaces.forEach((ws) => {
        if (
          config.authConfigs.length > 0 &&
          !config.authConfigs.some((authConfig) => authConfig.id === ws.authConfigId)
        ) {
          ws.authConfigId = config.authConfigs[0].id;
          changed = true;
        }
      });
      if (changed) {
        await saveWorkspaces();
      }
    }

    if (data.notificationSettings) {
      config.notificationSettings = {
        ...config.notificationSettings,
        ...data.notificationSettings,
      };
    }

    // Cleanup isFavorite from all items
    let hasFavorite = false;
    config.workspaces.forEach((ws) => {
      if (ws.items) {
        ws.items.forEach((item) => {
          if (Object.prototype.hasOwnProperty.call(item, 'isFavorite')) {
            delete item.isFavorite;
            hasFavorite = true;
          }
        });
      }
    });
    if (hasFavorite) {
      await chrome.storage.local.set({ workspaces: config.workspaces });
    }

    renderAuthConfigs();
    renderWorkspaces();
    renderNotificationSettings();
  }

  await loadConfig();

  // --- UI Helpers ---

  function showToast(message, duration = 3000) {
    elements.toast.textContent = message;
    elements.toast.style.display = 'block';
    setTimeout(() => {
      elements.toast.style.display = 'none';
    }, duration);
  }

  // ブラウザ標準の警告・確認ダイアログの代わりに使う自前ダイアログ。
  // 確認モードではキャンセルボタンを出し、OK で true、それ以外で false を返す。
  function showMessageDialog(message, isConfirm) {
    return new Promise((resolve) => {
      elements.messageDialogText.textContent = message;
      elements.messageDialogCancel.style.display = isConfirm ? '' : 'none';
      const cleanup = (result) => {
        elements.messageDialogOk.onclick = null;
        elements.messageDialogCancel.onclick = null;
        elements.messageDialog.oncancel = null;
        if (elements.messageDialog.open) elements.messageDialog.close();
        resolve(result);
      };
      elements.messageDialogOk.onclick = () => cleanup(true);
      elements.messageDialogCancel.onclick = () => cleanup(false);
      elements.messageDialog.oncancel = () => cleanup(false);
      elements.messageDialog.showModal();
      elements.messageDialogOk.focus();
    });
  }

  function showAlertDialog(message) {
    return showMessageDialog(message, false);
  }

  function showConfirmDialog(message) {
    return showMessageDialog(message, true);
  }

  // --- API Settings Logic ---

  function renderAuthConfigs() {
    elements.authList.innerHTML = '';
    if (config.authConfigs.length === 0) {
      elements.authList.innerHTML = `<p class="md-sys-typescale-body-large" style="text-align: center; opacity: 0.6; padding: var(--md-sys-spacing-2);">${escapeHtml(chrome.i18n.getMessage('noAccountsRegistered'))}</p>`;
      return;
    }

    config.authConfigs.forEach((auth, idx) => {
      const card = document.createElement('div');
      card.className = 'auth-card';
      const tooltipTest = escapeHtml(chrome.i18n.getMessage('tooltipTest'));
      const tooltipEdit = escapeHtml(chrome.i18n.getMessage('tooltipEdit'));
      const tooltipDelete = escapeHtml(chrome.i18n.getMessage('tooltipDelete'));

      card.innerHTML = `
        <div style="flex-grow: 1;">
          <div class="md-sys-typescale-title-medium">${escapeHtml(auth.name)}</div>
          <div class="hint">${escapeHtml(auth.baseUrl)}</div>
        </div>
        <div class="button-row" style="margin-top: 0">
          <button class="btn-icon-m3 test-auth-btn" data-idx="${idx}" data-tooltip="${tooltipTest}"><span class="material-symbols-outlined">sync</span></button>
          <button class="btn-icon-m3 edit-auth-btn" data-idx="${idx}" data-tooltip="${tooltipEdit}"><span class="material-symbols-outlined">edit</span></button>
          <button class="btn-icon-m3 del-auth-btn btn-error" data-idx="${idx}" data-tooltip="${tooltipDelete}" data-tooltip-align="right"><span class="material-symbols-outlined">delete_sweep</span></button>
        </div>
      `;
      elements.authList.appendChild(card);
    });

    document.querySelectorAll('.test-auth-btn').forEach((btn) => {
      btn.onclick = async () => {
        const auth = config.authConfigs[parseInt(btn.dataset.idx)];
        showToast(chrome.i18n.getMessage('testingAuth', [auth.name]));
        const result = await testAuthConfig(auth);
        if (result.success) {
          showToast(chrome.i18n.getMessage('authSuccess', [result.login]));
        } else {
          showToast(result.message);
        }
      };
    });
    document.querySelectorAll('.edit-auth-btn').forEach((btn) => {
      btn.onclick = () => openAuthModal(parseInt(btn.dataset.idx));
    });
    document.querySelectorAll('.del-auth-btn').forEach((btn) => {
      btn.onclick = () => deleteAuthConfig(parseInt(btn.dataset.idx));
    });
  }

  /**
   * Verify an authentication configuration against its GitHub API endpoint.
   *
   * @param {{baseUrl: string, pat: string}} auth Authentication configuration to verify.
   * @returns {Promise<{success: boolean, login?: string, message?: string}>} Verification result.
   */
  async function testAuthConfig(auth) {
    // Request host permission if not already granted (e.g., GHE domains)
    if (auth.baseUrl !== DEFAULT_API_URL) {
      try {
        const urlObj = new URL(auth.baseUrl);
        if (urlObj.protocol !== 'http:' && urlObj.protocol !== 'https:') {
          return {
            success: false,
            message: chrome.i18n.getMessage('authInvalidUrl'),
          };
        }
        const origin = urlObj.origin + '/*';
        const granted = await chrome.permissions.request({ origins: [origin] });
        if (!granted) {
          return {
            success: false,
            message: chrome.i18n.getMessage('authPermissionDenied'),
          };
        }
      } catch {
        return {
          success: false,
          message: chrome.i18n.getMessage('authInvalidUrl'),
        };
      }
    }

    try {
      const response = await fetchWithTimeout(`${auth.baseUrl}/user`, {
        headers: {
          Authorization: `token ${auth.pat}`,
          Accept: 'application/vnd.github.v3+json',
        },
      });

      if (response.ok) {
        const user = await response.json();
        return { success: true, login: user.login };
      } else {
        let errMsg = `${response.status} ${response.statusText}`;
        try {
          const err = await response.json();
          errMsg = err.message || errMsg;
        } catch {
          /* ignore */
        }
        return {
          success: false,
          message: chrome.i18n.getMessage('authFailedMsg', [errMsg]),
        };
      }
    } catch (err) {
      return {
        success: false,
        message: chrome.i18n.getMessage('authErrorMsg', [err?.message || err]),
      };
    }
  }

  function openAuthModal(index = -1) {
    const isEdit = index !== -1;
    elements.modalTitle.textContent = isEdit
      ? chrome.i18n.getMessage('modalEditAccount')
      : chrome.i18n.getMessage('modalAddAccount');
    elements.errorMsg.style.display = 'none';
    elements.modalSave.textContent = chrome.i18n.getMessage('btnTestAndSave');

    const auth = isEdit
      ? config.authConfigs[index]
      : { name: '', pat: '', baseUrl: DEFAULT_API_URL };

    elements.modalContent.innerHTML = `
      <div class="field">
        <label>${escapeHtml(chrome.i18n.getMessage('labelConfigName'))}</label>
        <input type="text" id="m-auth-name" value="${escapeHtml(
          auth.name,
        )}" placeholder="${escapeHtml(chrome.i18n.getMessage('placeholderConfigName'))}" />
      </div>
      <div class="field">
        <label>${escapeHtml(chrome.i18n.getMessage('labelPat'))}</label>
        <input type="password" id="m-auth-pat" value="${escapeHtml(
          auth.pat,
        )}" placeholder="ghp_..." />
        <div class="hint">${escapeHtml(chrome.i18n.getMessage('hintPat'))}</div>
      </div>
      <div class="field" style="flex-direction: row; align-items: center; gap: 10px; margin-bottom: 8px;">
        <input type="checkbox" id="m-auth-public" ${
          auth.baseUrl === DEFAULT_API_URL ? 'checked' : ''
        } style="width: 18px; height: 18px;" />
        <label for="m-auth-public" style="margin-bottom: 0;">${escapeHtml(chrome.i18n.getMessage('labelUsePublicGithub'))}</label>
      </div>
      <div class="field">
        <label>${escapeHtml(chrome.i18n.getMessage('labelApiBaseUrl'))}</label>
        <input type="text" id="m-auth-url" value="${escapeHtml(auth.baseUrl)}" ${
          auth.baseUrl === DEFAULT_API_URL ? 'disabled' : ''
        } />
        <div class="hint">${escapeHtml(chrome.i18n.getMessage('hintGheUrl'))}</div>
      </div>
    `;

    const publicCheck = document.getElementById('m-auth-public');
    const urlInput = document.getElementById('m-auth-url');
    publicCheck.onchange = () => {
      if (publicCheck.checked) {
        urlInput.value = DEFAULT_API_URL;
        urlInput.disabled = true;
      } else {
        urlInput.disabled = false;
      }
    };

    elements.modalSave.onclick = async () => {
      elements.errorMsg.style.display = 'none';
      const name = document.getElementById('m-auth-name').value.trim();
      const pat = document.getElementById('m-auth-pat').value.trim();
      const baseUrl = document.getElementById('m-auth-url').value.trim() || DEFAULT_API_URL;

      if (!name || !pat) {
        elements.errorMsg.textContent = chrome.i18n.getMessage('errEnterNameAndPat');
        elements.errorMsg.style.display = 'block';
        return;
      }

      elements.modalSave.disabled = true;
      elements.modalSave.textContent = chrome.i18n.getMessage('btnTesting');

      const testResult = await testAuthConfig({ name, pat, baseUrl });

      if (!testResult.success) {
        elements.errorMsg.textContent = testResult.message;
        elements.errorMsg.style.display = 'block';
        elements.modalSave.disabled = false;
        elements.modalSave.textContent = chrome.i18n.getMessage('btnTestAndSave');
        return;
      }

      if (isEdit) {
        config.authConfigs[index] = { ...config.authConfigs[index], name, pat, baseUrl };
      } else {
        config.authConfigs.push({ id: Date.now().toString(), name, pat, baseUrl });
      }

      await chrome.storage.local.set({ authConfigs: config.authConfigs, currentUser: null });
      chrome.runtime.sendMessage({ action: 'poll' });
      renderAuthConfigs();
      elements.modal.close();
      showToast(chrome.i18n.getMessage('savedAsLogin', [testResult.login]));
      elements.modalSave.disabled = false;
    };

    elements.modal.showModal();
  }

  async function deleteAuthConfig(index) {
    const auth = config.authConfigs[index];
    const isUsed = config.workspaces.some((ws) => ws.authConfigId === auth.id);
    if (isUsed) {
      showAlertDialog(chrome.i18n.getMessage('deleteAuthInUseError'));
      return;
    }

    if (await showConfirmDialog(chrome.i18n.getMessage('deleteAuthConfirm', [auth.name]))) {
      config.authConfigs.splice(index, 1);
      await chrome.storage.local.set({ authConfigs: config.authConfigs });
      renderAuthConfigs();
    }
  }

  elements.addAuthBtn.onclick = () => openAuthModal();

  // --- Workspace Logic ---

  function renderWorkspaces() {
    elements.workspaceList.innerHTML = '';

    if (config.workspaces.length === 0) {
      elements.workspaceList.innerHTML = `<p class="md-sys-typescale-body-large" style="text-align: center; opacity: 0.6; padding: var(--md-sys-spacing-4);">${escapeHtml(chrome.i18n.getMessage('noWorkspacesRegistered'))}</p>`;
      return;
    }

    const tooltipAdd = escapeHtml(chrome.i18n.getMessage('tooltipAdd'));
    const tooltipEdit = escapeHtml(chrome.i18n.getMessage('tooltipEdit'));
    const tooltipDelete = escapeHtml(chrome.i18n.getMessage('tooltipDelete'));

    config.workspaces.forEach((ws, wsIdx) => {
      const card = document.createElement('div');
      card.className = 'workspace-card';
      card.draggable = true;
      card.dataset.wsIdx = wsIdx;

      const header = document.createElement('div');
      header.className = 'workspace-header';
      header.innerHTML = `
        <div style="display: flex; align-items: center; gap: 8px;">
          <span class="material-symbols-outlined drag-handle ws-drag-handle">drag_indicator</span>
          <h3 class="md-sys-typescale-title-medium" style="margin: 0;">${escapeHtml(ws.name)}</h3>
        </div>
        <div class="button-row" style="margin-top: 0">
          <button class="btn-icon-m3 add-item-btn" data-ws-idx="${wsIdx}" data-tooltip="${tooltipAdd}"><span class="material-symbols-outlined">add</span></button>
          <button class="btn-icon-m3 edit-ws-btn" data-ws-idx="${wsIdx}" data-tooltip="${tooltipEdit}"><span class="material-symbols-outlined">edit</span></button>
          <button class="btn-icon-m3 del-ws-btn btn-error" data-ws-idx="${wsIdx}" data-tooltip="${tooltipDelete}" data-tooltip-align="right"><span class="material-symbols-outlined">delete_sweep</span></button>
        </div>
      `;
      card.appendChild(header);

      const itemList = document.createElement('div');
      itemList.className = 'item-list';
      itemList.dataset.wsIdx = wsIdx;

      (ws.items || []).forEach((item, itemIdx) => {
        const row = document.createElement('div');
        row.className = 'item-row';
        row.draggable = true;
        row.dataset.wsIdx = wsIdx;
        row.dataset.itemIdx = itemIdx;
        row.innerHTML = `
          <span class="material-symbols-outlined drag-handle item-drag-handle" style="font-size: 20px;">drag_indicator</span>
          <div style="flex-grow: 1; min-width: 0;">
            <div class="item-name">${escapeHtml(item.alias || item.workflowFile)}</div>
            <div class="item-repo">${escapeHtml(item.owner)}/${escapeHtml(item.repo)}</div>
          </div>
          <button class="btn-icon-m3 edit-item-btn" data-ws-idx="${wsIdx}" data-item-idx="${itemIdx}" data-tooltip="${tooltipEdit}"><span class="material-symbols-outlined">edit</span></button>
          <button class="btn-icon-m3 del-item-btn btn-error" data-ws-idx="${wsIdx}" data-item-idx="${itemIdx}" data-tooltip="${tooltipDelete}" data-tooltip-align="right"><span class="material-symbols-outlined">delete_sweep</span></button>
        `;
        itemList.appendChild(row);
      });

      card.appendChild(itemList);
      elements.workspaceList.appendChild(card);
    });

    // Attach events to dynamically rendered buttons
    attachDynamicEvents();
  }

  function attachDynamicEvents() {
    // Drag and Drop for Workspaces
    const workspaceCards = document.querySelectorAll('.workspace-card');
    workspaceCards.forEach((card) => {
      card.addEventListener('dragstart', (e) => {
        e.stopPropagation();
        e.dataTransfer.setData('text/plain', `ws:${card.dataset.wsIdx}`);
        card.classList.add('dragging');
      });
      card.addEventListener('dragend', () => {
        card.classList.remove('dragging');
        workspaceCards.forEach((c) => c.classList.remove('drag-over'));
      });
      card.addEventListener('dragover', (e) => {
        e.preventDefault();
        e.stopPropagation();
        card.classList.add('drag-over');
      });
      card.addEventListener('dragleave', () => {
        card.classList.remove('drag-over');
      });
      card.addEventListener('drop', async (e) => {
        e.preventDefault();
        e.stopPropagation();
        card.classList.remove('drag-over');
        const data = e.dataTransfer.getData('text/plain');
        if (data.startsWith('ws:')) {
          const fromIdx = parseInt(data.split(':')[1], 10);
          const toIdx = parseInt(card.dataset.wsIdx, 10);
          if (
            !isNaN(fromIdx) &&
            !isNaN(toIdx) &&
            fromIdx !== toIdx &&
            fromIdx >= 0 &&
            fromIdx < config.workspaces.length &&
            toIdx >= 0 &&
            toIdx < config.workspaces.length
          ) {
            const moved = config.workspaces.splice(fromIdx, 1)[0];
            config.workspaces.splice(toIdx, 0, moved);
            await saveWorkspaces();
          }
        }
      });
    });

    // Drag and Drop for Items
    const itemRows = document.querySelectorAll('.item-row');
    itemRows.forEach((row) => {
      row.addEventListener('dragstart', (e) => {
        e.stopPropagation();
        e.dataTransfer.setData('text/plain', `item:${row.dataset.wsIdx}:${row.dataset.itemIdx}`);
        row.classList.add('dragging');
      });
      row.addEventListener('dragend', () => {
        row.classList.remove('dragging');
        itemRows.forEach((r) => r.classList.remove('drag-over'));
      });
      row.addEventListener('dragover', (e) => {
        e.preventDefault();
        e.stopPropagation();
        row.classList.add('drag-over');
      });
      row.addEventListener('dragleave', () => {
        row.classList.remove('drag-over');
      });
      row.addEventListener('drop', async (e) => {
        e.preventDefault();
        e.stopPropagation();
        row.classList.remove('drag-over');
        const data = e.dataTransfer.getData('text/plain');
        if (data.startsWith('item:')) {
          const parts = data.split(':');
          const fromWsIdx = parseInt(parts[1], 10);
          const fromItemIdx = parseInt(parts[2], 10);
          const toWsIdx = parseInt(row.dataset.wsIdx, 10);
          const toItemIdx = parseInt(row.dataset.itemIdx, 10);

          if (isNaN(fromWsIdx) || isNaN(fromItemIdx) || isNaN(toWsIdx) || isNaN(toItemIdx)) return;

          const fromWs = config.workspaces[fromWsIdx];
          const toWs = config.workspaces[toWsIdx];
          if (!fromWs || !toWs || !fromWs.items || !toWs.items) return;
          if (
            fromItemIdx < 0 ||
            fromItemIdx >= fromWs.items.length ||
            toItemIdx < 0 ||
            toItemIdx >= toWs.items.length
          )
            return;

          if (fromWsIdx === toWsIdx && fromItemIdx !== toItemIdx) {
            const moved = fromWs.items.splice(fromItemIdx, 1)[0];
            toWs.items.splice(toItemIdx, 0, moved);
            await saveWorkspaces();
          } else if (fromWsIdx !== toWsIdx) {
            const moved = fromWs.items.splice(fromItemIdx, 1)[0];
            toWs.items.splice(toItemIdx, 0, moved);
            await saveWorkspaces();
          }
        }
      });
    });

    // Support dropping items into empty workspaces or end of list
    const itemLists = document.querySelectorAll('.item-list');
    itemLists.forEach((list) => {
      list.addEventListener('dragover', (e) => {
        e.preventDefault();
        e.stopPropagation();
        list.classList.add('drag-over');
      });
      list.addEventListener('dragleave', () => {
        list.classList.remove('drag-over');
      });
      list.addEventListener('drop', async (e) => {
        e.preventDefault();
        e.stopPropagation();
        list.classList.remove('drag-over');
        const data = e.dataTransfer.getData('text/plain');
        if (data.startsWith('item:')) {
          if (e.target.closest('.item-row')) return;

          const parts = data.split(':');
          const fromWsIdx = parseInt(parts[1], 10);
          const fromItemIdx = parseInt(parts[2], 10);
          const toWsIdx = parseInt(list.dataset.wsIdx, 10);

          if (isNaN(fromWsIdx) || isNaN(fromItemIdx) || isNaN(toWsIdx)) return;

          const fromWs = config.workspaces[fromWsIdx];
          const toWs = config.workspaces[toWsIdx];
          if (!fromWs || !toWs || !fromWs.items) return;
          if (fromItemIdx < 0 || fromItemIdx >= fromWs.items.length) return;

          if (!toWs.items) {
            toWs.items = [];
          }

          const moved = fromWs.items.splice(fromItemIdx, 1)[0];
          toWs.items.push(moved);
          await saveWorkspaces();
        }
      });
    });

    document.querySelectorAll('.edit-ws-btn').forEach((btn) => {
      btn.onclick = () => openWorkspaceModal(parseInt(btn.dataset.wsIdx));
    });
    document.querySelectorAll('.del-ws-btn').forEach((btn) => {
      btn.onclick = () => deleteWorkspace(parseInt(btn.dataset.wsIdx));
    });
    document.querySelectorAll('.add-item-btn').forEach((btn) => {
      btn.onclick = () => openItemModal(parseInt(btn.dataset.wsIdx));
    });
    document.querySelectorAll('.edit-item-btn').forEach((btn) => {
      btn.onclick = () => openItemModal(parseInt(btn.dataset.wsIdx), parseInt(btn.dataset.itemIdx));
    });
    document.querySelectorAll('.del-item-btn').forEach((btn) => {
      btn.onclick = () => deleteItem(parseInt(btn.dataset.wsIdx), parseInt(btn.dataset.itemIdx));
    });
  }

  // --- Modal Logic ---

  async function openWorkspaceModal(index = -1) {
    if (!config.authConfigs || config.authConfigs.length === 0) {
      await showAlertDialog(chrome.i18n.getMessage('noAccountsRegistered'));
      openAuthModal();
      return;
    }

    const isEdit = index !== -1;
    elements.modalTitle.textContent = isEdit
      ? chrome.i18n.getMessage('modalEditWorkspace')
      : chrome.i18n.getMessage('modalAddWorkspace');
    elements.errorMsg.style.display = 'none';
    elements.modalSave.textContent = chrome.i18n.getMessage('btnSave');
    const ws = isEdit
      ? config.workspaces[index]
      : { name: '', authConfigId: config.authConfigs[0]?.id || '' };

    const selectedAuthId =
      ws.authConfigId && config.authConfigs.some((a) => a.id === ws.authConfigId)
        ? ws.authConfigId
        : config.authConfigs[0].id;

    let authOptions = config.authConfigs
      .map(
        (auth) =>
          `<option value="${auth.id}" ${auth.id === selectedAuthId ? 'selected' : ''}>${escapeHtml(
            auth.name,
          )}</option>`,
      )
      .join('');

    let repoContextHtml = '';
    if (ws.repoContext) {
      repoContextHtml = `
        <div class="field">
          <label>${escapeHtml(chrome.i18n.getMessage('labelSourceRepo'))}</label>
          <input type="text" value="${escapeHtml(ws.repoContext.owner)}/${escapeHtml(ws.repoContext.repo)}" disabled />
          <div class="hint">${escapeHtml(chrome.i18n.getMessage('hintRepoAutoCreated'))}</div>
        </div>
        <div style="margin-bottom: 16px;">
          <button id="modal-ws-reload" class="btn-secondary" style="width: 100%; display: flex; align-items: center; justify-content: center; gap: 8px;">
            <span class="material-symbols-outlined">sync</span>
            ${escapeHtml(chrome.i18n.getMessage('btnReloadWorkflows'))}
          </button>
        </div>
      `;
    }

    elements.modalContent.innerHTML = `
      <div class="field">
        <label>${escapeHtml(chrome.i18n.getMessage('labelWorkspaceName'))}</label>
        <input type="text" id="modal-ws-name" value="${escapeHtml(
          ws.name,
        )}" placeholder="${escapeHtml(chrome.i18n.getMessage('placeholderWorkspaceName'))}" />
      </div>
      ${repoContextHtml}
      <div class="field">
        <label>${escapeHtml(chrome.i18n.getMessage('labelAuthConfigToUse'))}</label>
        <select id="modal-ws-auth">
          ${authOptions}
        </select>
      </div>
    `;

    if (ws.repoContext) {
      const originalItems = ws.items ? [...ws.items] : [];

      elements.modalCancel.onclick = () => {
        ws.items = originalItems;
        elements.modal.close();
      };

      elements.modal.oncancel = () => {
        ws.items = originalItems;
      };

      document.getElementById('modal-ws-reload').onclick = async () => {
        const authConfigId = document.getElementById('modal-ws-auth').value;
        const authConfig = config.authConfigs.find((c) => c.id === authConfigId);
        if (!authConfig) return;

        const reloadBtn = document.getElementById('modal-ws-reload');
        reloadBtn.disabled = true;
        reloadBtn.textContent = chrome.i18n.getMessage('btnReloadingWorkflows');

        try {
          const { owner, repo } = ws.repoContext;
          const response = await fetchWithTimeout(
            `${authConfig.baseUrl}/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/actions/workflows`,
            {
              headers: {
                Authorization: `token ${authConfig.pat}`,
                Accept: 'application/vnd.github.v3+json',
              },
            },
          );

          if (!response.ok) {
            let errMsg = chrome.i18n.getMessage('errFetchWorkflowsFailed');
            try {
              const err = await response.json();
              errMsg = err.message || errMsg;
            } catch {
              errMsg = `${response.status} ${response.statusText}`;
            }
            throw new Error(errMsg);
          }
          const data = await response.json();
          if (!data.workflows) throw new Error(chrome.i18n.getMessage('errNoWorkflowsFound'));

          const newRepoItems = data.workflows.map((wf) => {
            const workflowFile = (wf.path && wf.path.split('/').pop()) || wf.id.toString();
            return {
              owner,
              repo,
              workflowId: wf.id,
              workflowFile,
              alias: wf.name,
              fromRepo: true,
            };
          });

          // Keep manually added items (those without fromRepo: true)
          const manualItems = (ws.items || []).filter((item) => !item.fromRepo);

          ws.items = [...manualItems, ...newRepoItems];
          showToast(chrome.i18n.getMessage('workflowsUpdated'));
        } catch (err) {
          showAlertDialog(`Error: ${err.message}`);
        } finally {
          reloadBtn.disabled = false;
          reloadBtn.innerHTML = `
            <span class="material-symbols-outlined">sync</span>
            ${escapeHtml(chrome.i18n.getMessage('btnReloadWorkflows'))}
          `;
        }
      };
    }

    elements.modalSave.onclick = async () => {
      const name = document.getElementById('modal-ws-name').value.trim();
      const authConfigId = document.getElementById('modal-ws-auth').value;
      if (!name || !authConfigId) {
        elements.errorMsg.textContent = chrome.i18n.getMessage('errRequiredFields');
        elements.errorMsg.style.display = 'block';
        return;
      }

      if (isEdit) {
        config.workspaces[index].name = name;
        config.workspaces[index].authConfigId = authConfigId;
      } else {
        config.workspaces.push({ id: Date.now().toString(), name, authConfigId, items: [] });
      }

      await saveWorkspaces();
      elements.modal.close();
    };

    elements.modal.showModal();
  }

  function openItemModal(wsIdx, itemIdx = -1) {
    const isEdit = itemIdx !== -1;
    elements.modalTitle.textContent = isEdit
      ? chrome.i18n.getMessage('modalEditItem')
      : chrome.i18n.getMessage('modalAddItem');
    elements.errorMsg.style.display = 'none';
    elements.modalSave.textContent = chrome.i18n.getMessage('btnSave');
    const item = isEdit
      ? config.workspaces[wsIdx].items[itemIdx]
      : { owner: '', repo: '', workflowFile: '', alias: '' };

    elements.modalContent.innerHTML = `
      <div class="field">
        <label>${escapeHtml(chrome.i18n.getMessage('labelUrlShortcut'))}</label>
        <input type="text" id="m-url-shortcut" placeholder="${escapeHtml(
          chrome.i18n.getMessage('placeholderUrlShortcut'),
        )}" />
        <div class="hint">${escapeHtml(chrome.i18n.getMessage('hintUrlShortcut'))}</div>
      </div>
      <hr style="border: none; border-top: 1px dashed var(--md-sys-color-outline-variant); margin: 16px 0;" />
      <div class="field">
        <label>${escapeHtml(chrome.i18n.getMessage('labelOwner'))}</label>
        <input type="text" id="m-owner" value="${escapeHtml(
          item.owner,
        )}" placeholder="${escapeHtml(chrome.i18n.getMessage('placeholderOwner'))}" />
      </div>
      <div class="field">
        <label>${escapeHtml(chrome.i18n.getMessage('labelRepo'))}</label>
        <input type="text" id="m-repo" value="${escapeHtml(
          item.repo,
        )}" placeholder="${escapeHtml(chrome.i18n.getMessage('placeholderRepo'))}" />
      </div>
      <div class="field">
        <label>${escapeHtml(chrome.i18n.getMessage('labelWorkflowFile'))}</label>
        <input type="text" id="m-workflow" value="${escapeHtml(
          item.workflowFile,
        )}" placeholder="${escapeHtml(chrome.i18n.getMessage('placeholderWorkflowFile'))}" />
      </div>
      <div class="field">
        <label>${escapeHtml(chrome.i18n.getMessage('labelAlias'))}</label>
        <input type="text" id="m-alias" value="${escapeHtml(
          item.alias,
        )}" placeholder="${escapeHtml(chrome.i18n.getMessage('placeholderAlias'))}" />
      </div>
    `;

    const urlShortcut = document.getElementById('m-url-shortcut');
    const ownerInput = document.getElementById('m-owner');
    const repoInput = document.getElementById('m-repo');
    const workflowInput = document.getElementById('m-workflow');

    urlShortcut.oninput = () => {
      const parsed = parseGitHubUrl(urlShortcut.value.trim());
      if (parsed) {
        ownerInput.value = parsed.owner;
        repoInput.value = parsed.repo;
        if (parsed.workflowFile) {
          workflowInput.value = parsed.workflowFile;
        }
      }
    };

    elements.modalSave.onclick = async () => {
      const ws = config.workspaces[wsIdx];
      const authConfig = config.authConfigs.find((c) => c.id === ws.authConfigId);
      const urlVal = urlShortcut.value.trim();

      if (urlVal) {
        const parsed = parseGitHubUrl(urlVal);
        if (parsed) {
          if (!authConfig) {
            elements.errorMsg.textContent = chrome.i18n.getMessage('errAuthConfigNotFound');
            elements.errorMsg.style.display = 'block';
            return;
          }
          if (!validateUrlWithAuth(parsed, authConfig)) {
            elements.errorMsg.textContent = chrome.i18n.getMessage('errUrlDomainMismatch', [
              authConfig.name,
            ]);
            elements.errorMsg.style.display = 'block';
            return;
          }
        }
      }

      const newItem = {
        owner: ownerInput.value.trim(),
        repo: repoInput.value.trim(),
        workflowId:
          workflowInput.value.trim() === item.workflowFile ? item.workflowId || null : null,
        workflowFile: workflowInput.value.trim(),
        alias: document.getElementById('m-alias').value.trim(),
      };

      if (!newItem.owner || !newItem.repo || !newItem.workflowFile) {
        elements.errorMsg.textContent = chrome.i18n.getMessage('errRequiredFields');
        elements.errorMsg.style.display = 'block';
        return;
      }

      if (isEdit) {
        config.workspaces[wsIdx].items[itemIdx] = newItem;
      } else {
        config.workspaces[wsIdx].items.push(newItem);
      }

      await saveWorkspaces();
      elements.modal.close();
    };

    elements.modal.showModal();
  }

  async function deleteWorkspace(index) {
    if (await showConfirmDialog(chrome.i18n.getMessage('deleteWorkspaceConfirm'))) {
      config.workspaces.splice(index, 1);
      await saveWorkspaces();
    }
  }

  async function deleteItem(wsIdx, itemIdx) {
    if (await showConfirmDialog(chrome.i18n.getMessage('deleteItemConfirm'))) {
      config.workspaces[wsIdx].items.splice(itemIdx, 1);
      await saveWorkspaces();
    }
  }

  async function saveWorkspaces() {
    await chrome.storage.local.set({ workspaces: config.workspaces });
    chrome.runtime.sendMessage({ action: 'poll' });
    renderWorkspaces();
    renderNotificationSettings(); // Refresh workspace list in notification settings
  }

  elements.addWorkspaceBtn.onclick = () => openWorkspaceModal();
  elements.addWorkspaceRepoBtn.onclick = () => openRepoWorkspaceModal();
  elements.modalCancel.onclick = () => elements.modal.close();

  async function openRepoWorkspaceModal() {
    if (!config.authConfigs || config.authConfigs.length === 0) {
      await showAlertDialog(chrome.i18n.getMessage('noAccountsRegistered'));
      openAuthModal();
      return;
    }

    elements.modalTitle.textContent = chrome.i18n.getMessage('modalAddRepoWorkspace');
    elements.errorMsg.style.display = 'none';
    elements.modalSave.textContent = chrome.i18n.getMessage('btnSave');

    const selectedAuthId = config.authConfigs[0].id;

    let authOptions = config.authConfigs
      .map(
        (auth) =>
          `<option value="${auth.id}" ${auth.id === selectedAuthId ? 'selected' : ''}>${escapeHtml(
            auth.name,
          )}</option>`,
      )
      .join('');

    elements.modalContent.innerHTML = `
      <div class="field">
        <label>${escapeHtml(chrome.i18n.getMessage('labelRepoOrUrl'))}</label>
        <input type="text" id="modal-repo-path" placeholder="${escapeHtml(
          chrome.i18n.getMessage('placeholderRepoOrUrl'),
        )}" />
        <div class="hint">${escapeHtml(chrome.i18n.getMessage('hintRepoOrUrl'))}</div>
      </div>
      <div class="field">
        <label>${escapeHtml(chrome.i18n.getMessage('labelAuthConfigToUse'))}</label>
        <select id="modal-repo-auth">
          ${authOptions}
        </select>
      </div>
    `;

    elements.modalSave.onclick = async () => {
      elements.errorMsg.style.display = 'none';
      const inputVal = document.getElementById('modal-repo-path').value.trim();
      const authConfigId = document.getElementById('modal-repo-auth').value;

      if (!inputVal || !authConfigId) {
        elements.errorMsg.textContent = chrome.i18n.getMessage('errRequiredFields');
        elements.errorMsg.style.display = 'block';
        return;
      }

      const authConfig = config.authConfigs.find((c) => c.id === authConfigId);
      const parsed = parseGitHubUrl(inputVal);

      if (parsed) {
        if (!validateUrlWithAuth(parsed, authConfig)) {
          elements.errorMsg.textContent = chrome.i18n.getMessage('errUrlDomainMismatch', [
            authConfig.name,
          ]);
          elements.errorMsg.style.display = 'block';
          return;
        }
      }

      let owner, repo;
      if (parsed) {
        owner = parsed.owner;
        repo = parsed.repo;
      } else if (inputVal.includes('/')) {
        [owner, repo] = inputVal.split('/');
      } else {
        elements.errorMsg.textContent = chrome.i18n.getMessage('errInvalidRepoOrUrl');
        elements.errorMsg.style.display = 'block';
        return;
      }

      elements.modalSave.disabled = true;
      elements.modalSave.textContent = chrome.i18n.getMessage('labelFetching');

      try {
        const response = await fetchWithTimeout(
          `${authConfig.baseUrl}/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/actions/workflows`,
          {
            headers: {
              Authorization: `token ${authConfig.pat}`,
              Accept: 'application/vnd.github.v3+json',
            },
          },
        );

        if (!response.ok) {
          let errMsg = chrome.i18n.getMessage('errFetchWorkflowsFailed');
          try {
            const err = await response.json();
            errMsg = err.message || errMsg;
          } catch {
            errMsg = `${response.status} ${response.statusText}`;
          }
          throw new Error(errMsg);
        }

        const data = await response.json();
        if (!data.workflows || data.workflows.length === 0) {
          throw new Error(chrome.i18n.getMessage('errNoWorkflowsFound'));
        }

        const items = data.workflows.map((wf) => {
          // path is usually something like ".github/workflows/main.yml"
          const workflowFile = (wf.path && wf.path.split('/').pop()) || wf.id.toString();
          return {
            owner,
            repo,
            workflowId: wf.id,
            workflowFile,
            alias: wf.name,
            fromRepo: true,
          };
        });

        config.workspaces.push({
          id: Date.now().toString(),
          name: repo,
          authConfigId: authConfig.id,
          repoContext: { owner, repo },
          items,
        });

        await saveWorkspaces();
        elements.modal.close();
        showToast(chrome.i18n.getMessage('workspaceAdded', [repo]));
      } catch (err) {
        elements.errorMsg.textContent = `Error: ${err?.message || err}`;
        elements.errorMsg.style.display = 'block';
      } finally {
        elements.modalSave.disabled = false;
        elements.modalSave.textContent = chrome.i18n.getMessage('btnSave');
      }
    };

    elements.modal.showModal();
  }

  // --- Config Management ---

  document.getElementById('reset-config').onclick = async () => {
    if (await showConfirmDialog(chrome.i18n.getMessage('resetConfirm'))) {
      await chrome.storage.local.clear();
      location.reload();
    }
  };

  document.getElementById('export-config').onclick = () => {
    // Exclude PAT from export for security
    const exportConfig = JSON.parse(JSON.stringify(config));
    if (exportConfig.authConfigs) {
      exportConfig.authConfigs.forEach((auth) => delete auth.pat);
    }
    // Also remove legacy settings if any
    delete exportConfig.settings;

    const now = new Date();
    const pad = (num) => String(num).padStart(2, '0');
    const timestamp = `${String(now.getFullYear()).slice(-2)}${pad(now.getMonth() + 1)}${pad(now.getDate())}_${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;

    const blob = new Blob([JSON.stringify(exportConfig, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `actionsboard-solo-config-${timestamp}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  document.getElementById('import-config').onclick = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (event) => {
      const file = event.target.files[0];
      const reader = new FileReader();
      reader.onload = async (re) => {
        try {
          const imported = JSON.parse(re.target.result);
          if (imported.settings || imported.authConfigs || imported.workspaces) {
            // Merge authConfigs, preserving PATs if they match by ID or legacy structure
            const existingAuth = await chrome.storage.local.get(['authConfigs', 'settings']);
            let importedAuths = imported.authConfigs;

            // Legacy import migration
            if (!importedAuths && imported.settings) {
              importedAuths = [
                {
                  id: 'default',
                  name: chrome.i18n.getMessage('defaultAuthName'),
                  baseUrl: imported.settings.baseUrl || DEFAULT_API_URL,
                },
              ];
            }

            const mergedAuth = (importedAuths || []).map((impAuth) => {
              let existingPat = '';
              const ext = (existingAuth.authConfigs || []).find((e) => e?.id === impAuth?.id);
              if (ext && ext.pat) {
                existingPat = ext.pat;
              } else if (impAuth?.id === 'default' && existingAuth.settings?.pat) {
                existingPat = existingAuth.settings.pat;
              }

              let baseUrl = DEFAULT_API_URL;
              if (impAuth && typeof impAuth.baseUrl === 'string') {
                try {
                  const parsedUrl = new URL(impAuth.baseUrl);
                  if (parsedUrl.protocol === 'http:' || parsedUrl.protocol === 'https:') {
                    baseUrl = impAuth.baseUrl;
                  }
                } catch {
                  /* fallback to DEFAULT_API_URL */
                }
              }

              const resultAuth = { ...impAuth, baseUrl };
              if (existingPat && !impAuth.pat) {
                resultAuth.pat = existingPat;
              }
              return resultAuth;
            });

            await chrome.storage.local.set({
              authConfigs: mergedAuth,
              workspaces: imported.workspaces || [],
            });
            location.reload();
          } else {
            showAlertDialog(chrome.i18n.getMessage('errInvalidConfigFile'));
          }
        } catch {
          showAlertDialog(chrome.i18n.getMessage('errFileLoadFailed'));
        }
      };
      reader.readAsText(file);
    };
    input.click();
  };

  // --- Notification Settings Logic ---

  function renderNotificationSettings() {
    const ns = config.notificationSettings;
    elements.notifScope.value = ns.scope;
    elements.notifEventFailure.checked = ns.events.includes('failure');
    elements.notifEventPages.checked = ns.events.includes('pages');

    if (ns.scope === 'workspaces') {
      // Clean up deleted workspaces from settings
      const validWsIds = config.workspaces.map((ws) => ws.id);
      config.notificationSettings.workspaces = ns.workspaces.filter((id) =>
        validWsIds.includes(id),
      );

      elements.notifWorkspacesContainer.style.display = 'block';
      elements.notifWorkspacesList.innerHTML = '';
      if (config.workspaces.length === 0) {
        elements.notifWorkspacesList.innerHTML = `<div class="hint">${escapeHtml(chrome.i18n.getMessage('noWorkspaces'))}</div>`;
      } else {
        config.workspaces.forEach((ws) => {
          const div = document.createElement('div');
          div.style.display = 'flex';
          div.style.alignItems = 'center';
          div.style.gap = '8px';
          const escapedId = escapeHtml(ws.id);
          const checked = ns.workspaces.includes(ws.id);
          div.innerHTML = `
            <input type="checkbox" id="ns-ws-${escapedId}" ${checked ? 'checked' : ''} data-id="${escapedId}" style="width: 16px; height: 16px;">
            <label for="ns-ws-${escapedId}" style="margin-bottom: 0; font-weight: normal;">${escapeHtml(ws.name)}</label>
          `;
          div.querySelector('input').onchange = (e) => {
            if (e.target.checked) {
              if (!ns.workspaces.includes(ws.id)) ns.workspaces.push(ws.id);
            } else {
              config.notificationSettings.workspaces = ns.workspaces.filter((id) => id !== ws.id);
            }
            saveNotificationSettings();
          };
          elements.notifWorkspacesList.appendChild(div);
        });
      }
    } else {
      elements.notifWorkspacesContainer.style.display = 'none';
    }
  }

  async function saveNotificationSettings() {
    await chrome.storage.local.set({ notificationSettings: config.notificationSettings });
  }

  elements.notifScope.onchange = () => {
    config.notificationSettings.scope = elements.notifScope.value;
    renderNotificationSettings();
    saveNotificationSettings();
  };

  const onEventChange = () => {
    const events = [];
    if (elements.notifEventFailure.checked) events.push('failure');
    if (elements.notifEventPages.checked) events.push('pages');
    config.notificationSettings.events = events;
    saveNotificationSettings();
  };

  elements.notifEventFailure.onchange = onEventChange;
  elements.notifEventPages.onchange = onEventChange;

  // --- Solo Modal Logic ---

  const soloCategories = [
    {
      titleKey: 'soloCategoryProductivity',
      items: [
        {
          name: 'QuickLog-Solo',
          chromeUrl:
            'https://chromewebstore.google.com/detail/quicklog-solo-local-task/kllhfalcincleolgoepnailfjendigdh',
          edgeUrl:
            'https://microsoftedge.microsoft.com/addons/detail/quicklogsolo-local-tas/lglkiddnadnnlkejdmpnfknmmkgklanb',
        },
        {
          name: 'FlexPaste-Solo',
          chromeUrl:
            'https://chromewebstore.google.com/detail/flexpaste-solo-smart-clip/egmememialdjhohecnfkimpablkjfabg',
          edgeUrl:
            'https://microsoftedge.microsoft.com/addons/detail/fdejlmadnlinkeedpfgagenllglmgmem',
        },
        {
          name: 'Replace-Solo',
          chromeUrl:
            'https://chromewebstore.google.com/detail/replace-solo-microsoft-lo/iblfnonogpkajjfjfljngdaclhdinlfb',
          edgeUrl:
            'https://microsoftedge.microsoft.com/addons/detail/cklblnlcbhmahnpopfbdmpjaifbcdjeb',
        },
        {
          name: 'TabMagnet-Solo',
          chromeUrl:
            'https://chromewebstore.google.com/detail/tabmagnet-solo-smart-tab/lffgddghjafcjpfjdpknhfbonhnkdlmc',
          edgeUrl:
            'https://microsoftedge.microsoft.com/addons/detail/oglckeogobijbeemcboloibedlnofdgi',
        },
      ],
    },
    {
      titleKey: 'soloCategoryMeeting',
      items: [
        {
          name: 'OmniView-Solo',
          chromeUrl:
            'https://chromewebstore.google.com/detail/omniview-solo-whiteboard/jnkmbcicplfobgllfljekhlaofkdooam',
          edgeUrl:
            'https://microsoftedge.microsoft.com/addons/detail/fplhoakelfblcamakgnjonebkiicifen',
        },
      ],
    },
    {
      titleKey: 'soloCategoryDeveloper',
      items: [
        {
          name: 'Issues-Solo',
          chromeUrl:
            'https://chromewebstore.google.com/detail/issues-solo-jira-issues-s/cehkajdhieihmoghbneckifpkoafmbco',
          edgeUrl:
            'https://microsoftedge.microsoft.com/addons/detail/baedgadlmbiklkkcajkbhkkhadkjipji',
        },
        {
          name: 'ActionsBoard-Solo',
          chromeReason: 'storeReasonUnpublished',
          edgeUrl:
            'https://microsoftedge.microsoft.com/addons/detail/coipcfklopapiieokkgdopgnkboaekla',
        },
        {
          name: 'ServiceRoute-Solo',
          chromeReason: 'storeReasonUnpublished',
          edgeUrl:
            'https://microsoftedge.microsoft.com/addons/detail/nbnjdnbmglineinhnjklmfgcnblbofoo',
        },
        {
          name: 'MuseBell-Duo',
          chromeUrl: 'https://chromewebstore.google.com/detail/dnlkphfhchcddfnhhdcjbdhfmlabhogf',
          edgeUrl:
            'https://microsoftedge.microsoft.com/addons/detail/abncmnfgllppjkobnjigedhpjjcogejc',
        },
      ],
    },
    {
      titleKey: 'soloCategoryEditor',
      items: [
        {
          name: 'VS Code Marketplace: masanori-satake',
          badge: '../assets/badges/solo/vscode-marketplace-publisher.svg',
          url: 'https://marketplace.visualstudio.com/publishers/masanori-satake',
        },
        {
          name: 'Open VSX Registry: masanori-satake',
          badge: '../assets/badges/solo/open-vsx-publisher.svg',
          url: 'https://open-vsx.org/namespace/masanori-satake',
        },
      ],
    },
  ];

  function createStoreIcon(storeName, iconSrc, url, reason, itemName) {
    const img = document.createElement('img');
    img.src = iconSrc;
    img.alt = storeName;
    img.style.width = '22px';
    img.style.height = '22px';
    img.style.display = 'block';

    if (url) {
      const link = document.createElement('a');
      link.href = url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.title = storeName;
      link.setAttribute('aria-label', `${itemName} - ${storeName}`);
      link.style.display = 'inline-flex';
      link.appendChild(img);
      return link;
    }

    const localizedReason = chrome.i18n.getMessage(reason) || reason;
    const span = document.createElement('span');
    span.title = `${storeName}: ${localizedReason}`;
    span.setAttribute('aria-label', `${itemName} - ${storeName}: ${localizedReason}`);
    img.alt = `${storeName}: ${localizedReason}`;
    span.style.display = 'inline-flex';
    span.style.cursor = 'default';
    img.style.filter = 'grayscale(1)';
    img.style.opacity = '0.35';
    span.appendChild(img);
    return span;
  }

  function createStoreRow(item) {
    const row = document.createElement('div');
    row.style.display = 'flex';
    row.style.alignItems = 'center';
    row.style.justifyContent = 'space-between';
    row.style.gap = '12px';
    row.style.width = '100%';
    row.style.maxWidth = '320px';
    row.style.padding = '2px 0';
    row.style.boxSizing = 'border-box';

    const nameEl = document.createElement('span');
    nameEl.textContent = item.name;
    nameEl.style.fontSize = '13px';
    nameEl.style.textAlign = 'left';

    const icons = document.createElement('span');
    icons.style.display = 'inline-flex';
    icons.style.alignItems = 'center';
    icons.style.gap = '10px';
    icons.appendChild(
      createStoreIcon(
        'Chrome Web Store',
        '../assets/badges/store/chrome-web-store.svg',
        item.chromeUrl,
        item.chromeReason,
        item.name,
      ),
    );
    icons.appendChild(
      createStoreIcon(
        'Microsoft Edge Add-ons',
        '../assets/badges/store/edge-addons.svg',
        item.edgeUrl,
        item.edgeReason,
        item.name,
      ),
    );

    row.appendChild(nameEl);
    row.appendChild(icons);
    return row;
  }

  function renderSoloModal() {
    if (!elements.soloModalContent) return;
    elements.soloModalContent.innerHTML = '';

    soloCategories.forEach((cat, index) => {
      const catDiv = document.createElement('div');
      if (index < soloCategories.length - 1) {
        catDiv.style.marginBottom = '28px';
      }

      const titleEl = document.createElement('div');
      titleEl.className = 'md-sys-typescale-title-medium';
      titleEl.style.fontWeight = 'bold';
      titleEl.style.color = 'var(--md-sys-color-primary)';
      titleEl.style.textAlign = 'left';
      titleEl.style.marginBottom = '12px';
      titleEl.style.borderBottom = '1px solid var(--md-sys-color-outline-variant)';
      titleEl.style.paddingBottom = '4px';
      titleEl.textContent = chrome.i18n.getMessage(cat.titleKey) || cat.titleKey;

      const badgeContainer = document.createElement('div');
      badgeContainer.style.display = 'flex';
      badgeContainer.style.flexDirection = 'column';
      badgeContainer.style.alignItems = 'center';
      badgeContainer.style.gap = '10px';

      cat.items.forEach((item) => {
        if (!item.badge) {
          badgeContainer.appendChild(createStoreRow(item));
          return;
        }

        const link = document.createElement('a');
        link.href = item.url;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.style.display = 'inline-block';
        link.style.lineHeight = '0';

        const img = document.createElement('img');
        img.src = item.badge;
        img.alt = item.name;
        img.style.cursor = 'pointer';
        img.style.display = 'block';

        link.appendChild(img);
        badgeContainer.appendChild(link);
      });

      catDiv.appendChild(titleEl);
      catDiv.appendChild(badgeContainer);
      elements.soloModalContent.appendChild(catDiv);
    });
  }

  if (elements.soloBtn && elements.soloModal) {
    renderSoloModal();

    elements.soloBtn.onclick = () => {
      elements.soloModal.showModal();
    };

    if (elements.soloModalClose) {
      elements.soloModalClose.onclick = () => {
        elements.soloModal.close();
      };
    }

    // Close when clicking outside modal content
    elements.soloModal.onclick = (e) => {
      const rect = elements.soloModal.getBoundingClientRect();
      const isInDialog =
        rect.top <= e.clientY &&
        e.clientY <= rect.top + rect.height &&
        rect.left <= e.clientX &&
        e.clientX <= rect.left + rect.width;
      if (!isInDialog) {
        elements.soloModal.close();
      }
    };
  }

  // --- Utils ---

  async function fetchWithTimeout(resource, options = {}) {
    const { timeout = 15000 } = options;

    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), timeout);

    try {
      const response = await fetch(resource, {
        ...options,
        signal: controller.signal,
      });
      return response;
    } finally {
      clearTimeout(id);
    }
  }

  /**
   * Parse GitHub browse URL to extract owner, repo, and workflow file.
   * Supports:
   * - https://github.com/owner/repo
   * - https://github.com/owner/repo/actions/workflows/ci.yml
   * - https://github.com/owner/repo/blob/main/.github/workflows/ci.yml
   */
  function parseGitHubUrl(urlStr) {
    try {
      const url = new URL(urlStr);
      if (url.protocol !== 'http:' && url.protocol !== 'https:') return null;
      const parts = url.pathname.split('/').filter((p) => p);
      if (parts.length < 2) return null;

      const owner = parts[0];
      const repo = parts[1];
      let workflowFile = '';

      // Check if it's a workflow URL
      if (parts[2] === 'actions' && parts[3] === 'workflows') {
        workflowFile = parts[4];
      } else if (parts[2] === 'blob' && url.pathname.includes('/.github/workflows/')) {
        workflowFile = parts[parts.length - 1];
      }

      return { hostname: url.hostname, owner, repo, workflowFile };
    } catch {
      return null;
    }
  }

  /**
   * Check that a parsed repository URL belongs to the selected authentication host.
   *
   * @param {{hostname: string}|null} parsed Parsed repository URL, or null for owner/repo input.
   * @param {{baseUrl?: string}} auth Authentication configuration selected for the repository.
   * @returns {boolean} Whether the repository URL is compatible with the authentication host.
   */
  function validateUrlWithAuth(parsed, auth) {
    if (!parsed) return true; // Not a URL, allow Owner/Repo format
    try {
      const authUrl = new URL(auth.baseUrl || DEFAULT_API_URL);
      if (authUrl.protocol !== 'http:' && authUrl.protocol !== 'https:') return false;
      let authHost = authUrl.hostname;
      if (authHost === 'api.github.com') authHost = 'github.com';
      return parsed.hostname === authHost;
    } catch {
      return false;
    }
  }

  function escapeHtml(str) {
    if (!str) return '';
    return str.replace(
      /[&<>"']/g,
      (m) =>
        ({
          '&': '&amp;',
          '<': '&lt;',
          '>': '&gt;',
          '"': '&quot;',
          "'": '&#39;',
        })[m],
    );
  }
});
