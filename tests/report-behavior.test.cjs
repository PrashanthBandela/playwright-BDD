const assert = require('node:assert/strict');
const { EventEmitter } = require('node:events');
const { Readable } = require('node:stream');
const { test } = require('node:test');
const { AutomationExercise } = require('../support/automation-exercise');

const invoice = 'Hi Automation User, Your total purchase amount is 500. Thank you';

class InvoicePage extends EventEmitter {
  constructor({ content = invoice, status = 200, download = false, clickError = null } = {}) {
    super();
    this.content = content;
    this.status = status;
    this.download = download;
    this.clickError = clickError;
    this.frame = {};
  }

  mainFrame() { return this.frame; }
  async waitForLoadState() {}
  locator() { return { innerText: async () => this.content }; }
  getByRole() {
    return {
      click: async () => {
        if (this.clickError) throw this.clickError;
        if (this.download) {
          this.emit('download', {
            failure: async () => null,
            createReadStream: async () => Readable.from([Buffer.from(this.content)]),
          });
        } else {
          this.emit('response', {
            status: () => this.status,
            url: () => 'https://automationexercise.com/download_invoice/1',
            request: () => ({ isNavigationRequest: () => true }),
            frame: () => this.frame,
          });
          this.emit('framenavigated', this.frame);
        }
      },
    };
  }
}

for (const download of [true, false]) {
  test(`invoice validates ${download ? 'downloaded' : 'inline'} content`, async () => {
    const page = new InvoicePage({ download });
    const shop = new AutomationExercise(page);
    shop.orderTotal = '500';

    await shop.invoice();

    for (const event of ['download', 'framenavigated', 'response']) assert.equal(page.listenerCount(event), 0);
  });
}

test('invoice rejects invalid content and reports server errors', async () => {
  const incorrect = new AutomationExercise(new InvoicePage({ content: 'Unexpected page' }));
  incorrect.orderTotal = '500';
  await assert.rejects(() => incorrect.invoice());

  const unavailable = new AutomationExercise(new InvoicePage({ status: 520, content: 'Web server is returning an unknown error' }));
  await assert.rejects(() => unavailable.invoice(), /HTTP 520/);
});

test('invoice removes listeners when clicking fails', async () => {
  const page = new InvoicePage({ clickError: new Error('Click failed') });
  await assert.rejects(() => new AutomationExercise(page).invoice(), /Click failed/);
  for (const event of ['download', 'framenavigated', 'response']) assert.equal(page.listenerCount(event), 0);
});

test('site availability reports verification, queue and HTTP failures', async () => {
  const cases = [
    { content: 'Please wait while your request is being verified...', status: 200, message: /request verification page/ },
    { content: 'This website is under heavy load (queue full)', status: 503, message: /queue is full/ },
    { content: 'Service unavailable', status: 520, message: /HTTP 520/ },
  ];
  for (const { content, status, message } of cases) {
    const page = new InvoicePage({ content, status });
    const shop = new AutomationExercise(page);
    const response = { status: () => status, url: () => 'https://automationexercise.com/logout' };
    await assert.rejects(() => shop.assertSiteAvailable(response), message);
  }
});

test('logout surfaces the navigation HTTP error and removes its listener', async () => {
  const page = new InvoicePage({ status: 520, content: 'Web server is returning an unknown error' });
  page.locator = selector => selector === 'body'
    ? { innerText: async () => page.content }
    : {
        click: async () => {
          page.emit('response', {
            status: () => page.status,
            url: () => 'https://automationexercise.com/logout',
            request: () => ({ isNavigationRequest: () => true }),
            frame: () => page.frame,
          });
        },
      };

  await assert.rejects(() => new AutomationExercise(page).logout(), /HTTP 520/);
  assert.equal(page.listenerCount('response'), 0);
});
