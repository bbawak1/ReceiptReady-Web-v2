/**
 * Tests for the ReceiptSummary class.
 *
 * AI assistance: drafted with Cursor (Claude); reviewed by Bernard Bawak.
 */
const Category = require('./category');
const Receipt = require('./receipt');
const ReceiptBook = require('./receipt_book');
const ReceiptSummary = require('./receipt_summary');

function makeReceipt(date, amount, category, taxRelated = false) {
  return new Receipt('Vendor', date, amount, category, taxRelated);
}

function bookWith(...receipts) {
  const book = new ReceiptBook();
  receipts.forEach((receipt) => book.addReceipt(receipt));
  return book;
}

describe('ReceiptSummary construction', () => {
  test('rejects a missing receipt book with the Java message', () => {
    expect(() => new ReceiptSummary(null)).toThrow('Receipt book is required.');
  });

  test('rejects something that is not a ReceiptBook', () => {
    expect(() => new ReceiptSummary([])).toThrow('Receipt book is required.');
  });
});

describe('ReceiptSummary.totalForCategory', () => {
  test('adds up only the receipts in that category', () => {
    const summary = new ReceiptSummary(bookWith(
      makeReceipt(new Date(2026, 0, 1), 10, Category.SUPPLIES),
      makeReceipt(new Date(2026, 0, 2), 20.5, Category.SUPPLIES),
      makeReceipt(new Date(2026, 0, 3), 7, Category.MEALS)
    ));
    expect(summary.totalForCategory(Category.SUPPLIES)).toBeCloseTo(30.5);
    expect(summary.totalForCategory(Category.MEALS)).toBeCloseTo(7);
  });

  test('returns 0 for a category with no receipts', () => {
    const summary = new ReceiptSummary(bookWith(
      makeReceipt(new Date(2026, 0, 1), 10, Category.SUPPLIES)
    ));
    expect(summary.totalForCategory(Category.TRAVEL)).toBe(0);
  });

  test('returns 0 for an empty book', () => {
    const summary = new ReceiptSummary(new ReceiptBook());
    expect(summary.totalForCategory(Category.SUPPLIES)).toBe(0);
  });

  test('rejects a missing category with the Java message', () => {
    const summary = new ReceiptSummary(new ReceiptBook());
    expect(() => summary.totalForCategory(null)).toThrow('Category is required.');
  });

  test('rejects a category name that is not a Category', () => {
    const summary = new ReceiptSummary(new ReceiptBook());
    expect(() => summary.totalForCategory('Meals')).toThrow('Category is required.');
  });
});

describe('ReceiptSummary.totalBetween', () => {
  const summary = new ReceiptSummary(bookWith(
    makeReceipt(new Date(2026, 0, 9), 1, Category.MEALS),
    makeReceipt(new Date(2026, 0, 10), 2, Category.MEALS),
    makeReceipt(new Date(2026, 0, 15), 4, Category.MEALS),
    makeReceipt(new Date(2026, 0, 20), 8, Category.MEALS),
    makeReceipt(new Date(2026, 0, 21), 16, Category.MEALS)
  ));

  test('includes receipts on the start date and the end date', () => {
    expect(summary.totalBetween(new Date(2026, 0, 10), new Date(2026, 0, 20))).toBeCloseTo(14);
  });

  test('excludes receipts outside the range', () => {
    expect(summary.totalBetween(new Date(2026, 0, 11), new Date(2026, 0, 14))).toBe(0);
  });

  test('works when start and end are the same day', () => {
    expect(summary.totalBetween(new Date(2026, 0, 15), new Date(2026, 0, 15))).toBeCloseTo(4);
  });

  test('includes a receipt on the end date even if it has a time of day', () => {
    const withTime = new ReceiptSummary(bookWith(
      makeReceipt(new Date(2026, 0, 20, 15, 30), 5, Category.MEALS)
    ));
    expect(withTime.totalBetween(new Date(2026, 0, 1), new Date(2026, 0, 20))).toBeCloseTo(5);
  });

  test('returns 0 for an empty book', () => {
    const empty = new ReceiptSummary(new ReceiptBook());
    expect(empty.totalBetween(new Date(2026, 0, 1), new Date(2026, 11, 31))).toBe(0);
  });

  test('rejects a missing start date with the Java message', () => {
    expect(() => summary.totalBetween(null, new Date(2026, 0, 20)))
      .toThrow('Start date is required.');
  });

  test('rejects a missing end date with the Java message', () => {
    expect(() => summary.totalBetween(new Date(2026, 0, 1), null))
      .toThrow('End date is required.');
  });

  test('rejects a start date after the end date', () => {
    expect(() => summary.totalBetween(new Date(2026, 0, 20), new Date(2026, 0, 1)))
      .toThrow('Start date must not be after the end date.');
  });
});

describe('ReceiptSummary.totalTaxRelated', () => {
  test('adds up only the tax-related receipts', () => {
    const summary = new ReceiptSummary(bookWith(
      makeReceipt(new Date(2026, 0, 1), 10, Category.SUPPLIES, true),
      makeReceipt(new Date(2026, 0, 2), 3, Category.MEALS, false),
      makeReceipt(new Date(2026, 0, 3), 4.5, Category.TRAVEL, true)
    ));
    expect(summary.totalTaxRelated()).toBeCloseTo(14.5);
  });

  test('returns 0 when no receipt is tax-related', () => {
    const summary = new ReceiptSummary(bookWith(
      makeReceipt(new Date(2026, 0, 1), 10, Category.SUPPLIES, false)
    ));
    expect(summary.totalTaxRelated()).toBe(0);
  });

  test('returns 0 for an empty book', () => {
    expect(new ReceiptSummary(new ReceiptBook()).totalTaxRelated()).toBe(0);
  });
});

describe('ReceiptSummary reflects the current book', () => {
  test('totals change when a receipt is removed from the book', () => {
    const book = new ReceiptBook();
    const id = book.addReceipt(makeReceipt(new Date(2026, 0, 1), 10, Category.SUPPLIES, true));
    const summary = new ReceiptSummary(book);
    expect(summary.totalForCategory(Category.SUPPLIES)).toBeCloseTo(10);
    book.removeReceipt(id);
    expect(summary.totalForCategory(Category.SUPPLIES)).toBe(0);
    expect(summary.totalTaxRelated()).toBe(0);
  });
});
