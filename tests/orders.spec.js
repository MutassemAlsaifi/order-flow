import { test, expect } from '@playwright/test';
import { OrdersPage } from './tests/OrdersPage/OrdersPage';

let ordersPage;

test.beforeEach(async ({ page }) => {

    ordersPage = new OrdersPage(page);

    await ordersPage.open();

});


test('User can navigate to Orders page', async () => {

    await expect(ordersPage.heading).toBeVisible();

});


test('Orders pagination matches API data', async ({ request }) => {

    const response = await request.get(
        'http://localhost:3000/orders'
    );

    expect(response.status()).toBe(200);

    const orders = await response.json();

    const totalPages = Math.ceil(orders.length / 20);

    await expect(
        ordersPage.pagination(1, totalPages)
    ).toBeVisible();

    await expect(
        ordersPage.showing(
            1,
            Math.min(20, orders.length),
            orders.length
        )
    ).toBeVisible();

});


test('User can navigate between order pages', async ({ request }) => {

    const response = await request.get(
        'http://localhost:3000/orders'
    );

    expect(response.status()).toBe(200);

    const orders = await response.json();

    const totalPages = Math.ceil(orders.length / 20);

    expect(totalPages).toBeGreaterThan(1);

    await expect(ordersPage.previousButton).toBeDisabled();

    await ordersPage.nextPage();

    await expect(
        ordersPage.pagination(2, totalPages)
    ).toBeVisible();

    await expect(ordersPage.previousButton).toBeEnabled();

    await ordersPage.previousPage();

    await expect(
        ordersPage.pagination(1, totalPages)
    ).toBeVisible();

    await expect(ordersPage.previousButton).toBeDisabled();

});


test('User can search orders by customer name', async () => {

    await ordersPage.search('Peggi Rockwill');

    await expect(
        ordersPage.customer('Peggi Rockwill')
    ).toBeVisible();

    await expect(ordersPage.rows).toHaveCount(1);

});


test('User can filter paid orders', async () => {

    await ordersPage.filterByStatus('paid');

    await expect(ordersPage.rows).toHaveCount(20);

    for (const row of await ordersPage.rows.all()) {

        await expect(
            row.getByRole('cell').last()
        ).toHaveText('paid');

    }

});


test('No orders found for unknown customer', async () => {

    await ordersPage.search('NonExistingCustomerXYZ123');

    await expect(ordersPage.noOrders).toBeVisible();

    await expect(ordersPage.rows).toHaveCount(0);

    await expect(ordersPage.nextButton).toBeDisabled();

    await expect(ordersPage.previousButton).toBeDisabled();

});


test('Search resets pagination to first page', async ({ request }) => {

    const response = await request.get(
        'http://localhost:3000/orders'
    );

    expect(response.status()).toBe(200);

    const orders = await response.json();

    const totalPages = Math.ceil(orders.length / 20);

    expect(totalPages).toBeGreaterThan(1);

    await ordersPage.nextPage();

    await expect(
        ordersPage.pagination(2, totalPages)
    ).toBeVisible();

    await ordersPage.search('Peggi Rockwill');

    await expect(
        ordersPage.pagination(1, 1)
    ).toBeVisible();

});