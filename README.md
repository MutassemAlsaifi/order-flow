# OrderFlow

[![CI](https://github.com/MutassemAlsaifi/order-flow/actions/workflows/ci.yml/badge.svg)](https://github.com/MutassemAlsaifi/order-flow/actions/workflows/ci.yml)

OrderFlow is a web-based dashboard for processing, analyzing, and validating order data, supported by an automated software testing framework.

The project started with a small JavaScript function that calculates the total revenue and number of valid paid orders. It evolved into a complete React application integrating business logic, REST API communication, data visualization, data validation, and automated quality assurance.

The project demonstrates both software development and software testing practices, including unit testing, end-to-end testing, API validation, network mocking, cross-browser testing, and continuous integration.

## Live Demo

https://order-flow-chi-tan.vercel.app

## Features

### Overview

- Total revenue from valid paid orders.
- Total number of orders.
- Paid and invalid order statistics.
- Order status breakdown.
- Distribution of paid orders by amount.

### Orders

- Browse 1,000 simulated order records.
- Search by order ID or customer name.
- Filter orders by status.
- Pagination with 20 records per page.

### Data Quality

- Validate incoming order records.
- Calculate the percentage of valid records.
- Identify missing or invalid values.
- Display validation errors for each invalid record.
- Analyze the frequency of different data quality issues.

### API Integration

- Fetch order data through a REST API.
- Display loading and connection states.
- Handle network failures and unsuccessful HTTP responses.
- Detect unexpected API response structures.
- Use JSON Server for local development.
- Use a serverless API in production.

## Technologies Used

| Technology | Purpose |
|---|---|
| React | User interface |
| JavaScript | Application and business logic |
| Vite | Development and build tooling |
| CSS | Styling and layout |
| Recharts | Data visualization |
| JSON Server | Local REST API |
| Node.js | Serverless API |
| Vitest | Unit testing |
| Playwright | End-to-end and cross-browser testing |
| GitHub Actions | Continuous integration |
| ESLint | Static code analysis |
| Vercel | Application deployment |
| Git & GitHub | Version control |

## Application Architecture

The application separates data fetching, business logic, validation, and UI components.

```text
REST API
    |
    v
Order Service
    |
    v
Data Validation
    |
    v
Order Processing
    |
    v
React Components
    |
    +-- Overview
    +-- Orders
    +-- Data Quality
```

## Project Structure

```text
order-flow/
├── .github/
│   └── workflows/
│       └── ci.yml
├── api/
│   └── orders.js
├── public/
├── screenshots/
├── src/
│   ├── components/
│   ├── services/
│   │   └── orderService.js
│   ├── utils/
│   │   ├── orderFunction.js
│   │   ├── dataValidation.js
│   │   ├── orderProcessing.js
│   │   └── *.test.js
│   ├── App.jsx
│   └── main.jsx
├── tests/
│   ├── tests/
│   │   └── OrdersPage/
│   │       ├── DashboardPage.js
│   │       ├── OrdersPage.js
│   │       └── DataQualityPage.js
│   ├── dashboard.spec.js
│   ├── orders.spec.js
│   ├── dataQuality.spec.js
│   └── mocking.spec.js
├── db.json
├── package.json
├── package-lock.json
├── playwright.config.ts
├── vitest.config.js
├── vite.config.js
├── vercel.json
└── README.md
```

## Data Validation

The validation logic checks for:

- Invalid order objects.
- Missing order IDs.
- Missing amounts.
- Invalid amount types.
- Zero or negative amounts.
- Missing order statuses.
- Unsupported order statuses.

Supported order statuses:

- `paid`
- `pending`
- `cancelled`

Records that fail validation are classified as invalid and displayed with their corresponding errors.

The dataset contains simulated records, including intentionally invalid values, to demonstrate how the application handles imperfect data.

## Software Testing and Quality Assurance

OrderFlow implements a multi-level automated testing strategy covering business logic, user interface behavior, API integration, data consistency, and error handling.

### Testing Strategy

| Testing technique | Implementation |
|---|---|
| Unit Testing | Vitest |
| End-to-End Testing | Playwright |
| Functional Testing | Dashboard, search, filters, and pagination |
| API Testing | HTTP requests and response validation |
| Integration Testing | API-to-UI data consistency |
| Negative Testing | Invalid records and unsuccessful API responses |
| Data-Driven Testing | Parameterized validation scenarios |
| API Mocking | Controlled network responses |
| Regression Testing | Repeatable automated test suite |
| Cross-Browser Testing | Chromium, Firefox, and WebKit |
| Continuous Integration | GitHub Actions |

## Unit Testing

Vitest is used to verify the application's business logic independently of the React interface and REST API.

The tests follow the Arrange, Act, Assert (AAA) pattern.

| Test file | Tested functionality | Tests |
|---|---|---:|
| `orderFunction.test.js` | Revenue, paid order count, invalid amounts, null records, and decimals | 5 |
| `dataValidation.test.js` | Validation rules and multiple validation errors | 5 |
| `orderProcessing.test.js` | Dashboard statistics, invalid records, issue counts, and amount distribution | 5 |
| **Total** | **Business logic** | **15** |

### Verified Unit Test Results

```text
Test Files  3 passed (3)
Tests       15 passed (15)
```

### Unit Test Example

```javascript
it('calculates paid orders correctly', () => {
    // Arrange
    const orders = [
        { amount: 100, status: 'paid' },
        { amount: 50, status: 'paid' },
        { amount: 200, status: 'pending' }
    ];

    // Act
    const result = handelOrder(orders);

    // Assert
    expect(result).toEqual({
        sum: 150,
        count: 2
    });
});
```

For decimal calculations, `toBeCloseTo()` is used where appropriate to account for floating-point arithmetic.

## Playwright Test Automation

Playwright is used to automate user interactions, verify application behavior, and validate consistency between the REST API and the user interface.

### Automated Test Suite

| Test suite | Scenarios |
|---|---:|
| Dashboard | 7 |
| Orders | 7 |
| Data Quality | 10 |
| API Mocking and Error Handling | 9 |
| **Total project-specific scenarios** | **33** |

The 33 project-specific scenarios are configured to run across three browser engines, producing 99 browser-specific test executions.

Together with the 15 unit tests, the project contains 48 project-specific test definitions.

### Dashboard Testing

- Application loading and navigation.
- Backend connection status.
- Dashboard metric validation.
- Total order count verification against API data.
- Valid paid order count verification.
- Revenue calculation verification.
- Invalid record count verification.

### Orders Testing

- Navigation to the Orders page.
- Pagination consistency with API data.
- Navigation between pages.
- Customer name search.
- Order status filtering.
- Empty search results.
- Pagination reset after searching.

### Data Quality Testing

- Navigation to the Data Quality page.
- Quality score verification against API data.
- Invalid record pagination.
- Validation error visibility.
- Parameterized verification of six validation issue categories.

### API Mocking and Error Handling

Playwright network interception is used to simulate controlled API responses and exceptional conditions.

| Scenario | Expected behavior |
|---|---|
| Mixed valid and invalid records | Correct revenue calculation |
| Empty dataset | Zero revenue |
| All records valid | 100% data quality |
| All records invalid | 0% data quality |
| Multiple validation errors | Display all relevant errors |
| HTTP 500 response | Display server error |
| Network failure | Display network connection error |
| Delayed response | Display loading state |
| Unexpected response structure | Display invalid API response error |

Mocked responses provide deterministic input data without modifying the original dataset.

### API-to-UI Consistency Testing

The test suite retrieves data directly from the REST API, independently calculates expected results, and compares them with the values displayed in the application.

This approach verifies selected dashboard metrics, pagination, data quality scores, and validation issue counts.

### Page Object Model

The automation framework follows the Page Object Model (POM) design pattern.

Dedicated page objects encapsulate locators and user interactions:

- `DashboardPage.js`
- `OrdersPage.js`
- `DataQualityPage.js`

This separates page interaction logic from test assertions, improving readability, maintainability, and reusability.

### Playwright Test Example

```javascript
test('Application handles server error 500', async ({ page }) => {
    await mockOrders(page, {
        message: 'Internal Server Error'
    }, 500);

    await dashboard.open();

    await expect(dashboard.serverError).toBeVisible();

    await expect(dashboard.apiConnected).not.toBeVisible();

    await expect(dashboard.heading).not.toBeVisible();
});
```

### Cross-Browser Testing

The automation suite is configured for:

| Browser engine | Browser profile |
|---|---|
| Chromium | Desktop Chrome |
| Firefox | Desktop Firefox |
| WebKit | Desktop Safari |

### Test Configuration and Debugging

The Playwright configuration includes:

- Centralized base URL.
- Automatic frontend and backend server management.
- Parallel test execution configuration.
- Two retries for failed tests in CI.
- HTML test reporting.
- Screenshots on failure.
- Video retention on failure.
- Trace retention on failure.

Playwright Trace Viewer can be used to investigate failed assertions, browser interactions, network requests, and application state.

## Continuous Integration

GitHub Actions automatically validates the application when changes are pushed to the main branch or when a pull request targets it.

```text
Push / Pull Request
        |
        v
Checkout Repository
        |
        v
Setup Node.js
        |
        v
Install Dependencies
        |
        v
Run Vitest Unit Tests
        |
        v
Build Application
        |
        v
Install Playwright Browsers
        |
        v
Run Cross-Browser Tests
        |
        v
Upload Playwright Report
```

The CI pipeline runs on Ubuntu using Node.js 24.

Playwright reports, when generated, are uploaded as GitHub Actions artifacts and retained for 14 days.

The current workflow status and execution history are available under the repository's Actions tab.

[View GitHub Actions](https://github.com/MutassemAlsaifi/order-flow/actions)

## Getting Started

### Prerequisites

- Node.js 24 recommended.
- npm.
- Git.

### Installation

```bash
git clone https://github.com/MutassemAlsaifi/order-flow.git
cd order-flow
npm ci
```

### Run the Application

Start the local REST API:

```bash
npm run server
```

In a separate terminal, start the frontend:

```bash
npm run dev
```

Application:

http://localhost:5173

Local REST API:

http://localhost:3000/orders

## Running Automated Tests

### Run Unit Tests

```bash
npm run test:run
```

### Run Unit Tests in Watch Mode

```bash
npm run test
```

### Install Playwright Browsers

```bash
npx playwright install
```

### Run End-to-End Tests

```bash
npm run test:e2e
```

Playwright automatically starts the frontend and backend servers when required.

### Run Tests in a Specific Browser

```bash
npx playwright test --project=chromium
```

### Run Tests in Interactive UI Mode

```bash
npx playwright test --ui
```

### Run Tests in Headed Mode

```bash
npx playwright test --headed
```

### View HTML Test Report

```bash
npx playwright show-report
```

### Rerun Failed Tests

```bash
npx playwright test --last-failed
```

## Code Quality

Run ESLint:

```bash
npm run lint
```

Create a production build:

```bash
npm run build
```

## Deployment

The application is deployed on Vercel.

In production, order data is served through a read-only serverless API that reads the local JSON dataset.

Production API endpoint:

https://order-flow-chi-tan.vercel.app/api/orders

## Screenshots

### Overview

![Overview](screenshots/overview.png)

### Orders

![Orders](screenshots/orders.png)

### Data Quality

![Data Quality](screenshots/data-quality.png)

## Testing Scope and Limitations

The automated test suite covers selected functional requirements, business logic, data consistency, and error-handling scenarios.

The number of automated tests does not represent a measured code coverage percentage.

The project uses simulated data and is intended for demonstration and educational purposes.

## Author

**Mutassem Alsaifi**

GitHub: https://github.com/MutassemAlsaifi