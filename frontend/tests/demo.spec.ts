import { expect, test } from '@playwright/test';

test('dashboard, demo date and student profile work against seeded data', async ({
  page, request,
}, testInfo) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));

  // The test uses the isolated demo database, not a live LMS or paid AI API.
  const rosterResponse = await request.get('/api/students?limit=1');
  expect(rosterResponse.ok()).toBeTruthy();
  const roster = await rosterResponse.json();
  expect(Number(roster.total)).toBe(15);
  const student = roster.items[0];
  expect(student?.id).toBeTruthy();

  const initialDate = '2025-08-21';
  const overviewResponse = await request.get('/api/analysis/overview?asOf=' + initialDate);
  expect(overviewResponse.ok()).toBeTruthy();
  const overview = await overviewResponse.json();

  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(overview.course.name);
  await expect(page.getByText('Активні студенти', { exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Студенти у групі ризику' })).toBeVisible();
  await expect(page.getByText(/Не вдалося завантажити дані/)).toHaveCount(0);
  await page.screenshot({ path: testInfo.outputPath('dashboard.png'), fullPage: true });

  const date = page.locator('input[type=date]');
  await expect(date).toHaveValue(initialDate);
  const updated = page.waitForResponse((response) => {
    const url = new URL(response.url());
    return url.pathname === '/api/analysis/overview' &&
      url.searchParams.get('asOf') === '2025-08-22' && response.ok();
  });
  await page.getByRole('button', { name: '+ день', exact: true }).click();
  await updated;
  await expect(date).toHaveValue('2025-08-22');

  const detailResponse = await request.get(
    '/api/analysis/students/' + encodeURIComponent(student.id) + '?asOf=2025-08-22',
  );
  expect(detailResponse.ok()).toBeTruthy();
  const detail = await detailResponse.json();
  expect(detail.activity.currentModule).toBeGreaterThanOrEqual(0);
  expect(detail.activity.currentModule).toBeLessThanOrEqual(detail.activity.totalModules);
  expect(detail.activity.progressPct).toBeGreaterThanOrEqual(0);
  expect(detail.activity.progressPct).toBeLessThanOrEqual(100);

  await page.goto('/students/' + encodeURIComponent(student.id));
  await expect(page.getByText(student.name, { exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Активність', exact: true })).toBeVisible();
  await expect(page.getByText(
    'Модуль ' + detail.activity.currentModule + ' з ' + detail.activity.totalModules,
    { exact: true },
  )).toBeVisible();
  await expect(page.getByText(/Не вдалося завантажити студента/)).toHaveCount(0);
  await page.screenshot({ path: testInfo.outputPath('student-profile.png'), fullPage: true });

  await page.getByRole('link', { name: 'Назад до Dashboard' }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(overview.course.name);
  await expect(page.locator('input[type=date]')).toHaveValue('2025-08-22');
  expect(errors).toEqual([]);
});
