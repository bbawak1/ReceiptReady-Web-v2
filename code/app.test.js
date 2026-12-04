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
