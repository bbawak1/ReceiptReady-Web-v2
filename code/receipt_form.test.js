/**
 * Tests for the form helpers that turn web form fields into a Receipt.
 *
 * AI assistance: drafted with Cursor (Claude); reviewed by Bernard Bawak.
 */
const Category = require('./category');
const {
  parseDate,
  formatDateForInput,
  findCategory,
  categoryOptions,
  emptyFormValues,
  valuesFromFields,
  receiptFromForm,
  valuesFromReceipt,
  applyFormToReceipt
} = require('./receipt_form');

function validFields() {
  return {
    vendor: 'Staples',
    date: '2026-11-03',
    amount: '$45.20',
    category: 'SUPPLIES',
    taxRelated: 'on'
  };
}

describe('parseDate', () => {
  test('turns yyyy-mm-dd into a local Date', () => {
    const date = parseDate('2026-11-03');
    expect(date.getFullYear()).toBe(2026);
    expect(date.getMonth()).toBe(10);
    expect(date.getDate()).toBe(3);
  });

  test.each([null, undefined, '', '   '])('rejects blank date %p', (text) => {
    expect(() => parseDate(text)).toThrow('Date is required.');
  });

  test.each(['11/03/2026', '2026-1-3', 'tomorrow'])('rejects badly formatted date %p', (text) => {
    expect(() => parseDate(text)).toThrow('Date must be a valid date (yyyy-mm-dd).');
  });

  test('rejects a day that does not exist', () => {
    expect(() => parseDate('2026-02-31')).toThrow('Date must be a valid date (yyyy-mm-dd).');
    expect(() => parseDate('2026-13-01')).toThrow('Date must be a valid date (yyyy-mm-dd).');
  });
});

describe('formatDateForInput', () => {
  test('pads the month and day', () => {
    expect(formatDateForInput(new Date(2026, 0, 5))).toBe('2026-01-05');
  });

  test('round-trips with parseDate', () => {
    expect(formatDateForInput(parseDate('2026-11-03'))).toBe('2026-11-03');
  });
});

describe('findCategory', () => {
  test('finds a category by constant name', () => {
    expect(findCategory('MEALS')).toBe(Category.MEALS);
  });

  test.each([null, undefined, '', 'meals', 'FOOD'])('rejects %p', (name) => {
    expect(() => findCategory(name)).toThrow('Category is required.');
  });
});

describe('form display values', () => {
  test('categoryOptions lists the six categories', () => {
    const options = categoryOptions();
    expect(options).toHaveLength(6);
    expect(options[0]).toEqual({ name: 'SUPPLIES', displayName: 'Supplies' });
  });

  test('emptyFormValues has blank fields and an unchecked box', () => {
    expect(emptyFormValues()).toEqual({
      vendor: '', date: '', amount: '', category: '', taxRelated: false
    });
  });

  test('valuesFromFields keeps what the user typed', () => {
    expect(valuesFromFields(validFields())).toEqual({
      vendor: 'Staples', date: '2026-11-03', amount: '$45.20', category: 'SUPPLIES', taxRelated: true
    });
  });

  test('valuesFromFields treats a missing checkbox as unchecked', () => {
    const fields = validFields();
    delete fields.taxRelated;
    expect(valuesFromFields(fields).taxRelated).toBe(false);
  });

  test('valuesFromFields copes with no fields at all', () => {
    expect(valuesFromFields(undefined)).toEqual(emptyFormValues());
  });
});

describe('receiptFromForm', () => {
  test('builds a receipt from valid fields', () => {
    const receipt = receiptFromForm(validFields());
    expect(receipt.getVendor()).toBe('Staples');
    expect(receipt.getFormattedDate()).toBe('11/03/2026');
    expect(receipt.getAmount()).toBe(45.2);
    expect(receipt.getCategory()).toBe(Category.SUPPLIES);
    expect(receipt.isTaxRelated()).toBe(true);
  });

  test('tax-related is false when the box is not checked', () => {
    const fields = validFields();
    delete fields.taxRelated;
    expect(receiptFromForm(fields).isTaxRelated()).toBe(false);
  });

  test('rejects a blank vendor', () => {
    expect(() => receiptFromForm({ ...validFields(), vendor: '  ' })).toThrow('Vendor is required.');
  });

  test('rejects a missing date', () => {
    expect(() => receiptFromForm({ ...validFields(), date: '' })).toThrow('Date is required.');
  });

  test('rejects a missing, non-numeric, or negative amount', () => {
    expect(() => receiptFromForm({ ...validFields(), amount: '' })).toThrow('Amount is required.');
    expect(() => receiptFromForm({ ...validFields(), amount: 'abc' })).toThrow('Amount must be a number.');
    expect(() => receiptFromForm({ ...validFields(), amount: '-1' })).toThrow('Amount must not be negative.');
  });

  test('rejects a missing category', () => {
    expect(() => receiptFromForm({ ...validFields(), category: '' })).toThrow('Category is required.');
  });

  test('reports the vendor problem first when several fields are wrong', () => {
    expect(() => receiptFromForm({ vendor: '', date: '', amount: '', category: '' }))
      .toThrow('Vendor is required.');
  });

  test('rejects no fields at all', () => {
    expect(() => receiptFromForm(undefined)).toThrow('Vendor is required.');
  });
});

describe('valuesFromReceipt', () => {
  test('gives the values to pre-fill the edit form', () => {
    expect(valuesFromReceipt(receiptFromForm(validFields()))).toEqual({
      vendor: 'Staples',
      date: '2026-11-03',
      amount: '45.20',
      category: 'SUPPLIES',
      taxRelated: true
    });
  });
});

describe('applyFormToReceipt', () => {
  test('changes every field of the receipt', () => {
    const receipt = receiptFromForm(validFields());
    applyFormToReceipt(receipt, {
      vendor: 'Cafe',
      date: '2026-12-01',
      amount: '8',
      category: 'MEALS'
    });
    expect(receipt.getVendor()).toBe('Cafe');
    expect(receipt.getFormattedDate()).toBe('12/01/2026');
    expect(receipt.getAmount()).toBe(8);
    expect(receipt.getCategory()).toBe(Category.MEALS);
    expect(receipt.isTaxRelated()).toBe(false);
  });

  test('leaves the receipt unchanged when a field is not valid', () => {
    const receipt = receiptFromForm(validFields());
    expect(() => applyFormToReceipt(receipt, { ...validFields(), vendor: 'Cafe', amount: '-3' }))
      .toThrow('Amount must not be negative.');
    expect(receipt.getVendor()).toBe('Staples');
    expect(receipt.getAmount()).toBe(45.2);
  });
});
