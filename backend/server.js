const express = require('express');
const cors = require('cors');
const path = require('path');
const { exec } = require('child_process');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'frontend')));

function runCommand(cmd) {
  return new Promise((resolve) => {
    exec(cmd, { timeout: 15000 }, (error, stdout, stderr) => {
      if (error) resolve({ success: false, output: stderr || error.message });
      else resolve({ success: true, output: stdout.trim() });
    });
  });
}

// Security Helper: Validate identifiers to prevent RCE
const isValidId = (str) => typeof str === 'string' && /^[a-zA-Z0-9\-_\.]+$/.test(str);

// Docker routes
app.get('/api/docker/containers', async (req, res) => {
  const result = await runCommand('docker ps -a --format "{{.ID}}|{{.Names}}|{{.Image}}|{{.Status}}|{{.State}}|{{.Ports}}"');
  if (!result.success) return res.json({ success: false, error: result.output, containers: [] });
  const containers = result.output.split('\n').filter(l => l.trim()).map(line => {
    const [id, name, image, status, state, ports] = line.split('|');
    return { id, name, image, status, state, ports };
  });
  res.json({ success: true, containers });
});

app.post('/api/docker/start/:id', async (req, res) => {
  if (!isValidId(req.params.id)) return res.status(400).json({ success: false, output: 'Invalid parameter' });
  res.json(await runCommand(`docker start ${req.params.id}`));
});

app.post('/api/docker/stop/:id', async (req, res) => {
  if (!isValidId(req.params.id)) return res.status(400).json({ success: false, output: 'Invalid parameter' });
  res.json(await runCommand(`docker stop ${req.params.id}`));
});

app.post('/api/docker/restart/:id', async (req, res) => {
  if (!isValidId(req.params.id)) return res.status(400).json({ success: false, output: 'Invalid parameter' });
  res.json(await runCommand(`docker restart ${req.params.id}`));
});

app.get('/api/docker/logs/:id', async (req, res) => {
  if (!isValidId(req.params.id)) return res.status(400).json({ success: false, output: 'Invalid parameter' });
  res.json(await runCommand(`docker logs --tail 100 ${req.params.id}`));
});

// Kubernetes routes
app.get('/api/k8s/pods', async (req, res) => {
  const result = await runCommand('kubectl get pods --all-namespaces -o json');
  if (!result.success) return res.json({ success: false, error: result.output, pods: [] });
  try {
    const data = JSON.parse(result.output);
    const pods = data.items.map(pod => ({
      name: pod.metadata.name, namespace: pod.metadata.namespace, status: pod.status.phase,
      restarts: pod.status.containerStatuses ? pod.status.containerStatuses.reduce((s, c) => s + c.restartCount, 0) : 0,
      ready: pod.status.containerStatuses ? `${pod.status.containerStatuses.filter(c => c.ready).length}/${pod.status.containerStatuses.length}` : '0/0',
    }));
    res.json({ success: true, pods });
  } catch (e) { res.json({ success: false, error: e.message, pods: [] }); }
});

app.get('/api/k8s/deployments', async (req, res) => {
  const result = await runCommand('kubectl get deployments --all-namespaces -o json');
  if (!result.success) return res.json({ success: false, error: result.output, deployments: [] });
  try {
    const data = JSON.parse(result.output);
    const deployments = data.items.map(d => ({
      name: d.metadata.name, namespace: d.metadata.namespace,
      replicas: d.spec.replicas, ready: d.status.readyReplicas || 0,
    }));
    res.json({ success: true, deployments });
  } catch (e) { res.json({ success: false, error: e.message, deployments: [] }); }
});

app.post('/api/k8s/scale', async (req, res) => {
  const { deployment, namespace, replicas } = req.body;
  
  if (!deployment || !isValidId(deployment)) return res.status(400).json({ success: false, output: 'Invalid deployment name' });
  if (namespace && !isValidId(namespace)) return res.status(400).json({ success: false, output: 'Invalid namespace' });
  
  const repCount = parseInt(replicas, 10);
  if (isNaN(repCount) || repCount < 0) return res.status(400).json({ success: false, output: 'Invalid replicas count' });

  res.json(await runCommand(`kubectl scale deployment ${deployment} --replicas=${repCount} -n ${namespace || 'default'}`));
});

app.post('/api/k8s/restart/:pod', async (req, res) => {
  if (!isValidId(req.params.pod)) return res.status(400).json({ success: false, output: 'Invalid pod name' });
  const ns = req.query.namespace || 'default';
  if (!isValidId(ns)) return res.status(400).json({ success: false, output: 'Invalid namespace' });
  res.json(await runCommand(`kubectl delete pod ${req.params.pod} -n ${ns}`));
});

app.delete('/api/k8s/pod/:pod', async (req, res) => {
  if (!isValidId(req.params.pod)) return res.status(400).json({ success: false, output: 'Invalid pod name' });
  const ns = req.query.namespace || 'default';
  if (!isValidId(ns)) return res.status(400).json({ success: false, output: 'Invalid namespace' });
  res.json(await runCommand(`kubectl delete pod ${req.params.pod} -n ${ns}`));
});

// Health Check & Auto-Fix
app.get('/api/health-check', async (req, res) => {
  const result = {
    containers: { total: 0, running: 0, stopped: 0, stoppedList: [] },
    pods: { total: 0, healthy: 0, failed: 0, failedList: [] }
  };

  // Check Docker
  const dockerRes = await runCommand('docker ps -a --format "{{.ID}} {{.Status}}"');
  if (dockerRes.success) {
    const lines = dockerRes.output.split('\n').filter(l => l.trim());
    result.containers.total = lines.length;
    lines.forEach(line => {
      const parts = line.split(' ');
      const id = parts[0];
      const status = parts.slice(1).join(' ').toLowerCase();
      if (status.includes('exited') || status.includes('dead') || status.includes('created')) {
        result.containers.stopped++;
        if (isValidId(id)) result.containers.stoppedList.push(id);
      } else {
        result.containers.running++;
      }
    });
  }

  // Check K8s
  const k8sRes = await runCommand('kubectl get pods --all-namespaces --no-headers');
  if (k8sRes.success) {
    const lines = k8sRes.output.split('\n').filter(l => l.trim());
    result.pods.total = lines.length;
    lines.forEach(line => {
      const parts = line.split(/\s+/);
      // format is typically: namespace name ready status restarts age
      if (parts.length >= 4) {
        const namespace = parts[0];
        const name = parts[1];
        const status = parts[3];
        if (['CrashLoopBackOff', 'Error', 'Failed', 'ImagePullBackOff', 'ErrImagePull'].includes(status)) {
          result.pods.failed++;
          if (isValidId(name) && isValidId(namespace)) {
            result.pods.failedList.push({ name, namespace });
          }
        } else {
          result.pods.healthy++;
        }
      }
    });
  }

  res.json({ success: true, ...result });
});

app.post('/api/auto-fix', async (req, res) => {
  const { stoppedContainers, failedPods } = req.body;
  let fixedContainers = 0;
  let fixedPods = 0;

  const validContainers = Array.isArray(stoppedContainers) ? stoppedContainers : [];
  const validPods = Array.isArray(failedPods) ? failedPods : [];

  // Restart Docker containers
  for (const id of validContainers) {
    if (isValidId(id)) {
      const result = await runCommand(`docker restart ${id}`);
      if (result.success) fixedContainers++;
    }
  }

  // Delete K8s pods
  for (const pod of validPods) {
    if (pod && isValidId(pod.name) && isValidId(pod.namespace)) {
      const result = await runCommand(`kubectl delete pod ${pod.name} -n ${pod.namespace}`);
      if (result.success) fixedPods++;
    }
  }

  res.json({ 
    success: true, 
    fixedContainers, 
    fixedPods, 
    message: `Restarted ${fixedContainers} containers. Deleted ${fixedPods} failed pods.` 
  });
});

// System info
app.get('/api/system/info', async (req, res) => {
  const [dv, kv] = await Promise.all([runCommand('docker --version'), runCommand('kubectl version --client --short 2>/dev/null || kubectl version --client')]);
  res.json({ docker: dv, kubernetes: kv, uptime: process.uptime(), memoryUsage: process.memoryUsage() });
});

app.get('*', (req, res) => res.sendFile(path.join(__dirname, '..', 'frontend', 'index.html')));

app.listen(PORT, () => {
  console.log(`\n  DevOps Control Panel running → http://localhost:${PORT}\n`);
});
