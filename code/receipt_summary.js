/**
 * Calculates spending totals from the receipt entries in a receipt book.
 * Ported from the Project 1 ReceiptSummary class, with the same rules and messages.
 *
 * AI assistance: drafted with Cursor (Claude); reviewed by Bernard Bawak.
 */
const Category = require('./category');
const Receipt = require('./receipt');
const ReceiptBook = require('./receipt_book');

/**
 * @param {*} value the value to check
 * @returns {boolean} true if the value is a valid Date
 */
function isValidDate(value) {
  return value instanceof Date && !Number.isNaN(value.getTime());
}

/**
 * Turns a date into a whole-day number (for example 20261120), so the time
 * of day is ignored when comparing dates.
 *
 * @param {Date} date a valid Date
 * @returns {number} the day as a number, year then month then day
 */
function dayNumber(date) {
  return date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate();
}

class ReceiptSummary {
  /**
   * Creates a summary for the given receipt book. Totals always reflect the
   * current contents of the book.
   *
   * @precondition receiptBook is a ReceiptBook
   * @postcondition none
   *
   * @param {ReceiptBook} receiptBook the receipt book to summarize
   * @throws {Error} if the receipt book is missing
   */
  constructor(receiptBook) {
    if (!(receiptBook instanceof ReceiptBook)) {
      throw new Error(ReceiptSummary.RECEIPT_BOOK_REQUIRED);
    }
    this.receiptBook = receiptBook;
  }

  /**
   * Adds up the amounts spent in one category.
   *
   * @precondition category is a Category
   * @param {Category} category the category to total
   * @returns {number} the sum of the amounts of receipts in the category
   * @throws {Error} if the category is missing
   */
  totalForCategory(category) {
    if (!(category instanceof Category)) {
      throw new Error(Receipt.CATEGORY_REQUIRED);
    }
    return this.sumWhere((receipt) => receipt.getCategory() === category);
  }

  /**
   * Adds up the amounts of receipts dated from start through end. Both days
   * are included, and the time of day is ignored.
   *
   * @precondition start and end are valid Dates && start is not after end
   * @param {Date} start the first day of the range
   * @param {Date} end the last day of the range
   * @returns {number} the sum of the amounts of receipts in the range
   * @throws {Error} if a date is missing or start is after end
   */
  totalBetween(start, end) {
    if (!isValidDate(start)) {
      throw new Error(ReceiptSummary.START_DATE_REQUIRED);
    }
    if (!isValidDate(end)) {
      throw new Error(ReceiptSummary.END_DATE_REQUIRED);
    }
    const startDay = dayNumber(start);
    const endDay = dayNumber(end);
    if (startDay > endDay) {
      throw new Error(ReceiptSummary.START_AFTER_END);
    }
    return this.sumWhere((receipt) => {
      const day = dayNumber(receipt.getDate());
      return day >= startDay && day <= endDay;
    });
  }

  /**
   * Adds up the amounts of all tax-related receipts.
   *
   * @returns {number} the sum of the amounts of tax-related receipts
   */
  totalTaxRelated() {
    return this.sumWhere((receipt) => receipt.isTaxRelated());
  }

  /**
   * Adds up the amounts of the receipts that match a test.
   *
   * @param {function(Receipt): boolean} matches the test each receipt is checked against
   * @returns {number} the sum of the matching amounts
   */
  sumWhere(matches) {
    let total = 0;
    for (const entry of this.receiptBook.getReceipts()) {
      if (matches(entry.receipt)) {
        total += entry.receipt.getAmount();
      }
    }
    return total;
  }
}

ReceiptSummary.RECEIPT_BOOK_REQUIRED = 'Receipt book is required.';
ReceiptSummary.START_DATE_REQUIRED = 'Start date is required.';
ReceiptSummary.END_DATE_REQUIRED = 'End date is required.';
ReceiptSummary.START_AFTER_END = 'Start date must not be after the end date.';

module.exports = ReceiptSummary;
