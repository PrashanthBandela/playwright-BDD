<div align="center">

# Playwright + Cucumber BDD

### Browser automation with readable behavior specifications

![Playwright](https://img.shields.io/badge/Playwright-1.51+-2EAD33?logo=playwright&logoColor=white)
![Cucumber](https://img.shields.io/badge/Cucumber-11.x-23D96C?logo=cucumber&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-18%2B-339933?logo=nodedotjs&logoColor=white)
![License](https://img.shields.io/badge/license-ISC-blue.svg)
[![Browser tests](https://github.com/PrashanthBandela/playwright-BDD/actions/workflows/browser-tests.yml/badge.svg)](https://github.com/PrashanthBandela/playwright-BDD/actions/workflows/browser-tests.yml)
[![GitHub Pages report](https://img.shields.io/badge/GitHub%20Pages-Report-222?logo=github)](https://prashanthbandela.github.io/playwright-BDD/)

**A small browser-testing project combining a readable Cucumber login journey with a Playwright TodoMVC example suite.**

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
| BDD login journey | Cucumber.js + Playwright | One login-and-logout scenario against a configured application | `npm test` |
| TodoMVC examples | Playwright Test | 24 UI checks against the public Playwright TodoMVC demo | `npx playwright test` |
| Automation Exercise | Playwright Test | Guest product browsing, search, and cart flows | `npx playwright test tests-examples/automation-exercise.spec.js` |

These are **separate test tracks**. `npm test` runs Cucumber only; Playwright Test runs the TodoMVC and Automation Exercise specs. The repository does not contain the application under test, so the BDD track needs a reachable application URL and a dedicated test account.

## Architecture

```mermaid
flowchart LR
    subgraph BDD["BDD login track"]
        Feature["login.feature<br/>Given / When / Then"] --> Cucumber["Cucumber.js"]
        Cucumber --> Config["cucumber.json<br/>loads feature + steps"]
        Config --> Steps["stepDefinitions/login.js"]
        Steps --> Env["URL / USERNAME / PASSWORD"]
        Steps --> Browser["Playwright Chromium"]
        Browser --> App["Configured web application"]
    end

    subgraph PW["Playwright example track"]
        CLI["npx playwright test"] --> PWConfig["playwright.config.js"]
        PWConfig --> Spec["demo-todo-app.spec.js"]
        Spec --> Demo["Playwright TodoMVC demo"]
        Spec --> Assertions["Playwright expect + localStorage checks"]
    end
```

### How the BDD scenario runs

1. Cucumber reads `playWright/e2e/features/login.feature` and loads the step definitions matched by `cucumber.json`.
2. The `Given` step launches a visible Chromium browser, opens a new context and page, and navigates to `URL`.
3. The `When` steps fill the login fields and click submit. `USERNAME` and `PASSWORD` environment variables take precedence over the strings in the feature file.
4. The `Then` steps wait for the application's verification indicator, assert that it contains `verification`, and log out.
5. Cucumber's `AfterAll` hook closes the browser.

### How the Playwright example suite runs

Playwright Test discovers specs in `tests-examples` using `playwright.config.js`. The TodoMVC suite checks UI behavior and, where relevant, `react-todos` localStorage data; the Automation Exercise suite checks guest catalog, search, and cart behavior. The config defines Chromium, Firefox, and WebKit projects.

## Repository map

```text
playwright-BDD/
├── playWright/
│   └── e2e/
│       ├── features/
│       │   └── login.feature                # Human-readable BDD scenario
│       └── stepDefinitions/
│           └── login.js                     # Cucumber steps + browser lifecycle
├── tests-examples/
│   ├── demo-todo-app.spec.js                # 24 Playwright TodoMVC examples
│   └── automation-exercise.spec.js           # Guest catalog, search, and cart checks
├── cucumber.json                            # Cucumber feature/step/formatter setup
├── playwright.config.js                     # Playwright projects, reporter, retries
├── package.json                             # Dependencies and npm test script
├── package-lock.json                        # Reproducible dependency versions
└── command.txt                              # Original example command (do not use real secrets)
```

## Prerequisites

- Node.js **18 or newer** and npm.
- Network access to the application under test and the public TodoMVC demo.
- For the BDD track: a reachable login URL, a dedicated test account, and the application's expected login selectors and verification/logout UI.
- Installed browser binaries. The BDD track launches Chromium in headed mode; the Playwright config runs Chromium, Firefox, and WebKit by default.

## Install and configure

From the repository root:

```bash
npm ci
```

Install browser binaries for the tests you intend to run:

```bash
# Needed for the BDD login test
npx playwright install chromium

# Needed to run every configured Playwright project
npx playwright install
```

The login flow reads these environment variables:

| Variable | Required | Purpose |
|---|---:|---|
| `URL` | Yes | Full URL of the login page |
| `USERNAME` | Yes | Dedicated test-account username/email |
| `PASSWORD` | Yes | Dedicated test-account password |

If `USERNAME` or `PASSWORD` is omitted, the step definitions type the literal example values from the feature (`Enter email ` and `Enter password`), which are not usable credentials. Keep credentials out of source control and use a non-production account.

## Run the tests

### Cucumber BDD login

**PowerShell**

```powershell
$env:npm_config_url = "https://your-app.example/login"
$env:npm_config_username = "your-test-user"
$env:npm_config_password = "your-test-password"
npm test
```

**macOS / Linux**

```bash
npm_config_url="https://your-app.example/login" \
npm_config_username="your-test-user" \
npm_config_password="your-test-password" \
npm test
```

The npm script maps `npm_config_url`, `npm_config_username`, and `npm_config_password` to the `URL`, `USERNAME`, and `PASSWORD` variables consumed by the steps. Do not commit credentials or paste real secrets into shared command history or logs.

### Playwright TodoMVC examples

Run all 24 tests in each configured browser project (72 executions across Chromium, Firefox, and WebKit):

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

The Playwright suite uses the public `https://demo.playwright.dev/todomvc` site and does not need the BDD login variables.
The Automation Exercise suite uses `https://automationexercise.com/products` and does not create an account or proceed to checkout.
If the site shows its Google data-consent dialog, make your own choice before interacting; the tests intentionally do not accept consent on your behalf.

Run only the Automation Exercise guest-shopping tests with:

```bash
npx playwright test tests-examples/automation-exercise.spec.js --project=chromium
```

## Test catalogue

### Cucumber: login journey

- **Feature:** `playWright/e2e/features/login.feature`
- **Steps:** `playWright/e2e/stepDefinitions/login.js`
- **Count:** 1 scenario

| Scenario | Expected behavior |
|---|---|
| Login Functionality | Opens the configured app, submits the configured credentials, waits for a verification indicator and checks its text, then uses the account menu to log out. |

The selectors in the step definitions are application-specific (`data-id=email-field-login`, `data-id=password-field-login`, `data-id=submit-login-btn`, `.sc-eulNck.jcNMUz` for the verification indicator, `[alt="DropDown Button"]`, and `data-id="nav-dropdown-logout"`). The target application must expose matching elements and a verification message containing `verification`.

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

### Playwright: Automation Exercise guest shopping

- **File:** `tests-examples/automation-exercise.spec.js`
- **Count:** 3 tests, run once per configured browser project unless filtered
- **Coverage:** Product catalog visibility, product search, and adding a product to the guest cart without logging in.

## Reports and troubleshooting

### GitHub Actions workflow

[`browser-tests.yml`](.github/workflows/browser-tests.yml) runs on pushes,
pull requests, and manual dispatch:

| Job | Purpose |
| --- | --- |
| `playwright-browser-tests` | Run the Playwright suite on Chromium, Firefox, and WebKit and upload the available HTML report. |
| `cucumber-login-test` | Run the credentialed login scenario only when `run_bdd` is enabled on a manual run. |
| `prepare-pages` / `deploy-playwright-report` | Publish a landing page with the current run's Playwright and, when available, Cucumber reports. |

Browser jobs use Ubuntu 24.04. For the optional login job, configure the
HTTPS `BDD_URL` variable and `BDD_USERNAME` and `BDD_PASSWORD` secrets in the
`integration` environment; approve the job if required. Its `cucumber-report`
artifact remains separate from the `playwright-report` artifact. When the BDD
job is enabled on a manual run on the default branch, its report is also
published to Pages if available, including after a test failure. Other published
runs show a placeholder instead of reusing an older Cucumber report. Reports are
uploaded when available, including after test failures. Only default-branch
pushes and manual runs publish to
[GitHub Pages](https://prashanthbandela.github.io/playwright-BDD/). Enable
**Settings → Pages → Source: GitHub Actions** before the first deployment.
Pages can be public: the Cucumber report may contain login scenario details and
other sensitive test data, so enable its publication only when that is acceptable.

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
- If the BDD test cannot navigate, verify `URL` is reachable and includes the scheme (`https://` or `http://`).
- If login fails, verify credentials, the application-specific selectors, and the expected verification text. The scenario is tied to the target app's current UI.
- The BDD browser is launched with `headless: false`, so it requires a desktop session. The Playwright Test suite uses Playwright's default headless behavior unless changed.
- A failure in the public TodoMVC suite can also result from network access or changes to the demo site.

## Project information

- **Repository:** [PrashanthBandela/playwright-BDD](https://github.com/PrashanthBandela/playwright-BDD)
- **License:** ISC (as declared in `package.json`).

The example BDD login URL in `command.txt` targets Talent500's sign-in page (`talent500.co`). Talent500 is the external application under test; this project is independent and is not affiliated with it.

