// ═══════════════════════════════════════════════════════════════════════════
// DevOps Control Panel — Frontend Logic
// ═══════════════════════════════════════════════════════════════════════════

const API = window.location.origin + '/api';
const logEntries = [];

// ─── Navigation ────────────────────────────────────────────────────────────

document.querySelectorAll('.nav-item').forEach(btn => {
  btn.addEventListener('click', () => {
    const view = btn.dataset.view;
    document.querySelectorAll('.nav-item').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    document.querySelectorAll('.view-panel').forEach(p => p.classList.remove('active'));
    document.getElementById('view-' + view).classList.add('active');
    
    // Set title based on view
    let title = view.charAt(0).toUpperCase() + view.slice(1);
    document.getElementById('page-title').textContent = title;
    
    if (view === 'containers') loadContainers();
    if (view === 'kubernetes') { loadPods(); loadDeployments(); }
  });
});

// ─── Toast Notifications ───────────────────────────────────────────────────

function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  const icons = { 
    success: '<i class="ph-duotone ph-check-circle"></i>', 
    error: '<i class="ph-duotone ph-x-circle"></i>', 
    info: '<i class="ph-duotone ph-info"></i>' 
  };
  toast.innerHTML = `${icons[type] || icons.info} <span>${message}</span>`;
  container.appendChild(toast);
  setTimeout(() => { toast.style.opacity = '0'; setTimeout(() => toast.remove(), 400); }, 4000);
}

// ─── Logging ───────────────────────────────────────────────────────────────

function addLog(message, type = 'info') {
  const time = new Date().toLocaleTimeString();
  logEntries.push({ time, message, type });
  const panel = document.getElementById('log-panel');
  const entry = document.createElement('div');
  entry.className = `log-entry log-${type}`;
  entry.innerHTML = `<span class="log-time">[${time}]</span>${escapeHtml(message)}`;
  panel.appendChild(entry);
  panel.scrollTop = panel.scrollHeight;
}

function clearLogs() {
  document.getElementById('log-panel').innerHTML =
    '<div class="log-entry log-info"><span class="log-time">[System]</span>Logs cleared.</div>';
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// ─── API Helper ────────────────────────────────────────────────────────────

async function apiCall(url, options = {}) {
  try {
    const res = await fetch(API + url, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    });
    return await res.json();
  } catch (err) {
    addLog(`System Error: ${err.message}`, 'error');
    return { success: false, error: err.message };
  }
}

// ─── Status Badge Helper ──────────────────────────────────────────────────

function statusBadge(state) {
  const s = (state || '').toLowerCase();
  if (s === 'running') return '<span class="badge badge-running"><span class="badge-dot"></span>Running</span>';
  if (s === 'exited' || s === 'stopped') return '<span class="badge badge-stopped"><span class="badge-dot"></span>Stopped</span>';
  if (s === 'pending') return '<span class="badge badge-pending"><span class="badge-dot"></span>Pending</span>';
  if (s === 'succeeded') return '<span class="badge badge-running"><span class="badge-dot"></span>Succeeded</span>';
  if (s === 'failed') return '<span class="badge badge-stopped"><span class="badge-dot"></span>Failed</span>';
  return `<span class="badge badge-pending"><span class="badge-dot"></span>${escapeHtml(state || 'Unknown')}</span>`;
}

// ─── Docker: Load Containers ──────────────────────────────────────────────

async function loadContainers() {
  addLog('Fetching Docker containers...', 'info');
  const data = await apiCall('/docker/containers');

  // Update dashboard stats
  if (data.success && data.containers) {
    const total = data.containers.length;
    const running = data.containers.filter(c => c.state === 'running').length;
    document.getElementById('stat-containers').textContent = total;
    document.getElementById('stat-containers-running').innerHTML = `<i class="ph-duotone ph-play-circle"></i> ${running} running`;
    renderContainersTable(data.containers, 'containers-table', true);
    renderContainersTable(data.containers.slice(0, 5), 'dashboard-containers-table', false);
    addLog(`Found ${total} containers (${running} running)`, 'success');
  } else {
    document.getElementById('stat-containers').textContent = '0';
    document.getElementById('stat-containers-running').innerHTML = data.error ? '<i class="ph-duotone ph-warning"></i> Docker unavailable' : '<i class="ph-duotone ph-info"></i> No containers';
    const msg = data.error || 'No containers found';
    renderEmpty('containers-table', 6, msg);
    renderEmpty('dashboard-containers-table', 4, msg);
    addLog('Docker fault: ' + msg, 'error');
  }
}

function renderContainersTable(containers, tableId, full) {
  const tbody = document.getElementById(tableId);
  if (!containers.length) {
    renderEmpty(tableId, full ? 6 : 4, 'No containers found');
    return;
  }
  tbody.innerHTML = containers.map(c => `<tr>
    ${full ? `<td class="mono">${escapeHtml(c.id?.substring(0, 12) || '')}</td>` : ''}
    <td><strong>${escapeHtml(c.name || '')}</strong></td>
    <td class="mono">${escapeHtml(c.image || '')}</td>
    <td>${statusBadge(c.state)}</td>
    ${full ? `<td class="mono">${escapeHtml(c.ports || '—')}</td>` : ''}
    <td>
      <div class="action-group">
        ${c.state === 'running'
          ? `<button class="btn-action btn-danger" onclick="dockerAction(this, 'stop','${c.id}')"><i class="ph-duotone ph-stop"></i> Stop</button>
             <button class="btn-action" onclick="dockerAction(this, 'restart','${c.id}')"><i class="ph-duotone ph-arrows-clockwise"></i> Restart</button>`
          : `<button class="btn-action btn-success" onclick="dockerAction(this, 'start','${c.id}')"><i class="ph-duotone ph-play"></i> Start</button>`
        }
        ${full ? `<button class="btn-action" onclick="viewContainerLogs('${c.id}')"><i class="ph-duotone ph-terminal"></i> Logs</button>` : ''}
      </div>
    </td>
  </tr>`).join('');
}

// ─── Docker: Actions ──────────────────────────────────────────────────────

async function dockerAction(btn, action, id) {
  if (btn) {
    btn.disabled = true;
    btn.innerHTML = `<i class="ph-duotone ph-spinner-gap ph-spin"></i> ${action}ing...`;
  }
  
  addLog(`Docker ${action} → ${id}`, 'info');
  showToast(`${action}ing container ${id.substring(0, 12)}...`, 'info');
  const data = await apiCall(`/docker/${action}/${id}`, { method: 'POST' });
  
  if (data.success) {
    showToast(`Container ${action}ed successfully`, 'success');
    addLog(`Docker ${action} succeeded: ${data.output}`, 'success');
  } else {
    showToast(`Failed to ${action} container`, 'error');
    addLog(`Docker ${action} failed: ${data.output}`, 'error');
    if (btn) btn.disabled = false; // re-enable if failed, though loadContainers will overwrite
  }
  setTimeout(loadContainers, 1000);
}

async function viewContainerLogs(id) {
  addLog(`Fetching logs for container ${id}`, 'info');
  const data = await apiCall(`/docker/logs/${id}`);
  if (data.success) {
    addLog(`=== Logs for ${id.substring(0, 12)} ===`, 'info');
    data.output.split('\n').forEach(line => addLog(line, 'info'));
  } else {
    addLog(`Failed to fetch logs: ${data.output}`, 'error');
  }
  // Switch to logs view
  document.querySelector('[data-view="logs"]').click();
}

// ─── Kubernetes: Load Pods ────────────────────────────────────────────────

async function loadPods() {
  addLog('Fetching Kubernetes pods...', 'info');
  const data = await apiCall('/k8s/pods');

  if (data.success && data.pods) {
    document.getElementById('stat-pods').textContent = data.pods.length;
    const running = data.pods.filter(p => p.status === 'Running').length;
    document.getElementById('stat-pods-running').innerHTML = `<i class="ph-duotone ph-play-circle"></i> ${running} running`;
    renderPodsTable(data.pods);
    addLog(`Found ${data.pods.length} pods (${running} running)`, 'success');
  } else {
    document.getElementById('stat-pods').textContent = '0';
    document.getElementById('stat-pods-running').innerHTML = data.error ? '<i class="ph-duotone ph-warning"></i> kubectl unavailable' : '<i class="ph-duotone ph-info"></i> No pods';
    renderEmpty('pods-table', 6, data.error || 'No pods found');
    addLog('K8s fault: ' + (data.error || 'No pods'), 'error');
  }
}

function renderPodsTable(pods) {
  const tbody = document.getElementById('pods-table');
  if (!pods.length) { renderEmpty('pods-table', 6, 'No pods found'); return; }
  tbody.innerHTML = pods.map(p => `<tr>
    <td><strong>${escapeHtml(p.name)}</strong></td>
    <td class="mono">${escapeHtml(p.namespace)}</td>
    <td>${statusBadge(p.status)}</td>
    <td>${p.ready}</td>
    <td>${p.restarts}</td>
    <td>
      <div class="action-group">
        <button class="btn-action" onclick="restartPod(this, '${p.name}','${p.namespace}')"><i class="ph-duotone ph-arrows-clockwise"></i> Restart</button>
        <button class="btn-action btn-danger" onclick="deletePod(this, '${p.name}','${p.namespace}')"><i class="ph-duotone ph-trash"></i> Delete</button>
      </div>
    </td>
  </tr>`).join('');
}

// ─── Kubernetes: Load Deployments ─────────────────────────────────────────

async function loadDeployments() {
  const data = await apiCall('/k8s/deployments');
  if (data.success && data.deployments) {
    document.getElementById('stat-deployments').textContent = data.deployments.length;
    document.getElementById('stat-deployments-info').innerHTML = '<i class="ph-duotone ph-check-circle"></i> Active deployments';
    renderDeploymentsTable(data.deployments);
  } else {
    document.getElementById('stat-deployments').textContent = '0';
    document.getElementById('stat-deployments-info').innerHTML = data.error ? '<i class="ph-duotone ph-warning"></i> kubectl unavailable' : '<i class="ph-duotone ph-info"></i> None';
    renderEmpty('deployments-table', 5, data.error || 'No deployments found');
  }
}

function renderDeploymentsTable(deps) {
  const tbody = document.getElementById('deployments-table');
  if (!deps.length) { renderEmpty('deployments-table', 5, 'No deployments found'); return; }
  tbody.innerHTML = deps.map(d => `<tr>
    <td><strong>${escapeHtml(d.name)}</strong></td>
    <td class="mono">${escapeHtml(d.namespace)}</td>
    <td>${d.replicas}</td>
    <td>${d.ready}/${d.replicas}</td>
    <td>
      <div class="action-group">
        <button class="btn-action btn-success" onclick="quickScale(this, '${d.name}','${d.namespace}',${d.replicas + 1})"><i class="ph-duotone ph-caret-up"></i> Scale Up</button>
        <button class="btn-action btn-danger" onclick="quickScale(this, '${d.name}','${d.namespace}',${Math.max(0, d.replicas - 1)})"><i class="ph-duotone ph-caret-down"></i> Scale Down</button>
      </div>
    </td>
  </tr>`).join('');
}

// ─── Kubernetes: Actions ──────────────────────────────────────────────────

async function restartPod(btn, name, ns) {
  if (btn) { btn.disabled = true; btn.innerHTML = `<i class="ph-duotone ph-spinner-gap ph-spin"></i> Restarting...`; }
  addLog(`Restarting pod ${name} in ${ns}`, 'info');
  showToast(`Restarting pod ${name}...`, 'info');
  
  const data = await apiCall(`/k8s/restart/${name}?namespace=${ns}`, { method: 'POST' });
  if (data.success) { showToast('Pod restarted', 'success'); addLog(`Pod restart succeeded`, 'success'); }
  else { showToast('Pod restart failed', 'error'); addLog(`Pod restart failed: ${data.output}`, 'error'); if (btn) btn.disabled = false; }
  setTimeout(loadPods, 2000);
}

async function deletePod(btn, name, ns) {
  if (!confirm(`Delete pod "${name}" in namespace "${ns}"?`)) return;
  if (btn) { btn.disabled = true; btn.innerHTML = `<i class="ph-duotone ph-spinner-gap ph-spin"></i> Deleting...`; }
  addLog(`Deleting pod ${name}`, 'info');
  
  const data = await apiCall(`/k8s/pod/${name}?namespace=${ns}`, { method: 'DELETE' });
  if (data.success) { showToast('Pod deleted', 'success'); addLog('Pod deleted', 'success'); }
  else { showToast('Delete failed', 'error'); addLog(`Delete failed: ${data.output}`, 'error'); if (btn) btn.disabled = false; }
  setTimeout(loadPods, 2000);
}

async function quickScale(btn, dep, ns, replicas) {
  if (btn) { btn.disabled = true; btn.innerHTML = `<i class="ph-duotone ph-spinner-gap ph-spin"></i> Scaling...`; }
  addLog(`Scaling ${dep} to ${replicas} replicas`, 'info');
  showToast(`Scaling ${dep} to ${replicas}...`, 'info');
  
  const data = await apiCall('/k8s/scale', {
    method: 'POST', body: JSON.stringify({ deployment: dep, namespace: ns, replicas }),
  });
  if (data.success) { showToast('Scaled successfully', 'success'); addLog('Scale succeeded', 'success'); }
  else { showToast('Scale failed', 'error'); addLog(`Scale failed: ${data.output}`, 'error'); if (btn) btn.disabled = false; }
  setTimeout(loadDeployments, 2000);
}

// ─── Scale Modal ──────────────────────────────────────────────────────────

function openScaleModal() { document.getElementById('scale-modal').classList.add('active'); }
function closeScaleModal() { document.getElementById('scale-modal').classList.remove('active'); }

async function scaleDeployment() {
  const dep = document.getElementById('scale-deployment').value.trim();
  const ns = document.getElementById('scale-namespace').value.trim() || 'default';
  const replicas = parseInt(document.getElementById('scale-replicas').value, 10);
  
  if (!dep) { showToast('Enter deployment name', 'error'); return; }
  if (isNaN(replicas) || replicas < 0) { showToast('Invalid replica count', 'error'); return; }
  
  closeScaleModal();
  await quickScale(null, dep, ns, replicas);
}

// Close modal on overlay click
document.getElementById('scale-modal').addEventListener('click', e => {
  if (e.target.id === 'scale-modal') closeScaleModal();
});

// Modal keyboard accessibility
document.getElementById('scale-modal').addEventListener('keydown', e => {
  if (e.key === 'Enter') {
    e.preventDefault();
    scaleDeployment();
  }
  if (e.key === 'Escape') {
    closeScaleModal();
  }
});

// ─── Helpers ──────────────────────────────────────────────────────────────

function renderEmpty(tableId, cols, msg) {
  document.getElementById(tableId).innerHTML =
    `<tr><td colspan="${cols}"><div class="empty-state">
      <div class="empty-icon"><i class="ph-duotone ph-tray"></i></div><p>${escapeHtml(msg)}</p>
      <div class="empty-hint">Ensure Docker/kubectl is accessible</div>
    </div></td></tr>`;
}

// ─── Refresh All ──────────────────────────────────────────────────────────

async function refreshAll() {
  const btn = document.getElementById('btn-refresh');
  if(btn) btn.classList.add('spinning');
  await Promise.all([loadContainers(), loadPods(), loadDeployments(), loadSystemInfo()]);
  if(btn) btn.classList.remove('spinning');
  showToast('Dashboard refreshed', 'success');
}

async function loadSystemInfo() {
  const data = await apiCall('/system/info');
  if (data.uptime) {
    const mins = Math.floor(data.uptime / 60);
    const hrs = Math.floor(mins / 60);
    document.getElementById('stat-uptime').textContent = hrs > 0 ? `${hrs}h ${mins % 60}m` : `${mins}m`;
  }
}

// ─── Health Check & Auto-Fix ──────────────────────────────────────────────

let currentHealthIssues = { stoppedContainers: [], failedPods: [] };

async function runHealthCheck() {
  const btn = document.getElementById('btn-run-health');
  btn.disabled = true;
  btn.innerHTML = `<i class="ph-duotone ph-spinner-gap ph-spin"></i> Checking...`;
  
  addLog('Running health check...', 'info');
  const data = await apiCall('/health-check');
  
  btn.disabled = false;
  btn.innerHTML = `<i class="ph-duotone ph-stethoscope"></i> Run Health Check`;

  if (!data.success) {
    showToast('Health check failed', 'error');
    return;
  }

  const { containers, pods } = data;
  currentHealthIssues = { 
    stoppedContainers: containers.stoppedList || [], 
    failedPods: pods.failedList || [] 
  };

  const hasIssues = currentHealthIssues.stoppedContainers.length > 0 || currentHealthIssues.failedPods.length > 0;
  
  const autoFixBtn = document.getElementById('btn-auto-fix');
  if (hasIssues) {
    autoFixBtn.disabled = false;
    autoFixBtn.style.animation = 'pulse 2s infinite';
  } else {
    autoFixBtn.disabled = true;
    autoFixBtn.style.animation = 'none';
  }

  const resultsDiv = document.getElementById('health-results');
  resultsDiv.innerHTML = `
    <div style="display: flex; gap: 20px; margin-top: 10px;">
      <div style="flex: 1; padding: 12px; background: rgba(0,0,0,0.2); border-radius: 8px; border-left: 4px solid ${containers.stopped > 0 ? 'var(--danger)' : 'var(--success)'};">
        <h4 style="margin: 0 0 8px 0; color: #fff;"><i class="ph-duotone ph-cube"></i> Docker Health</h4>
        <div style="font-size: 14px;">Total: ${containers.total} | Running: <span style="color: var(--success)">${containers.running}</span> | Stopped: <span style="color: ${containers.stopped > 0 ? 'var(--danger)' : '#a1a1aa'}">${containers.stopped}</span></div>
      </div>
      <div style="flex: 1; padding: 12px; background: rgba(0,0,0,0.2); border-radius: 8px; border-left: 4px solid ${pods.failed > 0 ? 'var(--danger)' : 'var(--success)'};">
        <h4 style="margin: 0 0 8px 0; color: #fff;"><i class="ph-duotone ph-graph"></i> K8s Health</h4>
        <div style="font-size: 14px;">Total: ${pods.total} | Healthy: <span style="color: var(--success)">${pods.healthy}</span> | Failed: <span style="color: ${pods.failed > 0 ? 'var(--danger)' : '#a1a1aa'}">${pods.failed}</span></div>
      </div>
    </div>
  `;

  if (hasIssues) {
    addLog(`Detected ${containers.stopped} stopped containers and ${pods.failed} failed pods.`, 'warning');
    showToast('Issues detected in infrastructure', 'warning');
  } else {
    addLog('Health check passed. No issues found.', 'success');
    showToast('All systems healthy', 'success');
  }
}

async function runAutoFix() {
  const btn = document.getElementById('btn-auto-fix');
  btn.disabled = true;
  btn.style.animation = 'none';
  btn.innerHTML = `<i class="ph-duotone ph-spinner-gap ph-spin"></i> Fixing...`;
  
  addLog('Initiating auto-fix sequence...', 'warning');
  
  const data = await apiCall('/auto-fix', {
    method: 'POST',
    body: JSON.stringify(currentHealthIssues)
  });

  if (data.success) {
    showToast('Auto-Fix completed successfully', 'success');
    addLog(data.message, 'success');
    
    // Clear issues
    currentHealthIssues = { stoppedContainers: [], failedPods: [] };
    
    // Reset UI
    btn.innerHTML = `<i class="ph-duotone ph-wrench"></i> Auto Fix Issues`;
    document.getElementById('health-results').innerHTML = `<p style="color: var(--success);"><i class="ph-duotone ph-check-circle"></i> Issues resolved successfully. Run Health Check again to verify.</p>`;
    
    // Refresh main tables
    refreshAll();
  } else {
    showToast('Auto-Fix failed', 'error');
    addLog('Auto-Fix failed: ' + data.output, 'error');
    btn.disabled = false;
    btn.innerHTML = `<i class="ph-duotone ph-wrench"></i> Auto Fix Issues`;
  }
}

// ─── Init ─────────────────────────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', () => {
  refreshAll();
  // Auto-refresh every 30 seconds
  setInterval(refreshAll, 30000);
});
