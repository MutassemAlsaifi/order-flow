import { test, expect } from '@playwright/test';
import { DataQualityPage } from './tests/OrdersPage/DataQualityPage';

let qualityPage;

test.beforeEach(async ({ page }) => {

    qualityPage = new DataQualityPage(page);

    await qualityPage.open();

});


async function getOrders(request) {

    const response = await request.get(
        'http://localhost:3000/orders'
    );

    expect(response.status()).toBe(200);

    return await response.json();

}


function isOrderObject(order) {

    return (
        order !== null &&
        typeof order === 'object' &&
        !Array.isArray(order)
    );

}


function isValidOrder(order) {

    return (
        isOrderObject(order) &&
        order.id != null &&
        String(order.id).trim() !== '' &&
        Number.isFinite(order.amount) &&
        order.amount > 0 &&
        ['paid', 'pending', 'cancelled'].includes(order.status)
    );

}


test('User can navigate to Data Quality page', async () => {

    await expect(qualityPage.heading).toBeVisible();

});


test('Quality score matches API data', async ({ request }) => {

    const orders = await getOrders(request);

    const validOrders = orders.filter(isValidOrder);

    const expectedScore = orders.length > 0
        ? `${(validOrders.length / orders.length * 100).toFixed(1)}%`
        : '—';

    await expect(
        qualityPage.metric(expectedScore).first()
    ).toBeVisible();

});


test('Invalid records pagination works correctly', async ({ request }) => {

    const orders = await getOrders(request);

    const invalidCount = orders.filter(
        order => !isValidOrder(order)
    ).length;

    const totalPages = Math.ceil(invalidCount / 20);

    expect(invalidCount).toBeGreaterThan(20);

    await expect(
        qualityPage.pagination(1, totalPages)
    ).toBeVisible();

    await expect(
        qualityPage.showing(1, 20, invalidCount)
    ).toBeVisible();

    await expect(
        qualityPage.previousButton
    ).toBeDisabled();

    await qualityPage.nextPage();

    await expect(
        qualityPage.pagination(2, totalPages)
    ).toBeVisible();

    await expect(
        qualityPage.showing(
            21,
            Math.min(40, invalidCount),
            invalidCount
        )
    ).toBeVisible();

    await qualityPage.previousPage();

    await expect(
        qualityPage.pagination(1, totalPages)
    ).toBeVisible();

});


test('Invalid records table displays validation errors', async ({ request }) => {

    const orders = await getOrders(request);

    const invalidCount = orders.filter(
        order => !isValidOrder(order)
    ).length;

    expect(invalidCount).toBeGreaterThan(0);

    await expect(qualityPage.rows)
        .toHaveCount(Math.min(20, invalidCount));

    for (const row of await qualityPage.rows.all()) {

        const issue = row.getByRole('cell').last();

        await expect(issue).not.toBeEmpty();

        await expect(issue).not.toHaveText('Unknown');

    }

});


const validationCases = [

    {
        name: 'Missing ID',
        condition: order =>
            order.id == null ||
            String(order.id).trim() === ''
    },

    {
        name: 'Missing amount',
        condition: order =>
            order.amount == null ||
            order.amount === ''
    },

    {
        name: 'Invalid amount type',
        condition: order =>
            order.amount != null &&
            order.amount !== '' &&
            !Number.isFinite(order.amount)
    },

    {
        name: 'Non-positive amount',
        condition: order =>
            Number.isFinite(order.amount) &&
            order.amount <= 0
    },

    {
        name: 'Missing status',
        condition: order =>
            !order.status
    },

    {
        name: 'Invalid status',
        condition: order =>
            order.status &&
            !['paid', 'pending', 'cancelled'].includes(order.status)
    }

];


for (const validation of validationCases) {

    test(`${validation.name} count matches API`, async ({ request }) => {

        const orders = await getOrders(request);

        const expectedCount = orders.filter(order =>
            isOrderObject(order) &&
            validation.condition(order)
        ).length;

        if (expectedCount === 0) {

            await expect(
                qualityPage.issue(validation.name)
            ).toHaveCount(0);

        } else {

            await expect(
                qualityPage.issueCount(validation.name)
            ).toHaveText(String(expectedCount));

        }

    });

}