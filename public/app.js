const ipc = (typeof window !== 'undefined' && window.require) 
  ? window.require('electron').ipcRenderer 
  : null;

const fs = (typeof window !== 'undefined' && window.require)
  ? window.require('fs')
  : null;

let clients = [];

async function loadInitialData() {
  if (ipc) {
    const savedData = await ipc.invoke('load-json');
    if (savedData && Array.isArray(savedData)) {
      clients = savedData;
      if (clients.length > 0 && !selectedId) {
        selectedId = clients[0].id;
      }
      if (typeof render === 'function') render();
    }
  } else {
    const local = localStorage.getItem('evalands_v2');
    if (local && local !== 'null') clients = JSON.parse(local);
  }
}

let selectedId   = null;
let activeFilter = 'All';
let docMode      = 'file';
let editingDocId = null;
let editingClientId = null;
let confirmCb    = null;
let pendingFile  = null;

const TYPE_BADGE = {
  'Tax Declaration':'background:#fef3c7;color:#92400e;',
  'Title':          'background:#d1fae5;color:#065f46;',
  'Deed of Sale':   'background:#dbeafe;color:#1e40af;',
  'Survey Plan':    'background:#ede9fe;color:#5b21b6;',
  'Photo':          'background:#fee2e2;color:#991b1b;',
  'Note':           'background:#f1f5f9;color:#475569;',
  'Other':          'background:#f3f4f6;color:#374151;',
};
const TYPE_DOT = {
  'Tax Declaration':'background:#f59e0b;',
  'Title':          'background:#10b981;',
  'Deed of Sale':   'background:#3b82f6;',
  'Survey Plan':    'background:#8b5cf6;',
  'Photo':          'background:#ef4444;',
  'Note':           'background:#94a3b8;',
  'Other':          'background:#6b7280;',
};
const DOC_TYPES = ['Tax Declaration','Title','Deed of Sale','Survey Plan','Photo','Other'];

// ─── PERSIST ──────────────────────────────────────────────────────────────────
async function persist() {
  if (ipc) {
    try {
      await ipc.invoke('save-json', clients);
    } catch (err) {
      console.error('Error saving via IPC:', err);
    }
  }
  try {
    localStorage.setItem('evalands_v2', JSON.stringify(clients));
  } catch (e) {}
}

// —— HELPERS ——
function esc(s) { return (s||'').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function uid() { return '_' + Math.random().toString(36).slice(2,9); }
function today() { return new Date().toISOString().slice(0,10); }
function fmtSize(b) {
  if(b<1024) return b+' B';
  if(b<1048576) return (b/1024).toFixed(0)+' KB';
  return (b/1048576).toFixed(1)+' MB';
}

function openModal(id) { const el=document.getElementById(id); if(el) el.style.display='flex'; }
function closeModal(id) { const el=document.getElementById(id); if(el) el.style.display='none'; }

// HELPER PARA SA SRC NG IMAGES AT FILES
function getFileSrc(doc) {
  if (!doc) return '';
  if (doc.filePath) {
    const cleanPath = doc.filePath.replace(/\\/g, '/');
    return `file://${cleanPath}`;
  }
  return doc.dataUrl || '';
}

// ─── RENDER ───────────────────────────────────────────────────────────────────
function render() { renderStats(); renderSidebar(); renderDetail(); }

function renderStats() {
  const cc = document.getElementById('client-count');
  const dc = document.getElementById('doc-count');
  if (cc) cc.textContent = clients.length;
  if (dc) dc.textContent = clients.reduce((s,c)=>s+(c.docs ? c.docs.length : 0),0);
}

function highlight(text, q) {
  if (!q) return esc(text);
  const idx = text.toLowerCase().indexOf(q.toLowerCase());
  if (idx === -1) return esc(text);
  return esc(text.slice(0, idx)) + '<mark>' + esc(text.slice(idx, idx + q.length)) + '</mark>' + esc(text.slice(idx + q.length));
}

function renderSidebar() {
  const searchInput = document.getElementById('search-input');
  const q = searchInput ? searchInput.value.toLowerCase().trim() : '';
  const list = document.getElementById('client-list');
  const badge = document.getElementById('search-doc-badge');
  const label = document.getElementById('sidebar-label');

  if (!list) return;

  const rows = [...clients]
    .map(c => {
      const nameMatch = c.name.toLowerCase().includes(q) || (c.address||'').toLowerCase().includes(q);
      const docMatches = q ? (c.docs || []).filter(d =>
        d.name.toLowerCase().includes(q) || d.type.toLowerCase().includes(q)
      ) : [];
      return { c, nameMatch, docMatches };
    })
    .filter(r => !q || r.nameMatch || r.docMatches.length > 0)
    .sort((a,b) => a.c.name.localeCompare(b.c.name));

  const totalDocMatches = rows.reduce((s,r) => s + r.docMatches.length, 0);
  if (badge) {
    if (q && totalDocMatches > 0) {
      badge.style.display = 'inline-block';
      badge.textContent   = totalDocMatches + ' doc' + (totalDocMatches>1?'s':'') + ' match';
    } else {
      badge.style.display = 'none';
    }
  }
  if (label) label.textContent = q ? 'Results' : 'A – Z';

  if (!rows.length) {
    list.innerHTML = `<p style="text-align:center;font-size:13px;color:#5a6a7a;margin-top:32px;padding:0 16px;">No results for "<b>${esc(q)}</b>"</p>`;
    renderGlobalSearch(q, []);
    return;
  }

  list.innerHTML = rows.map(({c, nameMatch, docMatches}) => {
    const active = c.id === selectedId;
    const hasDocMatch = !nameMatch && docMatches.length > 0;
    return `
    <button onclick="selectClientSearch('${c.id}', '${esc(q)}')" class="sidebar-item${active?' active':''}"
      style="width:100%;text-align:left;padding:11px 14px;border:none;border-bottom:1px solid #e5eaef;background:none;font-family:inherit;cursor:pointer;display:block;">
      <div style="display:flex;align-items:flex-start;gap:10px;">
        <div style="width:28px;height:28px;border-radius:50%;background:${active?'#18a820':'#0d1f3c'};display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;color:#fff;flex-shrink:0;margin-top:1px;">${c.name.charAt(0)}</div>
        <div style="flex:1;min-width:0;">
          <p style="margin:0;font-weight:600;font-size:13px;color:${active?'#166534':'#0d1f3c'};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${highlight(c.name, q)}</p>
          ${hasDocMatch
            ? `<p style="margin:2px 0 0;font-size:11px;color:#18a820;font-weight:600;">📄 ${docMatches.length} document${docMatches.length>1?'s':''} match</p>`
            : c.address ? `<p style="margin:2px 0 0;font-size:11px;color:#5a6a7a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(c.address)}</p>` : ''}
        </div>
        <span style="font-size:11px;font-family:'JetBrains Mono',monospace;color:${active?'#18a820':'#aab4be'};font-weight:600;flex-shrink:0;margin-top:2px;">${c.docs ? c.docs.length : 0}</span>
      </div>
    </button>`;
  }).join('');

  renderGlobalSearch(q, rows);
}

function renderGlobalSearch(q, rows) {
  const panel = document.getElementById('global-search-panel');
  const dl    = document.getElementById('doc-list');
  const sb    = document.getElementById('summary-bar');

  if (!panel || !dl) return;

  if (!q || !selectedId) {
    panel.style.display = 'none';
    dl.style.display    = 'block';
    if (sb) sb.style.display = 'flex';
    return;
  }

  const allMatches = [];
  rows.forEach(({c, docMatches}) => {
    docMatches.forEach(d => allMatches.push({c, d}));
  });

  if (!allMatches.length) {
    panel.style.display = 'none';
    dl.style.display    = 'block';
    if (sb) sb.style.display = 'flex';
    return;
  }

  dl.style.display    = 'none';
  if (sb) sb.style.display = 'none';
  panel.style.display = 'flex';
  panel.style.flexDirection = 'column';

  panel.innerHTML = `
    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:4px;">
      <p style="margin:0;font-size:13px;font-weight:700;color:#0d1f3c;">📄 ${allMatches.length} document${allMatches.length>1?'s':''} found for "<mark>${esc(q)}</mark>"</p>
      <button onclick="clearSearch()" style="background:none;border:none;font-size:12px;color:#d91a1a;font-weight:600;font-family:inherit;cursor:pointer;">✕ Clear</button>
    </div>
    <div style="display:flex;flex-direction:column;gap:8px;">
      ${allMatches.map(({c,d}) => renderCardWithClient(c,d,q)).join('')}
    </div>`;
}

function renderCardWithClient(c, d, q) {
  const badge = TYPE_BADGE[d.type]||'background:#f3f4f6;color:#374151;';
  const fileSrc = getFileSrc(d);
  const hasImg = d.kind==='image' && fileSrc;
  
  const viewBtn = d.kind==='image'
    ? `<button class="btn-icon view" onclick="selectedId='${c.id}';viewImage('${d.id}')" title="View Photo">
        <svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.964-7.178Z"/><path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z"/></svg>
      </button>` : '';
  const dlBtn = `<button class="btn-icon dl" onclick="selectedId='${c.id}';downloadDoc('${d.id}')" title="Download">
      <svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3"/></svg>
    </button>`;

  return `
  <div class="doc-card" style="display:flex;align-items:center;gap:14px;padding:12px 16px;">
    ${hasImg ? `<img src="${fileSrc}" onclick="selectedId='${c.id}';viewImage('${d.id}')" class="img-thumb" style="width:50px;height:50px;flex-shrink:0;" alt="${esc(d.name)}" />` : ''}
    <div style="flex:1;min-width:0;">
      <p style="margin:0;font-size:12px;color:#5a6a7a;font-weight:600;">👤 ${highlight(c.name, q)}</p>
      <p style="margin:3px 0 0;font-size:13px;font-weight:${d.kind==='note'?'400':'600'};color:${d.kind==='note'?'#5a6a7a':'#0d1f3c'};font-style:${d.kind==='note'?'italic':'normal'};line-height:1.4;">${highlight(d.name, q)}</p>
      <div style="display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-top:5px;">
        <span style="font-size:11px;font-weight:600;padding:2px 9px;border-radius:999px;${badge}">${highlight(d.type, q)}</span>
        <span style="font-size:11px;color:#aab4be;font-family:'JetBrains Mono',monospace;">${d.date}</span>
        ${d.size?`<span style="font-size:11px;color:#aab4be;font-family:'JetBrains Mono',monospace;">${d.size}</span>`:''}
      </div>
    </div>
    <div style="display:flex;align-items:center;gap:5px;flex-shrink:0;" class="no-print">
      ${viewBtn}${dlBtn}
    </div>
  </div>`;
}

function clearSearch() {
  const si = document.getElementById('search-input');
  if (si) si.value = '';
  renderSidebar();
  renderDetail();
}

function renderDetail() {
  const client = clients.find(c=>c.id===selectedId);
  const emptyState = document.getElementById('empty-state');
  const clientDetail = document.getElementById('client-detail');
  
  if (emptyState) emptyState.style.display = client ? 'none' : 'flex';
  if (clientDetail) clientDetail.style.display = client ? 'flex' : 'none';
  if (!client) return;

  document.getElementById('client-avatar').textContent = client.name.charAt(0);
  document.getElementById('client-name-disp').textContent = client.name;
  document.getElementById('client-since-disp').textContent = 'Client since ' + client.createdAt;

  const meta = document.getElementById('client-meta-disp');
  if (meta) {
    meta.innerHTML = [
      client.contact ? `<span style="display:flex;align-items:center;gap:4px;font-size:12px;color:#5a6a7a;">📞 ${esc(client.contact)}</span>` : '',
      client.address ? `<span style="display:flex;align-items:center;gap:4px;font-size:12px;color:#5a6a7a;">📍 ${esc(client.address)}</span>` : '',
    ].filter(Boolean).join('');
  }

  const tabs = document.getElementById('filter-tabs');
  const allTypes = ['All', ...DOC_TYPES, 'Note'];
  if (tabs) {
    tabs.innerHTML = allTypes.map(t => `
      <button onclick="setFilter('${t}')" class="tab-pill${activeFilter===t?' active':''}"
        style="padding:4px 12px;font-size:12px;font-weight:600;border:none;font-family:inherit;cursor:pointer;">
        ${t}
      </button>`).join('');
  }

  const activeDocs = (client.docs || []).filter(d => {
    if (fs && d.filePath) {
      return fs.existsSync(d.filePath);
    }
    return true;
  });

  const docs = activeFilter === 'All' ? activeDocs : activeDocs.filter(d => d.type === activeFilter);

  const dl = document.getElementById('doc-list');

  const searchInput = document.getElementById('search-input');
  const q = searchInput ? searchInput.value.toLowerCase().trim() : '';
  const panel = document.getElementById('global-search-panel');

  if (q && panel) {
    if (dl) dl.style.display = 'none';
    panel.style.display = 'flex';
  } else if (dl) {
    dl.style.display = 'block';
    if (panel) panel.style.display = 'none';

    if (!docs || !docs.length) {
      dl.innerHTML = `
        <div style="display:flex;flex-direction:column;align-items:center;justify-content:center;height:200px;text-align:center;">
          <div style="width:56px;height:56px;background:#e8f5e9;border-radius:14px;display:flex;align-items:center;justify-content:center;margin-bottom:12px;">
            <svg width="28" height="28" fill="none" stroke="#18a820" stroke-width="1.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m6.75 12H9m1.5-12H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z"/></svg>
          </div>
          <p style="font-weight:700;font-size:14px;color:#0d1f3c;margin:0;">No documents here</p>
          <button onclick="openAddDocModal()" style="margin-top:10px;background:none;border:none;font-size:12px;font-weight:600;color:#18a820;cursor:pointer;text-decoration:underline;font-family:inherit;">Add a document</button>
        </div>`;
    } else {
      dl.innerHTML = `<div style="display:flex;flex-direction:column;gap:8px;">${docs.map(renderCard).join('')}</div>`;
    }
  }
  renderSummary(client);
}

function renderCard(d) {
  const isNote  = d.kind==='note';
  const isImage = d.kind==='image';
  const fileSrc = getFileSrc(d);
  const hasImg  = isImage && fileSrc;
  const badge   = TYPE_BADGE[d.type]||'background:#f3f4f6;color:#374151;';

  const viewBtn = (isImage) ? `
    <button class="btn-icon view" onclick="viewImage('${d.id}')" title="${hasImg?'View Photo':'No image uploaded yet'}">
      <svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.964-7.178Z"/><path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z"/></svg>
    </button>` : '';

  const thumb = hasImg ? `
    <img src="${fileSrc}" alt="${esc(d.name)}" onclick="viewImage('${d.id}')"
      class="img-thumb" style="width:60px;height:60px;flex-shrink:0;" />` : '';

  const iconSvg = isNote
    ? `<svg width="20" height="20" fill="none" stroke="#f59e0b" stroke-width="1.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125"/></svg>`
    : isImage && !hasImg
    ? `<svg width="20" height="20" fill="none" stroke="#d91a1a" stroke-width="1.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 0 0 1.5-1.5V6a1.5 1.5 0 0 0-1.5-1.5H3.75A1.5 1.5 0 0 0 2.25 6v12a1.5 1.5 0 0 0 1.5 1.5Zm10.5-11.25h.008v.008h-.008V8.25Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z"/></svg>`
    : `<svg width="20" height="20" fill="none" stroke="#d91a1a" stroke-width="1.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z"/></svg>`;

  return `
  <div class="doc-card" style="display:flex;align-items:center;gap:14px;padding:14px 16px;">
    ${hasImg ? thumb : `<div style="flex-shrink:0;margin-top:1px;">${iconSvg}</div>`}
    <div style="flex:1;min-width:0;">
      <p style="margin:0;font-size:13px;font-weight:${isNote?'400':'600'};color:${isNote?'#5a6a7a':'#0d1f3c'};font-style:${isNote?'italic':'normal'};line-height:1.4;">${esc(d.name)}</p>
      <div style="display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-top:6px;">
        <span style="font-size:11px;font-weight:600;padding:2px 9px;border-radius:999px;${badge}">${d.type}</span>
        <span style="font-size:11px;color:#aab4be;font-family:'JetBrains Mono',monospace;">${d.date}</span>
        ${d.size?`<span style="font-size:11px;color:#aab4be;font-family:'JetBrains Mono',monospace;">${d.size}</span>`:''}
      </div>
    </div>
    <div style="display:flex;align-items:center;gap:5px;flex-shrink:0;" class="no-print">
      ${viewBtn}
      <button class="btn-icon dl" onclick="downloadDoc('${d.id}')" title="Download">
        <svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3"/></svg>
      </button>
      <button class="btn-icon edit" onclick="openEditDocModal('${d.id}')" title="${isNote?'Edit Note':'Edit Document'}">
        <svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125"/></svg>
      </button>
      <button class="btn-icon del" onclick="confirmDeleteDoc('${d.id}')" title="Delete">
        <svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0"/></svg>
      </button>
    </div>
  </div>`;
}

function renderSummary(client) {
  const bar = document.getElementById('summary-bar');
  if (!bar) return;
  const counts = {};
  (client.docs || []).forEach(d => { counts[d.type]=(counts[d.type]||0)+1; });
  const html = Object.entries(counts).map(([t,n])=>
    `<span style="display:flex;align-items:center;gap:6px;font-size:11px;font-family:'JetBrains Mono',monospace;color:#5a6a7a;">
      <span style="width:8px;height:8px;border-radius:50%;display:inline-block;${TYPE_DOT[t]||'background:#6b7280;'}"></span>
      ${t}: <b>${n}</b>
    </span>`).join('');
  bar.innerHTML = html || `<span style="font-size:11px;color:#aab4be;">No documents</span>`;
}

// ─── TOAST ────────────────────────────────────────────────────────────────────
let toastTimer;
function showToast(msg) {
  const t = document.getElementById('toast');
  if (!t) return;
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2800);
}

// ─── DOWNLOAD ─────────────────────────────────────────────────────────────────
function downloadDoc(docId) {
  const c = clients.find(x=>x.id===selectedId);
  const d = c?.docs.find(x=>x.id===docId);
  if (!d) return;
  
  if (d.kind === 'note') {
    const blob = new Blob([d.name], {type:'text/plain'});
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href = url; a.download = 'Note - ' + c.name + ' (' + d.date + ').txt';
    a.click(); URL.revokeObjectURL(url);
    showToast('✓ Note downloaded as .txt');
    return;
  }

  const fileSrc = getFileSrc(d);
  if (fileSrc) {
    const a = document.createElement('a');
    a.href = fileSrc;
    a.download = d.name || 'downloaded_file';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    showToast('✓ Downloading: ' + d.name);
  } else {
    showToast('⚠ File not available — re-upload to enable download');
  }
}

// ─── CLIENT ACTIONS ───────────────────────────────────────────────────────────
function selectClient(id) { selectedId=id; activeFilter='All'; render(); }

function selectClientSearch(id, q) {
  selectedId   = id;
  activeFilter = 'All';
  renderDetail();
  renderSidebar();
  renderStats();
}
function setFilter(f)     { activeFilter=f; renderDetail(); }

function openAddClientModal() {
  editingClientId = null;
  document.getElementById('mc-title').textContent = 'New Client';
  document.getElementById('mc-sub').textContent   = 'Add a new property client record';
  document.getElementById('mc-save-btn').textContent = 'Add Client';
  document.getElementById('mc-name').value    = '';
  document.getElementById('mc-contact').value = '';
  document.getElementById('mc-address').value = '';
  document.getElementById('mc-since-row').style.display = 'none';
  openModal('modal-client');
  setTimeout(()=>document.getElementById('mc-name').focus(),80);
}

function openEditClientModal() {
  const c = clients.find(x=>x.id===selectedId);
  if (!c) return;
  editingClientId = c.id;
  document.getElementById('mc-title').textContent = 'Edit Client Info';
  document.getElementById('mc-sub').textContent   = 'Update the details below and save';
  document.getElementById('mc-save-btn').textContent = 'Save Changes';
  document.getElementById('mc-name').value    = c.name;
  document.getElementById('mc-contact').value = c.contact || '';
  document.getElementById('mc-address').value = c.address || '';
  document.getElementById('mc-since').value   = c.createdAt || '';
  document.getElementById('mc-since-row').style.display = 'block';
  openModal('modal-client');
  setTimeout(()=>document.getElementById('mc-name').focus(),80);
}

function saveClient() {
  const name = document.getElementById('mc-name').value.trim();
  if (!name) { alert('Name is required.'); return; }
  if (editingClientId) {
    const c = clients.find(x=>x.id===editingClientId);
    c.name    = name;
    c.contact = document.getElementById('mc-contact').value.trim();
    c.address = document.getElementById('mc-address').value.trim();
    const since = document.getElementById('mc-since').value;
    if (since) c.createdAt = since;
  } else {
    const nc = { id:uid(), name,
      contact: document.getElementById('mc-contact').value.trim(),
      address: document.getElementById('mc-address').value.trim(),
      createdAt: today(), docs:[] };
    clients.push(nc);
    selectedId = nc.id;
  }
  persist(); closeModal('modal-client'); render();
}

function deleteCurrentClient() {
  const c = clients.find(x=>x.id===selectedId);
  if (!c) return;
  showConfirm(`Delete client "${c.name}" and all their documents?`, async ()=>{
    if (ipc && c.docs) {
      for (const d of c.docs) {
        if (d.filePath) {
          await ipc.invoke('delete-file-permanently', d.filePath);
        }
      }
    }
    clients = clients.filter(x=>x.id!==selectedId);
    selectedId = clients.length ? clients[0].id : null;
    persist(); render();
  });
}

// ─── DOC ACTIONS ─────────────────────────────────────────────────────────────
function openAddDocModal() {
  editingDocId = null; pendingFile = null;
  document.getElementById('md-title').textContent = 'Add Document';
  document.getElementById('md-save-btn').textContent = 'Add';
  document.getElementById('md-toggle').style.display = 'flex';
  document.getElementById('md-fname').value = '';
  document.getElementById('md-note').value  = '';
  document.getElementById('md-type').value  = 'Tax Declaration';
  document.getElementById('md-upload-label').textContent = 'Click or drag file here';
  document.getElementById('md-upload-area').style.borderColor = '#d0d9e3';
  document.getElementById('md-file').value  = '';
  setDocMode('file');
  openModal('modal-doc');
}

function openEditDocModal(docId) {
  const c = clients.find(x=>x.id===selectedId);
  const d = c?.docs.find(x=>x.id===docId);
  if (!d) return;
  editingDocId = docId; pendingFile = null;
  document.getElementById('md-title').textContent = d.kind==='note' ? 'Edit Note' : 'Edit Document';
  document.getElementById('md-save-btn').textContent = 'Save Changes';
  document.getElementById('md-toggle').style.display = 'none';

  if (d.kind==='note') {
    setDocMode('note');
    document.getElementById('md-note').value = d.name;
  } else {
    setDocMode('file');
    document.getElementById('md-fname').value = d.name;
    document.getElementById('md-type').value  = d.type;
    document.getElementById('md-upload-label').textContent = 'Click to replace file (optional)';
  }
  openModal('modal-doc');
}

function setDocMode(mode) {
  docMode = mode;
  document.getElementById('md-file-fields').style.display = mode==='file' ? 'flex' : 'none';
  if (mode==='file') document.getElementById('md-file-fields').style.flexDirection='column';
  document.getElementById('md-note-fields').style.display  = mode==='note' ? 'block' : 'none';
  document.getElementById('md-btn-file').className = 'toggle-btn' + (mode==='file' ? ' active' : '');
  document.getElementById('md-btn-note').className = 'toggle-btn' + (mode==='note' ? ' active' : '');
}

function handleFileSelect(e) { const f=e.target.files[0]; if(f) processFile(f); }
function handleDrop(e) {
  e.preventDefault();
  document.getElementById('md-upload-area').style.borderColor='#d0d9e3';
  document.getElementById('md-upload-area').style.background='#fff';
  const f=e.dataTransfer.files[0]; if(f) processFile(f);
}

async function processFile(file) {
  document.getElementById('md-fname').value = file.name;
  const ext = file.name.split('.').pop().toLowerCase();
  const isImg = ['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(ext);

  if (isImg) {
    document.getElementById('md-type').value = 'Photo';
  }

  let savedPath = null;

  if (ipc) {
    try {
      const arrayBuffer = await file.arrayBuffer();
      const buffer = Array.from(new Uint8Array(arrayBuffer));
      const uniqueName = Date.now() + '_' + file.name;

      savedPath = await ipc.invoke('save-file', {
        name: uniqueName,
        buffer: buffer
      });
    } catch (err) {
      console.error('Error saving physical file:', err);
    }
  }

  pendingFile = {
    filePath: savedPath,
    dataUrl: null,
    size: fmtSize(file.size),
    kind: isImg ? 'image' : (ext === 'pdf' ? 'pdf' : 'file')
  };

  document.getElementById('md-upload-label').textContent = '✓ ' + file.name;
  document.getElementById('md-upload-area').style.borderColor = '#18a820';
}

function saveDoc() {
  const c = clients.find(x => x.id === selectedId);
  if (!c) return;

  if (editingDocId) {
    const d = c.docs.find(x => x.id === editingDocId);
    if (d.kind === 'note') {
      const txt = document.getElementById('md-note').value.trim();
      if (!txt) { alert('Note cannot be empty.'); return; }
      d.name = txt;
    } else {
      const nm = document.getElementById('md-fname').value.trim();
      if (!nm) { alert('File name is required.'); return; }
      d.name = nm;
      d.type = document.getElementById('md-type').value;
      if (pendingFile) { 
        d.kind = pendingFile.kind; 
        d.dataUrl = pendingFile.dataUrl; 
        d.size = pendingFile.size; 
        d.filePath = pendingFile.filePath;
      }
    }
  } else {
    if (docMode === 'note') {
      const txt = document.getElementById('md-note').value.trim();
      if (!txt) { alert('Note cannot be empty.'); return; }
      c.docs.unshift({
        id: uid(),
        name: txt,
        type: 'Note',
        kind: 'note',
        date: today(),
        size: null,
        dataUrl: null,
        filePath: null
      });
    } else {
      const nm = document.getElementById('md-fname').value.trim();
      if (!nm) { alert('File name is required.'); return; }
      const ext = nm.split('.').pop().toLowerCase();
      const kind = pendingFile?.kind || (['jpg','jpeg','png','gif','webp'].includes(ext) ? 'image' : ext === 'pdf' ? 'pdf' : 'file');
      
      c.docs.unshift({
        id: uid(),
        name: nm,
        type: document.getElementById('md-type').value,
        kind,
        date: today(),
        size: pendingFile?.size || null,
        dataUrl: pendingFile?.dataUrl || null,
        filePath: pendingFile?.filePath || null
      });
    }
  }

  persist();
  closeModal('modal-doc');
  render();
}

function confirmDeleteDoc(docId) {
  const c = clients.find(x => x.id === selectedId);
  const d = c?.docs.find(x => x.id === docId);
  if (!d) return;

  showConfirm(d.kind === 'note' ? 'Delete this note?' : `Delete "${d.name}"?`, async () => {
    if (ipc && d.filePath) {
      await ipc.invoke('delete-file-permanently', d.filePath);
    }

    c.docs = c.docs.filter(x => x.id !== docId);

    persist();
    render();
    showToast('Document permanently deleted.');
  });
}

// ─── IMAGE VIEWER ─────────────────────────────────────────────────────────────
function viewImage(docId) {
  const c = clients.find(x=>x.id===selectedId);
  const d = c?.docs.find(x=>x.id===docId);
  if (!d) return;

  const fileSrc = getFileSrc(d);
  if (!fileSrc) {
    alert('No image has been uploaded for this document.\n\nClick the Edit button to upload an image file.');
    return;
  }
  document.getElementById('modal-image-img').src = fileSrc;
  document.getElementById('modal-image-name').textContent = d.name;
  openModal('modal-image');
}

function printImage() {
  const src = document.getElementById('modal-image-img').src;
  const w = window.open('','_blank');
  w.document.write(`<!DOCTYPE html><html><body style="margin:0;background:#000;display:flex;align-items:center;justify-content:center;min-height:100vh;">
    <img src="${src}" style="max-width:100%;max-height:100vh;object-fit:contain;" onload="window.print();"/>
  </body></html>`);
  w.document.close();
}

function printClient() { window.print(); }

// ─── CONFIRM MODAL ────────────────────────────────────────────────────────────
function showConfirm(msg, cb) {
  document.getElementById('confirm-msg').textContent = msg;
  confirmCb = cb;
  openModal('modal-confirm');
}

// ─── KEYBOARD & BACKDROP ──────────────────────────────────────────────────────
document.addEventListener('keydown', e=>{
  if (e.key==='Escape') ['modal-client','modal-doc','modal-image','modal-confirm'].forEach(closeModal);
});

['modal-client','modal-doc','modal-confirm'].forEach(id=>{
  const el = document.getElementById(id);
  if (el) el.addEventListener('click', function(e){ if(e.target===this) closeModal(id); });
});
const imgModal = document.getElementById('modal-image');
if (imgModal) {
  imgModal.addEventListener('click', function(e){ if(e.target===this) closeModal('modal-image'); });
}

const confirmOkBtn = document.getElementById('confirm-ok-btn');
if (confirmOkBtn) {
  confirmOkBtn.addEventListener('click', ()=>{
    if (confirmCb) { confirmCb(); confirmCb=null; }
    closeModal('modal-confirm');
  });
}

// ─── EVENT LISTENERS FOR SEARCH INPUT ──────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  const searchInput = document.getElementById('search-input');
  if (searchInput) {
    searchInput.addEventListener('input', () => {
      renderSidebar();
      renderDetail();
    });
  }
});

// ─── INIT ─────────────────────────────────────────────────────────────────────
loadInitialData().then(() => {
  const searchInput = document.getElementById('search-input');
  if (searchInput) {
    searchInput.addEventListener('input', () => {
      renderSidebar();
      renderDetail();
    });
  }
  render();
});