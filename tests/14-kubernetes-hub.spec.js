/**
 * Kubernetes Hub – Functional & Interactive Tests
 *
 * Validates:
 *  - Page metadata and navigation links
 *  - Deployment Evolution interactive tab switcher
 *  - Architecture Lab Hub banner and direct navigation to Architecture Lab
 *  - Interactive Cluster Simulation Lab (Self-healing, HPA, Node failure, Reset)
 *  - Knowledge Quiz engine (answering, feedback, progress)
 */

const { test, expect } = require('@playwright/test');

const K8S_URL = '/Kubernetes/kubernetes_index.html';

test.describe('14 – Kubernetes Learning Hub', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(K8S_URL, { waitUntil: 'domcontentloaded' });
  });

  test('Page loads with correct title and header', async ({ page }) => {
    await expect(page).toHaveTitle(/Kubernetes \(K8s\) Hub/i);
    const headerTitle = page.locator('header h1, header span:has-text("Kubernetes")').first();
    await expect(headerTitle).toBeVisible();
  });

  test('Sticky sub-navigation bar links to all 7 sections', async ({ page }) => {
    const sections = [
      '#what-is-k8s',
      '#why-k8s',
      '#evolution-deploy',
      '#core-problems-solved',
      '#architecture',
      '#core-abstractions',
      '#interactive-simulator',
      '#knowledge-quiz'
    ];

    for (const sec of sections) {
      const link = page.locator(`header a[href="${sec}"]`);
      await expect(link).toBeVisible();
    }
  });

  test('Deployment Evolution tabs switch correctly', async ({ page }) => {
    const contentBox = page.locator('#evo-content-display');
    await expect(contentBox).toBeVisible();

    // Tab 1: Bare Metal
    await page.locator('#btn-evo-1').click();
    await expect(contentBox).toContainText(/Physical Servers|Bare-Metal/i);

    // Tab 2: Virtual Machines
    await page.locator('#btn-evo-2').click();
    await expect(contentBox).toContainText(/Hypervisor|Virtual Machines/i);

    // Tab 3: Containers
    await page.locator('#btn-evo-3').click();
    await expect(contentBox).toContainText(/Docker|Container Runtime/i);

    // Tab 4: Kubernetes
    await page.locator('#btn-evo-4').click();
    await expect(contentBox).toContainText(/Declarative|Orchestration/i);
  });

  test('Architecture section displays streamlined Hub card linking to dedicated lab', async ({ page }) => {
    const archSection = page.locator('#architecture');
    await expect(archSection).toBeVisible();
    await expect(archSection).toContainText(/Kubernetes Cluster Architecture/i);
    await expect(archSection).toContainText(/1 Master • 3 Workers • CNI Mesh/i);

    // Top quick launcher link
    const topLaunchBtn = page.locator('#btn-launch-arch-top');
    await expect(topLaunchBtn).toBeVisible();
    await expect(topLaunchBtn).toHaveAttribute('href', 'kubernetes_architecture.html');

    // Main action button
    const mainLaunchBtn = page.locator('#btn-launch-architecture');
    await expect(mainLaunchBtn).toBeVisible();
    await expect(mainLaunchBtn).toHaveAttribute('href', 'kubernetes_architecture.html');

    // Highlights grid
    await expect(archSection).toContainText(/Control Plane \(Master\)/i);
    await expect(archSection).toContainText(/Worker Nodes \(The Muscle\)/i);
    await expect(archSection).toContainText(/Config & Storage Persistence/i);
    await expect(archSection).toContainText(/Taints & Vicinity Simulator/i);
  });

  test('Clicking Architecture Lab card navigates to dedicated architecture page', async ({ page }) => {
    const mainLaunchBtn = page.locator('#btn-launch-architecture');
    await expect(mainLaunchBtn).toBeVisible();
    await mainLaunchBtn.click();

    await expect(page).toHaveURL(/.*kubernetes_architecture\.html/);
    await expect(page).toHaveTitle(/Kubernetes Architecture & Live Traffic Flow Simulator/i);
  });

  test('Interactive Cluster Simulator executes scenarios', async ({ page }) => {
    const consoleBox = page.locator('#k8s-sim-console');
    await expect(consoleBox).toBeVisible();

    // 1. Simulate Pod Crash
    await page.locator('#btn-sim-crash').click();
    await expect(consoleBox).toContainText(/CRASH|Terminated|Self-Healing/i);

    // 2. Simulate Traffic Surge (HPA)
    await page.locator('#btn-sim-autoscale').click();
    await expect(consoleBox).toContainText(/Surge|HPA|Replicas 6/i);

    // Verify 6 pod elements rendered across nodes
    const pods = page.locator('[id^="pod-"]');
    await expect(pods).toHaveCount(6);

    // 3. Simulate Node Failure
    await page.locator('#btn-sim-nodefail').click();
    await expect(consoleBox).toContainText(/NotReady|Evict/i);
    await expect(page.locator('#node-2-status')).toContainText(/NotReady/i);

    // 4. Reset Cluster
    await page.locator('#btn-sim-reset').click();
    await expect(consoleBox).toContainText(/Healthy|Stable|Replicas/i);
    await expect(page.locator('#node-2-status')).toContainText(/Ready/i);
  });

  test('Knowledge Quiz renders questions and evaluates answers', async ({ page }) => {
    const questionText = page.locator('#quiz-question-text');
    await expect(questionText).toBeVisible();
    await expect(questionText).not.toBeEmpty();

    const options = page.locator('#quiz-options-container button');
    await expect(options).toHaveCount(4);

    // Click the first option
    await options.first().click();

    // Explanation box should be revealed
    const explanation = page.locator('#quiz-explanation-box');
    await expect(explanation).toBeVisible();
    await expect(explanation).toContainText('Explanation:');

    // Next question button is enabled
    const nextBtn = page.locator('#btn-quiz-next');
    await expect(nextBtn).toBeEnabled();
    await nextBtn.click();

    // Now on Question 2
    await expect(page.locator('#quiz-curr-num')).toContainText('2');
  });

  test('Section 5 displays streamlined YAML Hub card linking to dedicated studio', async ({ page }) => {
    const sec5 = page.locator('#core-abstractions');
    await expect(sec5).toBeVisible();
    await expect(sec5).toContainText(/Kubernetes YAML Architecture & Manifest Studio/i);
    await expect(sec5).toContainText(/Declarative State Engine/i);

    // Top quick launcher link
    const topLaunchBtn = page.locator('#btn-launch-yaml-top');
    await expect(topLaunchBtn).toBeVisible();
    await expect(topLaunchBtn).toHaveAttribute('href', 'kubernetes_yaml.html');

    // Main action button
    const mainLaunchBtn = page.locator('#btn-launch-yaml');
    await expect(mainLaunchBtn).toBeVisible();
    await expect(mainLaunchBtn).toHaveAttribute('href', 'kubernetes_yaml.html');

    // Highlights grid
    await expect(sec5).toContainText(/Schema Anatomy/i);
    await expect(sec5).toContainText(/labels & matchLabels/i);
    await expect(sec5).toContainText(/StatefulSet Storage/i);
    await expect(sec5).toContainText(/7 Sequential YAMLs/i);
  });

  test('Clicking YAML Hub card navigates to dedicated YAML page', async ({ page }) => {
    const mainLaunchBtn = page.locator('#btn-launch-yaml');
    await expect(mainLaunchBtn).toBeVisible();
    await mainLaunchBtn.click();

    await expect(page).toHaveURL(/.*kubernetes_yaml\.html/);
    await expect(page).toHaveTitle(/Kubernetes Declarative YAML Architecture/i);
  });
});
