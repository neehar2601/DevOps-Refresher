/**
 * Kubernetes Architecture & Live Traffic Simulator – Automated Tests
 *
 * Validates:
 *  - 1 Master Node, 3 Worker Nodes, Ingress, Service, and CNI Virtual Network
 *  - Component details popping up below on user click
 *  - Ephemeral Pod recreation vs. Stable Service IP test
 *  - Traffic stream switching (Ingress->Service->Pods, Kubelet->Master, Pod-to-Pod CNI, Control Plane, All)
 *  - Animation speed toggles and pause/play controls
 *  - Cross-page navigation from Kubernetes Hub to Architecture Lab
 */

const { test, expect } = require('@playwright/test');

const ARCH_URL = '/Kubernetes/kubernetes_architecture.html';
const HUB_URL = '/Kubernetes/kubernetes_index.html';

test.describe('15 – Kubernetes Architecture & Traffic Simulator', () => {

  test('Page loads with correct title and cluster telemetry badges', async ({ page }) => {
    await page.goto(ARCH_URL, { waitUntil: 'domcontentloaded' });
    await expect(page).toHaveTitle(/Kubernetes Architecture & Live Traffic Flow Simulator/i);

    // Verify Master + Workers + Service + Config + Storage + CNI badges
    await expect(page.locator('text=k8s-master-01').first()).toBeVisible();
    await expect(page.locator('text=.21, .22, .23').first()).toBeVisible();
    await expect(page.locator('text=10.96.0.100').first()).toBeVisible();
    await expect(page.locator('text=Decoupled in etcd').first()).toBeVisible();
    await expect(page.locator('text=50Gi Virtual Disk').first()).toBeVisible();
    await expect(page.locator('text=10.244.0.0/16').first()).toBeVisible();
  });

  test('Topology schematic renders Master, 3 Workers, ConfigMap, Secret, PVC, PV, Ingress, and CNI', async ({ page }) => {
    await page.goto(ARCH_URL, { waitUntil: 'domcontentloaded' });

    // Verify Master Node and edge layers
    await expect(page.locator('#svg-node-master')).toBeVisible();
    await expect(page.locator('#svg-node-ingress')).toBeVisible();
    await expect(page.locator('#svg-node-service')).toBeVisible();

    // Verify ConfigMap and Secret Dock
    await expect(page.locator('#svg-node-configmap')).toBeVisible();
    await expect(page.locator('#svg-node-secret')).toBeVisible();

    // Verify 3 Worker Nodes
    await expect(page.locator('#svg-node-worker1')).toBeVisible();
    await expect(page.locator('#svg-node-worker2')).toBeVisible();
    await expect(page.locator('#svg-node-worker3')).toBeVisible();

    // Verify containerd CRI & Pod Sandbox abstraction on worker nodes
    await expect(page.locator('#svg-node-containerd-w1')).toBeVisible();
    await expect(page.locator('#svg-node-sandbox-w1')).toBeVisible();

    // Verify CNI Network Overlay Fabric
    await expect(page.locator('#svg-node-cni')).toBeVisible();

    // Verify Storage Layer (PVC and PV Virtual Hard Disk)
    await expect(page.locator('#svg-node-pvc')).toBeVisible();
    await expect(page.locator('#svg-node-pv')).toBeVisible();
  });

  test('Animated SVG circuit schematic renders packet tracks for all tiers', async ({ page }) => {
    await page.goto(ARCH_URL, { waitUntil: 'domcontentloaded' });

    const svg = page.locator('#k8s-circuit-svg');
    await expect(svg).toBeVisible();

    // Check SVG tracks for Pod-to-Pod, Heartbeat, Ingress->Service, Config, Storage, and CRI
    await expect(page.locator('#svg-track-pod2pod')).toBeAttached();
    await expect(page.locator('#svg-track-heartbeat-w1')).toBeAttached();
    await expect(page.locator('#svg-track-ingress-service')).toBeAttached();
    await expect(page.locator('#svg-track-config-inject')).toBeAttached();
    await expect(page.locator('#svg-track-db-storage')).toBeAttached();
    await expect(page.locator('#svg-track-cri')).toBeAttached();
  });

  test('Clicking any component pops up its detailed breakdown below', async ({ page }) => {
    await page.goto(ARCH_URL, { waitUntil: 'domcontentloaded' });
    const detailsBody = page.locator('#detail-card-body');

    // 1. Click Ingress
    await page.locator('#svg-node-ingress').click();
    await expect(detailsBody).toContainText(/Ingress Controller/i);
    await expect(detailsBody).toContainText(/Provides DNS/i);

    // 2. Click Service
    await page.locator('#svg-node-service').click();
    await expect(detailsBody).toContainText(/Kubernetes Service/i);
    await expect(detailsBody).toContainText(/Permanent Virtual IP/i);
    await expect(detailsBody).toContainText(/10.96.0.100/i);

    // 3. Click API Server quick button
    await page.locator('#btn-detail-apiserver').click();
    await expect(detailsBody).toContainText(/kube-apiserver/i);
    await expect(detailsBody).toContainText(/The Brain of Kubernetes/i);

    // 4. Click ConfigMap quick button
    await page.locator('#btn-detail-configmap').click();
    await expect(detailsBody).toContainText(/ConfigMap/i);
    await expect(detailsBody).toContainText(/External Configuration/i);
    await expect(detailsBody).toContainText(/DB_HOST/i);

    // 5. Click Secret quick button
    await page.locator('#btn-detail-secret').click();
    await expect(detailsBody).toContainText(/Secret/i);
    await expect(detailsBody).toContainText(/Confidential Credentials/i);
    await expect(detailsBody).toContainText(/DB_PASS/i);

    // 6. Click PVC quick button
    await page.locator('#btn-detail-pvc').click();
    await expect(detailsBody).toContainText(/PersistentVolumeClaim/i);
    await expect(detailsBody).toContainText(/Storage Request Ticket/i);
    await expect(detailsBody).toContainText(/50Gi/i);

    // 7. Click PV quick button
    await page.locator('#btn-detail-pv').click();
    await expect(detailsBody).toContainText(/PersistentVolume/i);
    await expect(detailsBody).toContainText(/Virtual Hard Disk/i);
    await expect(detailsBody).toContainText(/Kubernetes does NOT handle data persistence/i);

    // 8. Click Kubelet quick button
    await page.locator('#btn-detail-kubelet').click();
    await expect(detailsBody).toContainText(/Kubelet Agent/i);
    await expect(detailsBody).toContainText(/Controls K8s functionalities in worker nodes/i);

    // 9. Click containerd quick button
    await page.locator('#btn-detail-containerd').click();
    await expect(detailsBody).toContainText(/containerd/i);
    await expect(detailsBody).toContainText(/Container Runtime Interface/i);
    await expect(detailsBody).toContainText(/\/run\/containerd\/containerd\.sock/i);

    // 10. Click Pod Sandbox / Pause container quick button
    await page.locator('#btn-detail-sandbox').click();
    await expect(detailsBody).toContainText(/Pod Abstraction & The Pause Container/i);
    await expect(detailsBody).toContainText(/shared namespaces/i);
    await expect(detailsBody).toContainText(/pause/i);
  });

  test('Ephemeral Pod Recreation experiment updates IP while Service remains stable', async ({ page }) => {
    await page.goto(ARCH_URL, { waitUntil: 'domcontentloaded' });

    const ipBadge = page.locator('#svg-pod1-ip-badge');
    const recreateBtn = page.locator('#btn-recreate-pod');
    const logTicker = page.locator('#traffic-stream-log');

    // Initial IP
    await expect(ipBadge).toContainText('10.244.1.2');

    // Trigger Ephemeral Pod Recreation
    await recreateBtn.click();
    await expect(ipBadge).toContainText('10.244.1.99');
    await expect(logTicker).toContainText(/EPHEMERAL POD.*Old IP 10.244.1.2 ➔ New IP 10.244.1.99/i);

    // Reset back
    await recreateBtn.click();
    await expect(ipBadge).toContainText('10.244.1.2');
  });

  test('Simulate DB Pod Restart demonstrates PV data persistence and zero data loss', async ({ page }) => {
    await page.goto(ARCH_URL, { waitUntil: 'domcontentloaded' });

    const dbIpBadge = page.locator('#svg-pod3-ip-badge');
    const dbRestartBtn = page.locator('#btn-simulate-db-restart');
    const logTicker = page.locator('#traffic-stream-log');
    const detailsBody = page.locator('#detail-card-body');

    // Initial DB Pod IP
    await expect(dbIpBadge).toContainText('10.244.3.8');

    // Trigger DB Pod restart test
    await dbRestartBtn.click();
    await expect(dbIpBadge).toContainText('10.244.3.77');
    await expect(logTicker).toContainText(/PV PERSISTENCE.*New Ephemeral IP: IP: 10.244.3.77.*Zero database records lost/i);
    await expect(detailsBody).toContainText(/PersistentVolumeClaim/i);
  });

  test('Traffic stream selector switches flows correctly including Config and Storage', async ({ page }) => {
    await page.goto(ARCH_URL, { waitUntil: 'domcontentloaded' });

    const badge = page.locator('#active-flow-badge');

    // 1. Ingress -> Service -> Pods
    await page.locator('#btn-mode-ingress').click();
    await expect(badge).toContainText(/Ingress ➔ Service ➔ Ephemeral Pods/i);

    // 2. Kubelet Heartbeat
    await page.locator('#btn-mode-heartbeat').click();
    await expect(badge).toContainText(/Kubelet ➔ Master API Server/i);

    // 3. Pod-to-Pod CNI
    await page.locator('#btn-mode-pod2pod').click();
    await expect(badge).toContainText(/Pod-to-Pod CNI Virtual Network/i);

    // 4. ConfigMap & Secret Injection
    await page.locator('#btn-mode-config').click();
    await expect(badge).toContainText(/ConfigMap & Secret Injection/i);

    // 5. Storage Persistence (PVC -> PV)
    await page.locator('#btn-mode-storage').click();
    await expect(badge).toContainText(/PVC ➔ PV Virtual Disk Storage/i);

    // 6. Control Plane loop
    await page.locator('#btn-mode-controlplane').click();
    await expect(badge).toContainText(/Control Plane Loop/i);

    // 7. CRI containerd & Sandbox loop
    await page.locator('#btn-mode-cri').click();
    await expect(badge).toContainText(/CRI gRPC ➔ containerd ➔ Pod Sandbox/i);

    // 8. Restore All
    await page.locator('#btn-mode-all').click();
    await expect(badge).toContainText(/Simultaneous Production Traffic/i);
  });

  test('Speed controls adjust animation durations', async ({ page }) => {
    await page.goto(ARCH_URL, { waitUntil: 'domcontentloaded' });

    const spd05 = page.locator('#btn-spd-05');
    const spd2 = page.locator('#btn-spd-2');
    const animP2p = page.locator('#anim-p2p');

    await spd05.click();
    await expect(animP2p).toHaveAttribute('dur', '6.4s');

    await spd2.click();
    await expect(animP2p).toHaveAttribute('dur', '1.6s');
  });

  test('Pause and resume buttons toggle packet flow', async ({ page }) => {
    await page.goto(ARCH_URL, { waitUntil: 'domcontentloaded' });

    const playBtn = page.locator('#btn-traffic-play');
    await expect(playBtn).toContainText(/Pause Packets/i);

    await playBtn.click();
    await expect(playBtn).toContainText(/Resume Packets/i);

    await playBtn.click();
    await expect(playBtn).toContainText(/Pause Packets/i);
  });

  test('Simulate probe failure toggles alert track', async ({ page }) => {
    await page.goto(ARCH_URL, { waitUntil: 'domcontentloaded' });

    const failureBtn = page.locator('#btn-toggle-failure');
    const alertTrack = page.locator('#svg-track-alert');

    await failureBtn.click();
    await expect(failureBtn).toContainText(/Restore Pod Health/i);
    await expect(alertTrack).toBeVisible();

    await failureBtn.click();
    await expect(failureBtn).toContainText(/Simulate Probe Failure/i);
    await expect(alertTrack).toBeHidden();
  });

  test('Navigation link from Kubernetes Hub to Architecture Lab works', async ({ page }) => {
    await page.goto(HUB_URL, { waitUntil: 'domcontentloaded' });

    const navLink = page.locator('header a[href="kubernetes_architecture.html"]').first();
    await expect(navLink).toBeVisible();
    await navLink.click();

    await expect(page).toHaveURL(/.*kubernetes_architecture\.html/);
    await expect(page).toHaveTitle(/Kubernetes Architecture & Live Traffic Flow Simulator/i);
  });

  test('Component Inspector covers CoreDNS, CSI, Cloud Controller, kube-proxy, and kubectl', async ({ page }) => {
    await page.goto(ARCH_URL, { waitUntil: 'domcontentloaded' });
    const detailsBody = page.locator('#detail-card-body');

    // 1. CoreDNS
    await page.locator('#btn-detail-coredns').click();
    await expect(detailsBody).toContainText('CoreDNS');
    await expect(detailsBody).toContainText(/10.96.0.10/);

    // 2. CSI Driver
    await page.locator('#btn-detail-csi').click();
    await expect(detailsBody).toContainText('CSI');
    await expect(detailsBody).toContainText(/Storage Plugin/i);

    // 3. Cloud Controller
    await page.locator('#btn-detail-cloudcontroller').click();
    await expect(detailsBody).toContainText('cloud-controller-manager');

    // 4. kube-proxy
    await page.locator('#btn-detail-kubeproxy').click();
    await expect(detailsBody).toContainText('kube-proxy');

    // 5. kubectl CLI
    await page.locator('#btn-detail-kubectl').click();
    await expect(detailsBody).toContainText('kubectl CLI Client');
  });

  test('CNI Comparison Matrix renders Flannel, Calico, and Cilium architectures', async ({ page }) => {
    await page.goto(ARCH_URL, { waitUntil: 'domcontentloaded' });
    const cniSection = page.locator('#cni-deepdive');

    await expect(cniSection).toBeVisible();
    await expect(cniSection).toContainText('Flannel');
    await expect(cniSection).toContainText('Calico');
    await expect(cniSection).toContainText('Cilium');
    await expect(cniSection).toContainText(/VXLAN Overlay/i);
    await expect(cniSection).toContainText(/BGP \/ IP-in-IP/i);
    await expect(cniSection).toContainText(/eBPF Kernel/i);
  });

  test('Control Plane vs Worker Deep Dive renders 4 gates pipeline, etcd Raft quorum, and architectural matrix', async ({ page }) => {
    await page.goto(ARCH_URL, { waitUntil: 'domcontentloaded' });
    const nodeSection = page.locator('#controlplane-worker-deepdive');

    await expect(nodeSection).toBeVisible();
    await expect(nodeSection).toContainText(/The API Server Request Pipeline/i);
    await expect(nodeSection).toContainText(/Authentication/i);
    await expect(nodeSection).toContainText(/Authorization/i);
    await expect(nodeSection).toContainText(/Admission/i);
    await expect(nodeSection).toContainText(/etcd Write/i);
    await expect(nodeSection).toContainText(/etcd Quorum & High Availability/i);
    await expect(nodeSection).toContainText(/Master Node \(Control Plane\) vs. Worker Node: Architectural Matrix/i);
  });

  test('Taints, Tolerations and Vicinity Simulator computes scheduling decisions', async ({ page }) => {
    await page.goto(ARCH_URL, { waitUntil: 'domcontentloaded' });
    const simLog = page.locator('#taint-simulation-log');
    await expect(simLog).toBeVisible();

    // Click Simulate Scheduling
    await page.locator('#btn-run-taint-sim').click();
    await expect(simLog).toContainText(/kube-scheduler Filter Evaluation Result/i);
    await expect(simLog).toContainText(/Master Node/i);
    await expect(simLog).toContainText(/Rejected|control-plane:NoSchedule/i);

    // Apply Vicinity Taint on Node 1
    await page.locator('#select-taint-node1').selectOption('vicinity-a');
    // Set matching toleration on Pod
    await page.locator('#select-pod-toleration').selectOption('vicinity-a');
    await page.locator('#btn-run-taint-sim').click();
    await expect(simLog).toContainText(/Tolerates Vicinity 'zone-a'/i);
  });

  test('Option A: Traffic Isolation removes unselected paths and spotlights active components', async ({ page }) => {
    await page.goto(ARCH_URL, { waitUntil: 'domcontentloaded' });

    const ingressBtn = page.locator('#btn-mode-ingress');
    const storageBtn = page.locator('#btn-mode-storage');
    const allBtn = page.locator('#btn-mode-all');
    const hopGuide = page.locator('#traffic-hop-guide');
    const isoBadge = page.locator('#traffic-isolation-mode-badge');

    // Initial State: All Active
    await expect(hopGuide).toBeVisible();
    await expect(isoBadge).toContainText(/All Systems Normal/i);

    // 1. Select Ingress Stream
    await ingressBtn.click();
    await expect(isoBadge).toContainText(/Isolated: North-South Ingress Traffic/i);
    await expect(page.locator('#traffic-hops-count')).toContainText('4 Sequential Hops');
    await expect(page.locator('#traffic-hop-steps')).toContainText('External Client');
    await expect(page.locator('#traffic-hop-steps')).toContainText('Ingress Gateway');
    await expect(page.locator('#traffic-hop-steps')).toContainText('ClusterIP Service');

    // Check Ingress tracks are visible, unselected tracks (e.g. heartbeat, pod2pod, storage) are hidden
    await expect(page.locator('#svg-track-ingress-service')).toHaveCSS('display', 'inline');
    await expect(page.locator('#svg-track-heartbeat-w1')).toHaveCSS('display', 'none');
    await expect(page.locator('#svg-track-pod2pod')).toHaveCSS('display', 'none');
    await expect(page.locator('#svg-track-db-storage')).toHaveCSS('display', 'none');

    // Check packets: ingress packet visible, unselected packets hidden
    await expect(page.locator('#svg-packet-ingress-svc')).toHaveCSS('display', 'block');
    await expect(page.locator('#svg-packet-hb-w1')).toHaveCSS('display', 'none');
    await expect(page.locator('#svg-packet-p2p')).toHaveCSS('display', 'none');

    // Check Component Spotlighting: Ingress & Service spotlighted, PVC/PV dimmed
    await expect(page.locator('#svg-node-ingress')).toHaveClass(/spotlight-active-purple/);
    await expect(page.locator('#svg-node-pvc')).toHaveClass(/spotlight-dimmed/);
    await expect(page.locator('#svg-node-pv')).toHaveClass(/spotlight-dimmed/);

    // 2. Select Storage Stream
    await storageBtn.click();
    await expect(isoBadge).toContainText(/Isolated: Stateful Persistent I/i);
    await expect(page.locator('#svg-track-db-storage')).toHaveCSS('display', 'inline');
    await expect(page.locator('#svg-track-ingress-service')).toHaveCSS('display', 'none');
    await expect(page.locator('#svg-packet-storage')).toHaveCSS('display', 'block');
    await expect(page.locator('#svg-packet-ingress-svc')).toHaveCSS('display', 'none');

    // Worker 3, PVC, and PV spotlighted with indigo glow; Master and Ingress dimmed
    await expect(page.locator('#svg-node-pvc')).toHaveClass(/spotlight-active-indigo/);
    await expect(page.locator('#svg-node-pv')).toHaveClass(/spotlight-active-indigo/);
    await expect(page.locator('#svg-node-ingress')).toHaveClass(/spotlight-dimmed/);

    // 3. Select All Active Traffic
    await allBtn.click();
    await expect(isoBadge).toContainText(/All Systems Normal/i);
    await expect(page.locator('#svg-track-ingress-service')).toHaveCSS('display', 'inline');
    await expect(page.locator('#svg-track-heartbeat-w1')).toHaveCSS('display', 'inline');
    await expect(page.locator('#svg-track-pod2pod')).toHaveCSS('display', 'inline');
    await expect(page.locator('#svg-track-db-storage')).toHaveCSS('display', 'inline');
    await expect(page.locator('#svg-node-ingress')).not.toHaveClass(/spotlight-dimmed/);
    await expect(page.locator('#svg-node-pvc')).not.toHaveClass(/spotlight-dimmed/);
  });
});
