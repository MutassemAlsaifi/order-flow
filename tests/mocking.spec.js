import { test, expect } from '@playwright/test';
import { DashboardPage } from './tests/OrdersPage/DashboardPage';
import { DataQualityPage } from './tests/OrdersPage/DataQualityPage';

let dashboard;
let qualityPage;

test.beforeEach(async ({ page }) => {

    dashboard = new DashboardPage(page);
    qualityPage = new DataQualityPage(page);

});


async function mockOrders(page, data, status = 200) {

    await page.route('**/orders', async route => {

        await route.fulfill({
            status,
            json: data
        });

    });

}


test('Dashboard works with mocked orders', async ({ page }) => {

    await mockOrders(page, [
        { id: '1', customer: 'Ahmed', amount: 100, status: 'paid' },
        { id: '2', customer: 'Mohammed', amount: 200, status: 'pending' },
        { id: '3', customer: 'Ali', amount: -50, status: 'paid' }
    ]);

    await dashboard.open();

    await expect(dashboard.metric('€100.00')).toBeVisible();

});


test('Dashboard handles empty API response', async ({ page }) => {

    await mockOrders(page, []);

    await dashboard.open();

    await expect(dashboard.metric('€0.00')).toBeVisible();

});


test('All orders are valid', async ({ page }) => {

    await mockOrders(page, [
        { id: '1', amount: 100, status: 'paid' },
        { id: '2', amount: 200, status: 'pending' },
        { id: '3', amount: 300, status: 'paid' }
    ]);

    await dashboard.open();

    await expect(dashboard.metric('€400.00')).toBeVisible();

    await qualityPage.navigate();

    await expect(qualityPage.metric('100.0%').first())
        .toBeVisible();

    await expect(qualityPage.noIssues).toBeVisible();

    await expect(qualityPage.noInvalidRecords).toBeVisible();

});


test('All orders are invalid', async ({ page }) => {

    await mockOrders(page, [
        { id: '1', amount: -100, status: 'paid' },
        { id: '2', amount: 200, status: 'unknown' },
        { id: '3', amount: 0, status: 'paid' }
    ]);

    await dashboard.open();

    await expect(dashboard.metric('€0.00')).toBeVisible();

    await qualityPage.navigate();

    await expect(qualityPage.metric('0.0%').first())
        .toBeVisible();

    await expect(qualityPage.rows).toHaveCount(3);

});


test('Order with multiple validation errors', async ({ page }) => {

    await mockOrders(page, [
        {
            id: '',
            customer: 'Ahmed',
            amount: -100,
            status: 'unknown'
        }
    ]);

    await dashboard.open();

    await qualityPage.navigate();

    await expect(qualityPage.rows).toHaveCount(1);

    await expect(qualityPage.invalidReasons)
        .toContainText('Missing ID');

    await expect(qualityPage.invalidReasons)
        .toContainText('Non-positive amount');

    await expect(qualityPage.invalidReasons)
        .toContainText('Invalid status');

});


test('Application handles server error 500', async ({ page }) => {

    await mockOrders(page, {
        message: 'Internal Server Error'
    }, 500);

    await dashboard.open();

    await expect(dashboard.serverError).toBeVisible();

    await expect(dashboard.apiConnected).not.toBeVisible();

    await expect(dashboard.heading).not.toBeVisible();

});


test('Application handles network failure', async ({ page }) => {

    await page.route('**/orders', async route => {

        await route.abort('failed');

    });

    await dashboard.open();

    await expect(dashboard.networkError).toBeVisible();

    await expect(dashboard.apiConnected).not.toBeVisible();

    await expect(dashboard.heading).not.toBeVisible();

});


test('Application displays loading while fetching orders', async ({ page }) => {

    let releaseResponse;

    const responseGate = new Promise(resolve => {
        releaseResponse = resolve;
    });

    await page.route('**/orders', async route => {

        await responseGate;

        await route.fulfill({
            status: 200,
            json: [
                { id: '1', amount: 100, status: 'paid' }
            ]
        });

    });

    try {

        await dashboard.open();

        await expect(dashboard.loading).toBeVisible();

    } finally {

        releaseResponse();

    }

    await expect(dashboard.metric('€100.00')).toBeVisible();

    await expect(dashboard.loading).not.toBeVisible();

});


test('Application handles invalid API response', async ({ page }) => {

    await mockOrders(page, {
        message: 'Unexpected response'
    });

    await dashboard.open();

    await expect(dashboard.invalidResponse).toBeVisible();

    await expect(dashboard.heading).not.toBeVisible();

});