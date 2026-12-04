/**
 * A single purchase recorded from a receipt.
 * Ported from the Project 1 Receipt class, with the same rules and messages.
 *
 * AI assistance: drafted with Cursor (Claude); reviewed by Bernard Bawak.
 */
const Category = require('./category');

class Receipt {
  /**
   * Creates a receipt entry with the given details.
   *
   * @precondition vendor is non-blank text && date is a valid Date &&
   *               amount is a finite number >= 0 && category is a Category
   * @postcondition each getter returns the value given (vendor is trimmed)
   *
   * @param {string}   vendor     the store or business the purchase was made from
   * @param {Date}     date       the date of the purchase
   * @param {number}   amount     the total amount paid
   * @param {Category} category   the spending category
   * @param {boolean}  taxRelated true if the purchase is a tax-related business cost
   */
  constructor(vendor, date, amount, category, taxRelated) {
    this.setVendor(vendor);
    this.setDate(date);
    this.setAmount(amount);
    this.setCategory(category);
    this.setTaxRelated(taxRelated);
  }

  /**
   * Converts text typed by the user into an amount. A leading "$" and
   * surrounding whitespace are allowed.
   *
   * @param {string} text the amount as typed, for example "45.20" or "$45.20"
   * @returns {number} the amount the text represents
   * @throws {Error} if the text is blank, not a number, or negative
   */
  static parseAmount(text) {
    if (typeof text !== 'string' || text.trim() === '') {
      throw new Error(Receipt.AMOUNT_REQUIRED);
    }
    let digits = text.trim();
    if (digits.startsWith('$')) {
      digits = digits.substring(1);
    }
    if (!/^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(digits)) {
      throw new Error(Receipt.AMOUNT_NOT_A_NUMBER);
    }
    const amount = Number(digits);
    Receipt.checkAmount(amount);
    return amount;
  }

  /**
   * Formats an amount for display, for example 45.2 becomes "$45.20".
   *
   * @param {number} amount the amount of money
   * @returns {string} the amount with a dollar sign and two decimal places
   */
  static formatAmount(amount) {
    return '$' + amount.toFixed(2);
  }

  /**
   * Checks that an amount is a finite number that is not negative.
   *
   * @param {number} amount the amount to check
   * @throws {Error} if the amount is not a finite number or is negative
   */
  static checkAmount(amount) {
    if (typeof amount !== 'number' || !Number.isFinite(amount)) {
      throw new Error(Receipt.AMOUNT_NOT_A_NUMBER);
    }
    if (amount < 0) {
      throw new Error(Receipt.AMOUNT_NEGATIVE);
    }
  }

  /** @returns {string} the vendor */
  getVendor() {
    return this.vendor;
  }

  /**
   * @param {string} vendor the new vendor; must not be blank
   * @throws {Error} if the vendor is missing or blank
   */
  setVendor(vendor) {
    if (typeof vendor !== 'string' || vendor.trim() === '') {
      throw new Error(Receipt.VENDOR_REQUIRED);
    }
    this.vendor = vendor.trim();
  }

  /** @returns {Date} the purchase date */
  getDate() {
    return this.date;
  }

  /** @returns {string} the purchase date formatted as MM/dd/yyyy */
  getFormattedDate() {
    const month = String(this.date.getMonth() + 1).padStart(2, '0');
    const day = String(this.date.getDate()).padStart(2, '0');
    return month + '/' + day + '/' + this.date.getFullYear();
  }

  /**
   * @param {Date} date the new purchase date; must be a valid Date
   * @throws {Error} if the date is missing or invalid
   */
  setDate(date) {
    if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
      throw new Error(Receipt.DATE_REQUIRED);
    }
    this.date = date;
  }

  /** @returns {number} the amount paid */
  getAmount() {
    return this.amount;
  }

  /** @returns {string} the amount paid formatted like "$45.20" */
  getFormattedAmount() {
    return Receipt.formatAmount(this.amount);
  }

  /**
   * @param {number} amount the new amount; must be finite and not negative
   * @throws {Error} if the amount is not a number or is negative
   */
  setAmount(amount) {
    Receipt.checkAmount(amount);
    this.amount = amount;
  }

  /** @returns {Category} the spending category */
  getCategory() {
    return this.category;
  }

  /**
   * @param {Category} category the new category; must be a Category
   * @throws {Error} if the category is missing
   */
  setCategory(category) {
    if (!(category instanceof Category)) {
      throw new Error(Receipt.CATEGORY_REQUIRED);
    }
    this.category = category;
  }

  /** @returns {boolean} true if the purchase is tax-related */
  isTaxRelated() {
    return this.taxRelated;
  }

  /** @param {boolean} taxRelated true if the purchase is tax-related */
  setTaxRelated(taxRelated) {
    this.taxRelated = Boolean(taxRelated);
  }
}

Receipt.VENDOR_REQUIRED = 'Vendor is required.';
Receipt.DATE_REQUIRED = 'Date is required.';
Receipt.AMOUNT_REQUIRED = 'Amount is required.';
Receipt.AMOUNT_NOT_A_NUMBER = 'Amount must be a number.';
Receipt.AMOUNT_NEGATIVE = 'Amount must not be negative.';
Receipt.CATEGORY_REQUIRED = 'Category is required.';

module.exports = Receipt;
