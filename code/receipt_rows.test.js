/**
 * Tests for the list page rows.
 *
 * AI assistance: drafted with Cursor (Claude); reviewed by Bernard Bawak.
 */
const Category = require('./category');
const Receipt = require('./receipt');
const ReceiptBook = require('./receipt_book');
const { toRows } = require('./receipt_rows');

describe('toRows', () => {
  test('returns no rows for an empty book', () => {
    expect(toRows(new ReceiptBook())).toEqual([]);
  });

  test('formats each receipt for display, in the order added', () => {
    const book = new ReceiptBook();
    book.addReceipt(new Receipt('Staples', new Date(2026, 10, 3), 45.2, Category.SUPPLIES, true));
    book.addReceipt(new Receipt('Cafe', new Date(2026, 0, 5), 8, Category.MEALS, false));
    expect(toRows(book)).toEqual([
      { id: 1, vendor: 'Staples', date: '11/03/2026', amount: '$45.20', category: 'Supplies', taxRelated: 'Yes' },
      { id: 2, vendor: 'Cafe', date: '01/05/2026', amount: '$8.00', category: 'Meals', taxRelated: 'No' }
    ]);
  });

  test('does not change the book', () => {
    const book = new ReceiptBook();
    book.addReceipt(new Receipt('Staples', new Date(2026, 10, 3), 1, Category.SUPPLIES, false));
    toRows(book);
    expect(book.size()).toBe(1);
  });
});
