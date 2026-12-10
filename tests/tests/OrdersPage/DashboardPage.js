export class DashboardPage {

    constructor(page) {

        this.page = page;

        this.logo = page.getByText('OrderFlow', {
            exact: true
        });

        this.overviewButton = page.getByRole('button', {
            name: 'Overview',
            exact: true
        });

        this.ordersButton = page.getByRole('button', {
            name: 'Orders',
            exact: true
        });

        this.qualityButton = page.getByRole('button', {
            name: 'Data Quality',
            exact: true
        });

        this.apiConnected = page.getByText('API connected', {
            exact: true
        });

        this.heading = page.getByRole('heading', {
            name: 'Overview',
            exact: true
        });

        this.networkError = page.getByText(
            'Network connection failed',
            { exact: true }
        );

        this.serverError = page.getByText(
            'Failed to fetch orders',
            { exact: true }
        );

        this.loading = page.getByText(
            'Loading orders...',
            { exact: true }
        );

        this.invalidResponse = page.getByText(
            'Invalid API response',
            { exact: true }
        );

    }

    async open() {
        await this.page.goto('/');
    }

    async openOrders() {
        await this.ordersButton.click();
    }

    async openDataQuality() {
        await this.qualityButton.click();
    }

    metric(value) {
        return this.page.getByText(String(value), {
            exact: true
        });
    }

}