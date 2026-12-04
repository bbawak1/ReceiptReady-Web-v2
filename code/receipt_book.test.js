/**
 * Tests for the ReceiptBook class.
 *
 * AI assistance: drafted with Cursor (Claude); reviewed by Bernard Bawak.
 */
const Category = require('./category');
const Receipt = require('./receipt');
const ReceiptBook = require('./receipt_book');

function makeReceipt(vendor = 'Staples') {
  return new Receipt(vendor, new Date(2026, 10, 3), 10, Category.SUPPLIES, false);
}

describe('ReceiptBook starts empty', () => {
  test('has no receipts when created', () => {
    const book = new ReceiptBook();
    expect(book.size()).toBe(0);
    expect(book.getReceipts()).toEqual([]);
  });
});

describe('ReceiptBook.addReceipt', () => {
  test('adds a receipt and returns its id', () => {
    const book = new ReceiptBook();
    const receipt = makeReceipt();
    const id = book.addReceipt(receipt);
    expect(book.size()).toBe(1);
    expect(book.getReceiptById(id)).toBe(receipt);
  });

  test('assigns ids 1, 2, 3 in the order receipts are added', () => {
    const book = new ReceiptBook();
    expect(book.addReceipt(makeReceipt('A'))).toBe(1);
    expect(book.addReceipt(makeReceipt('B'))).toBe(2);
    expect(book.addReceipt(makeReceipt('C'))).toBe(3);
  });

  test('rejects null with the Java message', () => {
    const book = new ReceiptBook();
    expect(() => book.addReceipt(null)).toThrow('Receipt is required.');
    expect(book.size()).toBe(0);
  });

  test('rejects undefined with the Java message', () => {
    const book = new ReceiptBook();
    expect(() => book.addReceipt(undefined)).toThrow('Receipt is required.');
  });

  test('rejects something that is not a Receipt', () => {
    const book = new ReceiptBook();
    expect(() => book.addReceipt({ vendor: 'Staples' })).toThrow('Receipt is required.');
  });

  test('rejects the same receipt added twice', () => {
    const book = new ReceiptBook();
    const receipt = makeReceipt();
    book.addReceipt(receipt);
    expect(() => book.addReceipt(receipt)).toThrow('Receipt is already in the receipt book.');
    expect(book.size()).toBe(1);
  });

  test('allows two different receipts with the same details', () => {
    const book = new ReceiptBook();
    book.addReceipt(makeReceipt());
    book.addReceipt(makeReceipt());
    expect(book.size()).toBe(2);
  });
});

describe('ReceiptBook.getReceipts', () => {
  test('lists entries in the order they were added, with ids', () => {
    const book = new ReceiptBook();
    const first = makeReceipt('First');
    const second = makeReceipt('Second');
    book.addReceipt(first);
    book.addReceipt(second);
    expect(book.getReceipts()).toEqual([
      { id: 1, receipt: first },
      { id: 2, receipt: second }
    ]);
  });

  test('returns a copy, so changing it does not change the book', () => {
    const book = new ReceiptBook();
    book.addReceipt(makeReceipt());
    book.getReceipts().pop();
    expect(book.size()).toBe(1);
  });
});

describe('ReceiptBook.getReceiptById', () => {
  test('returns null for an id that is not in the book', () => {
    const book = new ReceiptBook();
    book.addReceipt(makeReceipt());
    expect(book.getReceiptById(99)).toBeNull();
  });
});

describe('ReceiptBook.removeReceipt', () => {
  test('removes the receipt and returns true', () => {
    const book = new ReceiptBook();
    const id = book.addReceipt(makeReceipt());
    expect(book.removeReceipt(id)).toBe(true);
    expect(book.size()).toBe(0);
    expect(book.getReceiptById(id)).toBeNull();
  });

  test('returns false for an id that is not in the book', () => {
    const book = new ReceiptBook();
    book.addReceipt(makeReceipt());
    expect(book.removeReceipt(99)).toBe(false);
    expect(book.size()).toBe(1);
  });

  test('does not reuse the id of a removed receipt', () => {
    const book = new ReceiptBook();
    const removedId = book.addReceipt(makeReceipt('Old'));
    book.removeReceipt(removedId);
    const newId = book.addReceipt(makeReceipt('New'));
    expect(newId).not.toBe(removedId);
  });
});
