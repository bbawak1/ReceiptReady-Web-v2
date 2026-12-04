/**
 * Turns the text fields of a web form into a Receipt, and back again.
 * Route handlers call these helpers so they stay thin.
 *
 * AI assistance: drafted with Cursor (Claude); reviewed by Bernard Bawak.
 */
const Category = require('./category');
const Receipt = require('./receipt');

const DATE_INVALID = 'Date must be a valid date (yyyy-mm-dd).';

/**
 * Converts a date typed as yyyy-mm-dd (the format of an HTML date input)
 * into a Date at local midnight.
 *
 * @precondition none
 * @postcondition none
 *
 * @param {string} text the date text, for example "2026-11-03"
 * @returns {Date} the date
 * @throws {Error} if the text is blank, or is not a real calendar date
 */
function parseDate(text) {
  if (typeof text !== 'string' || text.trim() === '') {
    throw new Error(Receipt.DATE_REQUIRED);
  }
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text.trim());
  if (match === null) {
    throw new Error(DATE_INVALID);
  }
  const year = Number(match[1]);
  const monthIndex = Number(match[2]) - 1;
  const day = Number(match[3]);
  const date = new Date(year, monthIndex, day);
  if (date.getFullYear() !== year || date.getMonth() !== monthIndex || date.getDate() !== day) {
    throw new Error(DATE_INVALID);
  }
  return date;
}

/**
 * Converts a Date into yyyy-mm-dd, the format an HTML date input expects.
 *
 * @param {Date} date a valid Date
 * @returns {string} the date as yyyy-mm-dd
 */
function formatDateForInput(date) {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return date.getFullYear() + '-' + month + '-' + day;
}

/**
 * Finds a category by its constant name, for example "MEALS".
 *
 * @param {string} name the category constant name
 * @returns {Category} the matching category
 * @throws {Error} if no category has that name
 */
function findCategory(name) {
  const category = Category.values().find((candidate) => candidate.name === name);
  if (category === undefined) {
    throw new Error(Receipt.CATEGORY_REQUIRED);
  }
  return category;
}

/**
 * @returns {Array<{name: string, displayName: string}>} the categories for a drop-down list
 */
function categoryOptions() {
  return Category.values().map((category) => ({
    name: category.name,
    displayName: category.displayName
  }));
}

/**
 * @returns {{vendor: string, date: string, amount: string, category: string, taxRelated: boolean}}
 *          the values for an empty form
 */
function emptyFormValues() {
  return { vendor: '', date: '', amount: '', category: '', taxRelated: false };
}

/**
 * Copies the submitted form fields into values that can be shown on the form again.
 *
 * @param {object} fields the submitted form fields
 * @returns {{vendor: string, date: string, amount: string, category: string, taxRelated: boolean}}
 *          the values to show on the form
 */
function valuesFromFields(fields) {
  const source = fields || {};
  return {
    vendor: source.vendor || '',
    date: source.date || '',
    amount: source.amount || '',
    category: source.category || '',
    taxRelated: source.taxRelated === 'on'
  };
}

/**
 * Builds a Receipt from submitted form fields. Fields are checked in the same
 * order as Project 1: vendor, date, amount, then category.
 *
 * @precondition none
 * @postcondition none
 *
 * @param {object} fields the submitted form fields: vendor, date, amount,
 *                        category (a constant name), and taxRelated ("on" when checked)
 * @returns {Receipt} the new receipt
 * @throws {Error} with the message of the first field that is not valid
 */
function receiptFromForm(fields) {
  const source = fields || {};
  if (typeof source.vendor !== 'string' || source.vendor.trim() === '') {
    throw new Error(Receipt.VENDOR_REQUIRED);
  }
  const date = parseDate(source.date);
  const amount = Receipt.parseAmount(source.amount);
  const category = findCategory(source.category);
  return new Receipt(source.vendor, date, amount, category, source.taxRelated === 'on');
}

/**
 * Turns an existing receipt into values to pre-fill the edit form.
 *
 * @param {Receipt} receipt the receipt being edited
 * @returns {{vendor: string, date: string, amount: string, category: string, taxRelated: boolean}}
 *          the values to show on the form
 */
function valuesFromReceipt(receipt) {
  return {
    vendor: receipt.getVendor(),
    date: formatDateForInput(receipt.getDate()),
    amount: receipt.getAmount().toFixed(2),
    category: receipt.getCategory().name,
    taxRelated: receipt.isTaxRelated()
  };
}

/**
 * Changes an existing receipt to match submitted form fields. Every field is
 * checked first, so if any field is not valid the receipt is left unchanged.
 *
 * @precondition receipt is a Receipt
 * @postcondition the receipt matches the fields, or is unchanged if an error is thrown
 *
 * @param {Receipt} receipt the receipt to change
 * @param {object} fields the submitted form fields
 * @throws {Error} with the message of the first field that is not valid
 */
function applyFormToReceipt(receipt, fields) {
  const updated = receiptFromForm(fields);
  receipt.setVendor(updated.getVendor());
  receipt.setDate(updated.getDate());
  receipt.setAmount(updated.getAmount());
  receipt.setCategory(updated.getCategory());
  receipt.setTaxRelated(updated.isTaxRelated());
}

module.exports = {
  parseDate,
  formatDateForInput,
  findCategory,
  categoryOptions,
  emptyFormValues,
  valuesFromFields,
  receiptFromForm,
  valuesFromReceipt,
  applyFormToReceipt
};
