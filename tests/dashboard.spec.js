import { test, expect } from '@playwright/test';
import { DashboardPage } from './tests/OrdersPage/DashboardPage';

let dashboard;

test.beforeEach(async ({ page }) => {

    dashboard = new DashboardPage(page);

    await dashboard.open();

});

async function getOrders(request) {

    const response = await request.get(
        'http://localhost:3000/orders'
    );

    expect(response.status()).toBe(200);

    return await response.json();

}


function isValidOrder(order) {

    return (
        order !== null &&
        typeof order === 'object' &&
        !Array.isArray(order) &&
        order.id != null &&
        String(order.id).trim() !== '' &&
        Number.isFinite(order.amount) &&
        order.amount > 0 &&
        ['paid', 'pending', 'cancelled'].includes(order.status)
    );

}


function getValidPaidOrders(orders) {

    return orders.filter(order =>
        isValidOrder(order) &&
        order.status === 'paid'
    );

}

test('Application loads successfully', async () => {

    await expect(dashboard.logo).toBeVisible();

    await expect(dashboard.overviewButton).toBeVisible();

    await expect(dashboard.ordersButton).toBeVisible();

    await expect(dashboard.qualityButton).toBeVisible();

});


test('Backend connection is successful', async () => {

    await expect(dashboard.apiConnected).toBeVisible();

    await expect(dashboard.networkError).not.toBeVisible();

    await expect(dashboard.serverError).not.toBeVisible();

});


test('Dashboard displays correct metrics', async () => {

    await expect(dashboard.apiConnected).toBeVisible();

    await expect(dashboard.metric('€89,229.07'))
        .toBeVisible();

    await expect(dashboard.metric('1,000'))
        .toBeVisible();

    await expect(dashboard.metric('185').first())
        .toBeVisible();

    await expect(dashboard.metric('480').first())
        .toBeVisible();

});


test('Dashboard total orders matches API', async ({ request }) => {

    const orders = await getOrders(request);

    const expectedTotal = orders.length.toLocaleString('en-IE');

    await expect(dashboard.apiConnected).toBeVisible();

    await expect(dashboard.metric(expectedTotal))
        .toBeVisible();

});


test('Valid paid orders matches API data', async ({ request }) => {

    const orders = await getOrders(request);

    const validPaidOrders = getValidPaidOrders(orders);

    const expectedCount = validPaidOrders.length
        .toLocaleString('en-IE');

    await expect(dashboard.metric(expectedCount).first())
        .toBeVisible();

});


test('Total revenue matches API data', async ({ request }) => {

    const orders = await getOrders(request);

    const validPaidOrders = getValidPaidOrders(orders);

    const revenue = validPaidOrders.reduce(
        (total, order) =>
            total + Number(order.amount.toFixed(2)),
        0
    );

    const expectedRevenue = revenue.toLocaleString('en-IE', {
        style: 'currency',
        currency: 'EUR'
    });

    await expect(dashboard.metric(expectedRevenue))
        .toBeVisible();

});


test('Invalid records matches API data', async ({ request }) => {

    const orders = await getOrders(request);

    const invalidOrders = orders.filter(
        order => !isValidOrder(order)
    );

    const expectedCount = invalidOrders.length
        .toLocaleString('en-IE');

    await expect(dashboard.metric(expectedCount).first())
        .toBeVisible();

});