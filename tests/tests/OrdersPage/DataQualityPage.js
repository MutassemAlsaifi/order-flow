export class DataQualityPage {

    constructor(page) {

        this.page = page;
this.invalidReasons = page.locator('.invalid-reason');
        this.qualityButton = page.getByRole('button', {
            name: 'Data Quality',
            exact: true
        });

        this.heading = page.getByRole('heading', {
            name: 'Data Quality',
            exact: true
        });

        this.rows = page.locator('.invalid-table tbody tr');

        this.nextButton = page.getByRole('button', {
            name: 'Next'
        });

        this.previousButton = page.getByRole('button', {
            name: 'Previous'
        });

        this.noIssues = page.getByText(
            'No validation issues to display'
        );

        this.noInvalidRecords = page.getByText(
            'No invalid records to display'
        );

    }
async navigate() {
    await this.qualityButton.click();
}
    async open() {
        await this.page.goto('/');
        await this.qualityButton.click();
    }

    async nextPage() {
        await this.nextButton.click();
    }

    async previousPage() {
        await this.previousButton.click();
    }

    metric(value) {
        return this.page.getByText(String(value), {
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
            `Showing ${start}–${end} of ${total} invalid records`,
            { exact: true }
        );
    }

    issue(name) {

        return this.page.locator('.issue-item').filter({
            has: this.page.getByText(name, {
                exact: true
            })
        });

    }

    issueCount(name) {
        return this.issue(name).locator('strong');
    }

}