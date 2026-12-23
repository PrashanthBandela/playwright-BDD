<div align="center">

# Playwright + Cucumber BDD

### Browser automation with readable behavior specifications

![Playwright](https://img.shields.io/badge/Playwright-1.51+-2EAD33?logo=playwright&logoColor=white)
![Cucumber](https://img.shields.io/badge/Cucumber-11.x-23D96C?logo=cucumber&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-18%2B-339933?logo=nodedotjs&logoColor=white)
![License](https://img.shields.io/badge/license-ISC-blue.svg)
[![Browser tests](https://github.com/PrashanthBandela/playwright-BDD/actions/workflows/browser-tests.yml/badge.svg)](https://github.com/PrashanthBandela/playwright-BDD/actions/workflows/browser-tests.yml)
[![GitHub Pages report](https://img.shields.io/badge/GitHub%20Pages-Report-222?logo=github)](https://prashanthbandela.github.io/playwright-BDD/)

**All 26 Automation Exercise browser scenarios in both Cucumber BDD and Playwright Test, plus 24 TodoMVC examples.**

### [VIEW THE LIVE TEST REPORTS](https://prashanthbandela.github.io/playwright-BDD/)

[![View test reports](https://img.shields.io/badge/VIEW_LIVE-TEST_REPORTS-2EAD33?style=for-the-badge&logo=githubpages&logoColor=white)](https://prashanthbandela.github.io/playwright-BDD/)

</div>

---

## Contents

- [At a glance](#at-a-glance)
- [Architecture](#architecture)
- [Repository map](#repository-map)
- [Prerequisites](#prerequisites)
- [Install and configure](#install-and-configure)
- [Run the tests](#run-the-tests)
- [Test catalogue](#test-catalogue)
- [Reports and troubleshooting](#reports-and-troubleshooting)
- [Project information](#project-information)

## At a glance

| Test track | Runner | What it covers | Command |
|---|---|---|---|
| Automation Exercise BDD | Cucumber.js + Playwright | 26 scenarios across accounts, navigation, products, cart, and checkout | `npm test` |
| TodoMVC examples | Playwright Test | 24 UI checks against the public Playwright TodoMVC demo | `npx playwright test` |
| Automation Exercise | Playwright Test | The same 26 numbered scenarios in native Playwright tests | `npx playwright test tests-examples/automation-exercise.spec.js` |

These are **separate test tracks**. `npm test` runs Cucumber only; Playwright Test runs the TodoMVC and Automation Exercise specs. No existing account or secrets are required: account scenarios create unique disposable accounts and remove them after execution.

## Architecture

```mermaid
flowchart LR
    subgraph BDD["BDD track"]
        Feature["5 feature files / 26 scenarios"] --> Cucumber["Cucumber.js"]
        Cucumber --> Config["cucumber.json<br/>loads feature + steps"]
        Config --> Steps["stepDefinitions/automation-exercise.js"]
        Steps --> Shared["support/automation-exercise.js"]
        Shared --> Browser["Playwright Chromium"]
        Browser --> App["Automation Exercise"]
    end

    subgraph PW["Playwright example track"]
        CLI["npx playwright test"] --> PWConfig["playwright.config.js"]
        PWConfig --> Spec["demo-todo-app.spec.js"]
        Spec --> Demo["Playwright TodoMVC demo"]
        Spec --> Assertions["Playwright expect + localStorage checks"]
        PWConfig --> ShopSpec["automation-exercise.spec.js"]
        ShopSpec --> Shared
    end
```

### How the BDD scenarios run

1. Cucumber loads the account, navigation, products, cart, and checkout feature files and their step definitions.
2. Each scenario starts a fresh headless Chromium session. Both runners use `support/automation-exercise.js` for browser actions and assertions.
3. Account scenarios register unique `example.com` addresses. Cleanup deletes accounts via the practice site's API even if a scenario fails or logs out. It retries transient HTTP 429/5xx failures twice; unresolved cleanup errors fail the run rather than being ignored.
4. Cucumber's `After` hook captures a screenshot on failure, cleans up any account, and closes the browser.

### How the Playwright example suite runs

Playwright Test discovers specs in `tests-examples` using `playwright.config.js`. Each Automation Exercise test has an isolated browser context and the same account cleanup as BDD. The config defines Chromium, Firefox, and WebKit projects. Screenshots are retained on failure and traces on the first retry.

## Repository map

```text
playwright-BDD/
├── playWright/
│   └── e2e/
│       ├── features/
│       │   ├── account.feature             # TC01-TC05
│       │   ├── navigation.feature          # TC06-TC07, TC25-TC26
│       │   ├── products.feature            # TC08-TC09, TC18-TC19, TC21
│       │   ├── cart.feature                # TC10-TC13, TC17, TC20, TC22
│       │   └── checkout.feature            # TC14-TC16, TC23-TC24
│       └── stepDefinitions/
│           └── automation-exercise.js      # Cucumber steps + browser lifecycle
├── support/
│   └── automation-exercise.js              # Shared actions, assertions, account cleanup
├── tests-examples/
│   ├── demo-todo-app.spec.js                # 24 Playwright TodoMVC examples
│   └── automation-exercise.spec.js          # 26 native Automation Exercise tests
├── cucumber.json                            # Cucumber feature/step/formatter setup
├── playwright.config.js                     # Playwright projects, reporter, retries
├── package.json                             # Dependencies and npm test script
├── package-lock.json                        # Reproducible dependency versions
└── command.txt                              # Example Cucumber command
```

## Prerequisites

- Node.js **18 or newer** and npm.
- Network access to Automation Exercise and the public TodoMVC demo.
- Installed browser binaries. The BDD track uses headless Chromium; the Playwright config runs Chromium, Firefox, and WebKit by default.

## Install and configure

From the repository root:

```bash
npm ci
```

Install browser binaries for the tests you intend to run:

```bash
# Needed for the BDD scenarios
npx playwright install chromium

# Needed to run every configured Playwright project
npx playwright install
```

## Run the tests

### Cucumber BDD

```bash
npm test

# Focus by feature group or published scenario number
npm test -- --tags "@products"
npm test -- --tags "@tc24"

# Generate a local HTML report, including failed scenarios
npm test -- --format html:bdd-report/index.html
```

Available group tags: `@account`, `@navigation`, `@products`, `@cart`, and `@checkout`.
Individual tags run from `@tc01` through `@tc26`.

### Playwright tests

Run all 50 tests in each configured browser project (150 executions across Chromium, Firefox, and WebKit):

```bash
npx playwright test
```

Useful focused commands:

```bash
# Choose one browser project
npx playwright test --project=chromium

# Run tests whose title matches a phrase
npx playwright test --grep "should allow me to edit an item"

# List discovered tests without running them
npx playwright test --list
```

The Playwright suite uses the public `https://demo.playwright.dev/todomvc` site.
The Automation Exercise suite uses `https://automationexercise.com`. It creates
and deletes disposable accounts, submits contact forms, subscriptions and reviews,
and completes simulated checkout with test card data. Do not point these tests at
a production store. The tests reject optional privacy consent when the dialog
appears; they never select "Accept all" or "Consent".
Third-party ad-network requests are blocked so advertisements do not intercept
store controls; application requests and privacy-choice UI remain intact.

Run only Automation Exercise tests or a selected group/scenario:

```bash
npx playwright test tests-examples/automation-exercise.spec.js --project=chromium
npx playwright test --project=chromium --grep "@cart"
npx playwright test --project=chromium --grep "TC24"
```

Automation Exercise tests run sequentially within each browser project. Use
`--workers=1` to avoid concurrent browser projects against the public site; CI
already uses one worker. Cucumber runs sequentially.

## Test catalogue

### Automation Exercise: 26 cases in both runners

| Group | Cases | Coverage |
|---|---|---|
| Account | 01-05 | Register/delete, correct and incorrect login, logout, duplicate email. |
| Navigation | 06-07, 25-26 | Contact form and upload, test-cases page, scrolling with and without the arrow. |
| Products | 08-09, 18-19, 21 | Product details, search, categories, brands, review submission. |
| Cart | 10-13, 17, 20, 22 | Home/cart subscriptions, two products with prices/totals, quantity, removal, search-cart persistence after login, recommended items. |
| Checkout | 14-16, 23-24 | Register during/before checkout, login before checkout, billing/delivery addresses, invoice download and content. |

BDD uses five feature files under `playWright/e2e/features`; native Playwright
uses `tests-examples/automation-exercise.spec.js`. Both expose matching TC01-TC26
names. The Fruit Shop API tests from `api-web-test-framework` are not copied:
this expansion matches its 26 browser scenarios.
TC24 validates the invoice contents whether the browser downloads the file or
opens it inline; an inline result is not reported as a file download.

### Playwright: TodoMVC examples

- **File:** `tests-examples/demo-todo-app.spec.js`
- **Count:** 24 tests, run once per configured browser project unless filtered

| Group | Tests | Coverage |
|---|---:|---|
| **New Todo** | 3 | Add one and multiple todos; clear the input after submission; preserve insertion order and update the remaining count. |
| **Mark all as completed** | 3 | Complete every todo; clear all completion states; keep the master checkbox synchronized when individual items change. |
| **Item** | 3 | Mark individual items complete; undo completion; edit a todo's title. |
| **Editing** | 5 | Hide other controls in edit mode; save on blur; trim whitespace; remove an item submitted empty; cancel an edit with Escape. |
| **Counter** | 1 | Update the remaining-item count as todos are added. |
| **Clear completed button** | 3 | Show the button when appropriate; remove completed items; hide it when no completed items remain. |
| **Persistence** | 1 | Preserve todo titles and completion state after a page reload. |
| **Routing** | 5 | Filter active, completed, and all items; preserve browser back navigation; highlight the selected filter. |
| **Total** | **24** | UI assertions plus localStorage checks where applicable. |

The suite defines shared helpers to create the three default todos and wait for the stored todo count, completed count, or edited title. Tests using `beforeEach` and `afterEach` use these helpers to establish and verify their expected state.

## Reports and troubleshooting

### GitHub Actions workflow

[`browser-tests.yml`](.github/workflows/browser-tests.yml) runs on pushes,
pull requests, and manual dispatch:

| Job | Purpose |
| --- | --- |
| `playwright-browser-tests` | Run the Playwright suite on Chromium, Firefox, and WebKit and upload the available HTML report. |
| `cucumber-tests` | Run all 26 BDD scenarios and upload the available Cucumber HTML report. |
| `prepare-pages` / `deploy-playwright-report` | Publish a landing page with the current run's Playwright and, when available, Cucumber reports. |

Browser jobs use Ubuntu 24.04. The `cucumber-report` artifact remains separate
from the `playwright-report` artifact. Both reports are published to Pages when
available, including after test failures. The Cucumber job follows the Playwright
job, even if Playwright fails, to avoid running both suites against the public
site concurrently. If Cucumber does not produce a report,
the landing page links to a placeholder rather than reusing an older report.
Failures before Cucumber starts may prevent a report from being generated.
Only default-branch
pushes and manual runs publish to
[GitHub Pages](https://prashanthbandela.github.io/playwright-BDD/). Enable
**Settings → Pages → Source: GitHub Actions** before the first deployment.
Pages can be public, so do not include sensitive data in published tests.

### Local reports and troubleshooting

- The native Playwright report retains browser-specific traces and attachments.
  Do not run published tests with sensitive data.
- Playwright uses the HTML reporter configured in `playwright.config.js`. After a run, open the report with:

  ```bash
  npx playwright show-report
  ```

- On the first retry, Playwright collects a trace (`trace: 'on-first-retry'`). Open a trace with:

  ```bash
  npx playwright show-trace path/to/trace.zip
  ```

- If a browser executable is missing, install the required browser with `npx playwright install chromium` or install all configured browsers with `npx playwright install`.
- If an Automation Exercise test fails, check the screenshot and report: public-site availability, privacy dialog changes, and third-party overlays can affect runs.
- The home, logout, and invoice checks report server errors, full queues, and request-verification pages explicitly. If verification blocks CI, use an approved test environment or obtain access from the site operator.
- A failure in the public TodoMVC suite can also result from network access or changes to the demo site.

## Project information

- **Repository:** [PrashanthBandela/playwright-BDD](https://github.com/PrashanthBandela/playwright-BDD)
- **License:** ISC (as declared in `package.json`).

