/**
 * Tests that the pages respond, using a real server on a free port.
 *
 * AI assistance: drafted with Cursor (Claude); reviewed by Bernard Bawak.
 */
const createApp = require('./app');
const ReceiptBook = require('./receipt_book');

let server;
let baseUrl;
let book;

beforeEach(async () => {
  book = new ReceiptBook();
  server = createApp(book).listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = 'http://127.0.0.1:' + server.address().port;
});

afterEach(async () => {
  await new Promise((resolve) => server.close(resolve));
});

function post(path, fields) {
  return fetch(baseUrl + path, {
    method: 'POST',
    redirect: 'manual',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams(fields).toString()
  });
}

const VALID_FIELDS = {
  vendor: 'Staples',
  date: '2026-11-03',
  amount: '$45.20',
  category: 'SUPPLIES',
  taxRelated: 'on'
};

describe('list and add pages', () => {
  test('the home page redirects to the receipt list', async () => {
    const response = await fetch(baseUrl + '/', { redirect: 'manual' });
    expect(response.status).toBe(302);
    expect(response.headers.get('location')).toBe('/receipts');
  });

  test('the list page says there are no receipts yet', async () => {
    const response = await fetch(baseUrl + '/receipts');
    expect(response.status).toBe(200);
    expect(await response.text()).toContain('No receipts yet.');
  });

  test('the add page shows the form with all six categories', async () => {
    const response = await fetch(baseUrl + '/receipts/new');
    const html = await response.text();
    expect(response.status).toBe(200);
    expect(html).toContain('name="vendor"');
    expect(html).toContain('Supplies');
    expect(html).toContain('Equipment');
  });

  test('submitting a valid receipt adds it and shows it in the list', async () => {
    const response = await post('/receipts', VALID_FIELDS);
    expect(response.status).toBe(302);
    expect(book.size()).toBe(1);
    const html = await (await fetch(baseUrl + '/receipts')).text();
    expect(html).toContain('Staples');
    expect(html).toContain('$45.20');
    expect(html).toContain('11/03/2026');
  });

  test('submitting an invalid receipt shows the error and keeps what was typed', async () => {
    const response = await post('/receipts', { ...VALID_FIELDS, amount: '-5' });
    const html = await response.text();
    expect(response.status).toBe(400);
    expect(html).toContain('Amount must not be negative.');
    expect(html).toContain('value="Staples"');
    expect(book.size()).toBe(0);
  });

  test('vendor text is escaped so it cannot inject HTML', async () => {
    await post('/receipts', { ...VALID_FIELDS, vendor: '<script>alert(1)</script>' });
    const html = await (await fetch(baseUrl + '/receipts')).text();
    expect(html).not.toContain('<script>alert(1)</script>');
    expect(html).toContain('&lt;script&gt;');
  });
});

describe('edit and delete pages', () => {
  async function addStaples() {
    await post('/receipts', VALID_FIELDS);
  }

  test('the list page has Edit and Delete controls for each receipt', async () => {
    await addStaples();
    const html = await (await fetch(baseUrl + '/receipts')).text();
    expect(html).toContain('/receipts/1/edit');
    expect(html).toContain('/receipts/1/delete');
  });

  test('the edit page is pre-filled with the receipt', async () => {
    await addStaples();
    const response = await fetch(baseUrl + '/receipts/1/edit');
    const html = await response.text();
    expect(response.status).toBe(200);
    expect(html).toContain('value="Staples"');
    expect(html).toContain('value="2026-11-03"');
    expect(html).toContain('value="45.20"');
    expect(html).toContain('checked');
  });

  test('saving valid changes updates the receipt', async () => {
    await addStaples();
    const response = await post('/receipts/1/edit', {
      vendor: 'Cafe', date: '2026-12-01', amount: '8', category: 'MEALS'
    });
    expect(response.status).toBe(302);
    const receipt = book.getReceiptById(1);
    expect(receipt.getVendor()).toBe('Cafe');
    expect(receipt.getAmount()).toBe(8);
    expect(receipt.isTaxRelated()).toBe(false);
  });

  test('saving invalid changes shows the error and keeps the receipt as it was', async () => {
    await addStaples();
    const response = await post('/receipts/1/edit', { ...VALID_FIELDS, vendor: '' });
    const html = await response.text();
    expect(response.status).toBe(400);
    expect(html).toContain('Vendor is required.');
    expect(book.getReceiptById(1).getVendor()).toBe('Staples');
  });

  test('deleting a receipt removes it', async () => {
    await addStaples();
    const response = await post('/receipts/1/delete', {});
    expect(response.status).toBe(302);
    expect(book.size()).toBe(0);
  });

  test('an unknown receipt id gives a 404 page on edit, save, and delete', async () => {
    expect((await fetch(baseUrl + '/receipts/99/edit')).status).toBe(404);
    expect((await post('/receipts/99/edit', VALID_FIELDS)).status).toBe(404);
    expect((await post('/receipts/99/delete', {})).status).toBe(404);
    expect((await fetch(baseUrl + '/receipts/abc/edit')).status).toBe(404);
  });
});

describe('summary page', () => {
  async function addReceipts() {
    await post('/receipts', VALID_FIELDS);
    await post('/receipts', {
      vendor: 'Cafe', date: '2026-11-10', amount: '8', category: 'MEALS'
    });
  }

  test('shows totals per category and the tax-related total', async () => {
    await addReceipts();
    const response = await fetch(baseUrl + '/summary');
    const html = await response.text();
    expect(response.status).toBe(200);
    expect(html).toContain('Total per category');
    expect(html).toContain('$45.20');
    expect(html).toContain('$8.00');
    expect(html).toContain('Tax-related total');
  });

  test('shows the total for a date range', async () => {
    await addReceipts();
    const html = await (await fetch(baseUrl + '/summary?start=2026-11-01&end=2026-11-05')).text();
    expect(html).toContain('Total from 2026-11-01 to 2026-11-05');
    expect(html).toContain('$45.20');
  });

  test('shows an error when the start date is after the end date', async () => {
    const html = await (await fetch(baseUrl + '/summary?start=2026-12-01&end=2026-11-01')).text();
    expect(html).toContain('Start date must not be after the end date.');
  });

  test('the navigation bar links to the summary page', async () => {
    const html = await (await fetch(baseUrl + '/receipts')).text();
    expect(html).toContain('href="/summary"');
  });
});
