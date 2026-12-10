export class OrdersPage {

    constructor(page) {

        this.page = page;

        this.heading = page.getByRole('heading', {
            name: 'Orders',
            exact: true
        });

        this.ordersButton = page.getByRole('button', {
            name: 'Orders',
            exact: true
        });

        this.searchInput = page.getByRole('textbox', {
            name: 'Search orders'
        });

        this.statusFilter = page.getByRole('combobox', {
            name: 'Filter by status'
        });

        this.nextButton = page.getByRole('button', {
            name: 'Next'
        });

        this.previousButton = page.getByRole('button', {
            name: 'Previous'
        });

        this.rows = page.locator('tbody tr');

        this.noOrders = page.getByText('No orders found', {
            exact: true
        });

    }

    async open() {
        await this.page.goto('/');
        await this.ordersButton.click();
    }

    async search(value) {
        await this.searchInput.fill(value);
    }

    async filterByStatus(status) {
        await this.statusFilter.selectOption(status);
    }

    async nextPage() {
        await this.nextButton.click();
    }

    async previousPage() {
        await this.previousButton.click();
    }

    customer(name) {
        return this.page.getByRole('cell', {
            name,
            exact: true
        });
    }

    pagination(current, total) {
        return this.page.getByText(
            `Page ${current} of ${total}`,
            { exact: true }
        );
    }

    showing(start, end, total) {
        return this.page.getByText(
            `Showing ${start}–${end} of ${total} orders`,
            { exact: true }
        );
    }

}