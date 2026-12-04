/**
 * Tests for the summary page model.
 *
 * AI assistance: drafted with Cursor (Claude); reviewed by Bernard Bawak.
 */
const Category = require('./category');
const Receipt = require('./receipt');
const ReceiptBook = require('./receipt_book');
const { buildSummary } = require('./summary_page');

function sampleBook() {
  const book = new ReceiptBook();
  book.addReceipt(new Receipt('Staples', new Date(2026, 0, 10), 10, Category.SUPPLIES, true));
  book.addReceipt(new Receipt('Paper Co', new Date(2026, 0, 20), 20.5, Category.SUPPLIES, false));
  book.addReceipt(new Receipt('Cafe', new Date(2026, 1, 5), 7, Category.MEALS, true));
  return book;
}

describe('buildSummary category and tax totals', () => {
  test('lists all six categories in order with formatted totals', () => {
    const { categories } = buildSummary(sampleBook());
    expect(categories.map((category) => category.name))
      .toEqual(['Supplies', 'Meals', 'Travel', 'Utilities', 'Equipment', 'Other']);
    expect(categories[0].total).toBe('$30.50');
    expect(categories[1].total).toBe('$7.00');
    expect(categories[2].total).toBe('$0.00');
  });

  test('shows the tax-related total', () => {
    expect(buildSummary(sampleBook()).taxTotal).toBe('$17.00');
  });

  test('shows zero everywhere for an empty book', () => {
    const result = buildSummary(new ReceiptBook());
    expect(result.taxTotal).toBe('$0.00');
    expect(result.categories.every((category) => category.total === '$0.00')).toBe(true);
  });
});

describe('buildSummary date range', () => {
  test('has no range and no error when both dates are blank', () => {
    const result = buildSummary(sampleBook(), '', '');
    expect(result.range).toBeNull();
    expect(result.error).toBeNull();
  });

  test('has no range and no error when no dates are given', () => {
    const result = buildSummary(sampleBook());
    expect(result.range).toBeNull();
    expect(result.error).toBeNull();
  });

  test('totals receipts between the dates, including both end dates', () => {
    const result = buildSummary(sampleBook(), '2026-01-10', '2026-01-20');
    expect(result.error).toBeNull();
    expect(result.range).toEqual({ start: '2026-01-10', end: '2026-01-20', total: '$30.50' });
  });

  test('reports a missing start date', () => {
    const result = buildSummary(sampleBook(), '', '2026-01-20');
    expect(result.range).toBeNull();
    expect(result.error).toBe('Start date is required.');
  });

  test('reports a missing end date', () => {
    const result = buildSummary(sampleBook(), '2026-01-10', '');
    expect(result.error).toBe('End date is required.');
  });

  test('reports a start date after the end date', () => {
    const result = buildSummary(sampleBook(), '2026-02-01', '2026-01-01');
    expect(result.range).toBeNull();
    expect(result.error).toBe('Start date must not be after the end date.');
  });

  test('reports a date that is not a real date', () => {
    const result = buildSummary(sampleBook(), '2026-02-31', '2026-03-01');
    expect(result.error).toBe('Date must be a valid date (yyyy-mm-dd).');
  });

  test('still shows the category totals when the range has an error', () => {
    const result = buildSummary(sampleBook(), '2026-02-01', '2026-01-01');
    expect(result.categories[0].total).toBe('$30.50');
  });
});
