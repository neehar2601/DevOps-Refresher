/**
 * Kubernetes Declarative YAML & Manifest Studio – Functional Tests
 *
 * Validates:
 *  - Page metadata and navigation links (back to Hub and Architecture Lab)
 *  - Sticky sub-navigation bar links to all 5 sections
 *  - 3 Core Conceptual Pillars (Schema Anatomy, labels & matchLabels, Deployment vs StatefulSet)
 *  - Sequential YAML Manifest Studio (all 7 sequential templates, tab switching, syntax display)
 *  - Autonomous Reconciliation Engine simulator (crash drift, scale-out, reset)
 */

const { test, expect } = require('@playwright/test');

const YAML_URL = '/Kubernetes/kubernetes_yaml.html';

test.describe('16 – Kubernetes Declarative YAML & Manifest Studio', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(YAML_URL, { waitUntil: 'domcontentloaded' });
  });

  test('Page loads with correct title and header badges', async ({ page }) => {
    await expect(page).toHaveTitle(/Kubernetes Declarative YAML Architecture/i);
    const headerTitle = page.locator('header h1, header span:has-text("Kubernetes")').first();
    await expect(headerTitle).toBeVisible();
    await expect(page.locator('header')).toContainText(/YAML & Manifest Studio/i);
  });

  test('Top navigation links to K8s Fundamentals Hub and Architecture Lab', async ({ page }) => {
    const hubLink = page.locator('header a[href="kubernetes_index.html"]').first();
    await expect(hubLink).toBeVisible();

    const archLink = page.locator('header a[href="kubernetes_architecture.html"]').first();
    await expect(archLink).toBeVisible();
  });

  test('Sticky sub-navigation links to all sections', async ({ page }) => {
    const sections = [
      '#manifest-anatomy',
      '#labels-matchlabels',
      '#deployment-vs-statefulset',
      '#manifest-studio',
      '#reconciliation-simulator'
    ];

    for (const sec of sections) {
      const link = page.locator(`header a[href="${sec}"]`);
      await expect(link).toBeVisible();
    }
  });

  test('Pillar 1: Schema Anatomy displays metadata, spec and K8s auto-managed status', async ({ page }) => {
    const sec1 = page.locator('#manifest-anatomy');
    await expect(sec1).toBeVisible();
    await expect(sec1).toContainText(/metadata, spec & status/i);
    await expect(sec1).toContainText(/apiVersion & kind/i);
    await expect(sec1).toContainText(/spec \(Desired State\)/i);
    await expect(sec1).toContainText(/Developer Writes/i);
    await expect(sec1).toContainText(/status \(Observed State\)/i);
    await expect(sec1).toContainText(/K8s Auto-Creates/i);
  });

  test('Pillar 2: Loose Coupling displays why labels and matchLabels are used', async ({ page }) => {
    const sec2 = page.locator('#labels-matchlabels');
    await expect(sec2).toBeVisible();
    await expect(sec2).toContainText(/Why labels and matchLabels Are Used/i);
    await expect(sec2).toContainText(/Pods Declare metadata\.labels/i);
    await expect(sec2).toContainText(/Controllers Declare matchLabels/i);
    await expect(sec2).toContainText(/Services Declare spec\.selector/i);
  });

  test('Pillar 3: Workload Archetypes contrasts Deployment vs StatefulSet and volumeClaimTemplates', async ({ page }) => {
    const sec3 = page.locator('#deployment-vs-statefulset');
    await expect(sec3).toBeVisible();
    await expect(sec3).toContainText(/Deployment \(Stateless Workloads\)/i);
    await expect(sec3).toContainText(/StatefulSet \(Stateful \/ Databases\)/i);
    await expect(sec3).toContainText(/Deterministic Ordinal Identifiers/i);
    await expect(sec3).toContainText(/volumeClaimTemplates/i);
    await expect(sec3).toContainText(/Headless Service/i);
  });

  test('Sequential YAML Manifest Studio toggles all 7 sequential templates', async ({ page }) => {
    const codeBox = page.locator('#yaml-code-container');
    const titleEl = page.locator('#yaml-manifest-title');
    const seqBadge = page.locator('#yaml-seq-badge');

    await expect(codeBox).toBeVisible();

    // Default tab is Deployment (Step 3)
    await expect(titleEl).toContainText(/Deployment: Stateless Workload Blueprint/i);
    await expect(codeBox).toContainText(/kind:.*Deployment/i);
    await expect(codeBox).toContainText(/matchLabels/i);

    // Tab 1: ConfigMap & Secret
    await page.locator('#tab-btn-config-secret').click();
    await expect(seqBadge).toContainText(/Step 1 of 7/i);
    await expect(titleEl).toContainText(/ConfigMap & Secret/i);
    await expect(codeBox).toContainText(/kind:.*ConfigMap/i);
    await expect(codeBox).toContainText(/kind:.*Secret/i);

    // Tab 2: PV & PVC
    await page.locator('#tab-btn-pv-pvc').click();
    await expect(seqBadge).toContainText(/Step 2 of 7/i);
    await expect(titleEl).toContainText(/PV & PVC/i);
    await expect(codeBox).toContainText(/PersistentVolume/i);
    await expect(codeBox).toContainText(/PersistentVolumeClaim/i);

    // Tab 4: StatefulSet
    await page.locator('#tab-btn-statefulset').click();
    await expect(seqBadge).toContainText(/Step 4 of 7/i);
    await expect(titleEl).toContainText(/StatefulSet/i);
    await expect(codeBox).toContainText(/kind:.*StatefulSet/i);
    await expect(codeBox).toContainText(/volumeClaimTemplates/i);
    await expect(codeBox).toContainText(/postgres-headless/i);

    // Tab 5: Service
    await page.locator('#tab-btn-service').click();
    await expect(seqBadge).toContainText(/Step 5 of 7/i);
    await expect(titleEl).toContainText(/Service/i);
    await expect(codeBox).toContainText(/kind:.*Service/i);
    await expect(codeBox).toContainText(/targetPort/i);

    // Tab 6: Ingress
    await page.locator('#tab-btn-ingress').click();
    await expect(seqBadge).toContainText(/Step 6 of 7/i);
    await expect(titleEl).toContainText(/Ingress/i);
    await expect(codeBox).toContainText(/kind:.*Ingress/i);
    await expect(codeBox).toContainText(/ingressClassName/i);

    // Tab 7: HPA
    await page.locator('#tab-btn-hpa').click();
    await expect(seqBadge).toContainText(/Step 7 of 7/i);
    await expect(titleEl).toContainText(/HPA/i);
    await expect(codeBox).toContainText(/HorizontalPodAutoscaler/i);
    await expect(codeBox).toContainText(/scaleTargetRef/i);
    await expect(codeBox).toContainText(/averageUtilization/i);
  });

  test('Autonomous Reconciliation Engine executes simulated scenarios', async ({ page }) => {
    const consoleEl = page.locator('#recon-console');
    await expect(consoleEl).toBeVisible();

    // 1. Simulate Pod Crash
    await page.locator('#btn-sim-recon-crash').click();
    await expect(consoleEl).toContainText(/terminated|alarm|CreatePod/i);

    // Wait for autonomous healing
    await expect(consoleEl).toContainText(/reconciled|Equilibrium/i, { timeout: 4000 });
    await expect(page.locator('#recon-delta-val')).toContainText(/0 \(Reconciled\)/i);

    // 2. Simulate Scale Out
    await page.locator('#btn-sim-recon-scale').click();
    await expect(consoleEl).toContainText(/updated to 5|creates 2 new Pods/i);
    await expect(page.locator('#recon-spec-count')).toContainText('5');

    // 3. Reset Cluster
    await page.locator('#btn-sim-recon-reset').click();
    await expect(page.locator('#recon-spec-count')).toContainText('3');
    await expect(page.locator('#recon-status-count')).toContainText('3');
    await expect(page.locator('#recon-delta-val')).toContainText(/0 \(Healthy\)/i);
  });
});
