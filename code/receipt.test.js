/**
 * Tests for the Category list and the Receipt class.
 *
 * AI assistance: drafted with Cursor (Claude); reviewed by Bernard Bawak.
 */
const Category = require('./category');
const Receipt = require('./receipt');

const VALID_DATE = new Date(2026, 10, 3);

describe('Category', () => {
  test('has the six Project 1 categories with display names', () => {
    expect(Category.SUPPLIES.displayName).toBe('Supplies');
    expect(Category.MEALS.displayName).toBe('Meals');
    expect(Category.TRAVEL.displayName).toBe('Travel');
    expect(Category.UTILITIES.displayName).toBe('Utilities');
    expect(Category.EQUIPMENT.displayName).toBe('Equipment');
    expect(Category.OTHER.displayName).toBe('Other');
  });

  test('values lists all six categories', () => {
    expect(Category.values()).toHaveLength(6);
  });

  test('toString returns the display name', () => {
    expect(String(Category.MEALS)).toBe('Meals');
  });
});

describe('Receipt construction', () => {
  test('creates a receipt with valid details', () => {
    const receipt = new Receipt('Staples', VALID_DATE, 45.2, Category.SUPPLIES, true);
    expect(receipt.getVendor()).toBe('Staples');
    expect(receipt.getDate()).toBe(VALID_DATE);
    expect(receipt.getAmount()).toBe(45.2);
    expect(receipt.getCategory()).toBe(Category.SUPPLIES);
    expect(receipt.isTaxRelated()).toBe(true);
  });

  test('trims whitespace around the vendor', () => {
    const receipt = new Receipt('  Staples  ', VALID_DATE, 1, Category.SUPPLIES, false);
    expect(receipt.getVendor()).toBe('Staples');
  });

  test('accepts an amount of zero', () => {
    const receipt = new Receipt('Staples', VALID_DATE, 0, Category.SUPPLIES, false);
    expect(receipt.getAmount()).toBe(0);
  });
});

describe('Receipt vendor rule', () => {
  test.each([null, undefined, '', '   '])('rejects vendor %p', (vendor) => {
    expect(() => new Receipt(vendor, VALID_DATE, 5, Category.MEALS, false))
      .toThrow(Receipt.VENDOR_REQUIRED);
  });

  test('rejects a blank vendor on setVendor', () => {
    const receipt = new Receipt('Staples', VALID_DATE, 5, Category.MEALS, false);
    expect(() => receipt.setVendor(' ')).toThrow('Vendor is required.');
    expect(receipt.getVendor()).toBe('Staples');
  });
});

describe('Receipt date rule', () => {
  test.each([null, undefined])('rejects date %p', (date) => {
    expect(() => new Receipt('Staples', date, 5, Category.MEALS, false))
      .toThrow(Receipt.DATE_REQUIRED);
  });

  test('rejects an invalid date', () => {
    expect(() => new Receipt('Staples', new Date('not a date'), 5, Category.MEALS, false))
      .toThrow('Date is required.');
  });

  test('formats the date as MM/dd/yyyy', () => {
    const receipt = new Receipt('Staples', new Date(2026, 0, 5), 5, Category.MEALS, false);
    expect(receipt.getFormattedDate()).toBe('01/05/2026');
  });
});

describe('Receipt amount rule', () => {
  test('rejects a negative amount', () => {
    expect(() => new Receipt('Staples', VALID_DATE, -0.01, Category.MEALS, false))
      .toThrow(Receipt.AMOUNT_NEGATIVE);
  });

  test.each([NaN, Infinity, -Infinity, 'abc', null, undefined])(
    'rejects non-numeric amount %p', (amount) => {
      expect(() => new Receipt('Staples', VALID_DATE, amount, Category.MEALS, false))
        .toThrow('Amount must be a number.');
    });

  test('setAmount rejects a negative amount and keeps the old value', () => {
    const receipt = new Receipt('Staples', VALID_DATE, 5, Category.MEALS, false);
    expect(() => receipt.setAmount(-1)).toThrow('Amount must not be negative.');
    expect(receipt.getAmount()).toBe(5);
  });
});

describe('Receipt category rule', () => {
  test.each([null, undefined])('rejects category %p', (category) => {
    expect(() => new Receipt('Staples', VALID_DATE, 5, category, false))
      .toThrow(Receipt.CATEGORY_REQUIRED);
  });

  test('rejects something that is not a Category', () => {
    expect(() => new Receipt('Staples', VALID_DATE, 5, 'Meals', false))
      .toThrow('Category is required.');
  });
});

describe('Receipt.parseAmount', () => {
  test('parses a plain number', () => {
    expect(Receipt.parseAmount('45.20')).toBe(45.2);
  });

  test('accepts a leading dollar sign', () => {
    expect(Receipt.parseAmount('$45.20')).toBe(45.2);
  });

  test('ignores surrounding whitespace', () => {
    expect(Receipt.parseAmount('  $12  ')).toBe(12);
  });

  test.each([null, undefined, '', '   '])('rejects blank text %p', (text) => {
    expect(() => Receipt.parseAmount(text)).toThrow('Amount is required.');
  });

  test.each(['abc', '$', '12abc', 'NaN', 'Infinity'])('rejects non-numeric text %p', (text) => {
    expect(() => Receipt.parseAmount(text)).toThrow('Amount must be a number.');
  });

  test('rejects a negative amount', () => {
    expect(() => Receipt.parseAmount('-5')).toThrow('Amount must not be negative.');
    expect(() => Receipt.parseAmount('$-5')).toThrow('Amount must not be negative.');
  });
});

describe('Receipt.formatAmount', () => {
  test('shows a dollar sign and two decimals', () => {
    expect(Receipt.formatAmount(45.2)).toBe('$45.20');
    expect(Receipt.formatAmount(0)).toBe('$0.00');
    expect(Receipt.formatAmount(1234.5)).toBe('$1234.50');
  });

  test('getFormattedAmount formats the receipt amount', () => {
    const receipt = new Receipt('Staples', VALID_DATE, 45.2, Category.SUPPLIES, false);
    expect(receipt.getFormattedAmount()).toBe('$45.20');
  });
});

describe('Receipt tax-related flag', () => {
  test('can be changed after creation', () => {
    const receipt = new Receipt('Staples', VALID_DATE, 5, Category.MEALS, false);
    receipt.setTaxRelated(true);
    expect(receipt.isTaxRelated()).toBe(true);
  });
});
