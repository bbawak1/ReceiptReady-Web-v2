/**
 * Builds everything the summary page shows: a total per category, the
 * tax-related total, and the total for an optional date range.
 *
 * AI assistance: drafted with Cursor (Claude); reviewed by Bernard Bawak.
 */
const Category = require('./category');
const Receipt = require('./receipt');
const ReceiptSummary = require('./receipt_summary');
const { parseDate } = require('./receipt_form');

/**
 * Checks whether the user typed anything in a form field.
 *
 * @param {*} text the submitted text
 * @returns {boolean} true if the text is not blank
 */
function isFilled(text) {
  return typeof text === 'string' && text.trim() !== '';
}

/**
 * Totals the receipts between two typed dates. Never throws; a problem with
 * the dates comes back as an error message.
 *
 * @param {ReceiptSummary} summary the summary to total from
 * @param {string} startText the first day, as yyyy-mm-dd
 * @param {string} endText the last day, as yyyy-mm-dd
 * @returns {{range: ({start: string, end: string, total: string}|null), error: (string|null)}}
 *          the range total, or an error message
 */
function totalForRange(summary, startText, endText) {
  if (!isFilled(startText) && !isFilled(endText)) {
    return { range: null, error: null };
  }
  try {
    if (!isFilled(startText)) {
      throw new Error(ReceiptSummary.START_DATE_REQUIRED);
    }
    if (!isFilled(endText)) {
      throw new Error(ReceiptSummary.END_DATE_REQUIRED);
    }
    const total = summary.totalBetween(parseDate(startText), parseDate(endText));
    return {
      range: { start: startText, end: endText, total: Receipt.formatAmount(total) },
      error: null
    };
  } catch (error) {
    return { range: null, error: error.message };
  }
}

/**
 * Builds the summary page model for a receipt book.
 *
 * @precondition receiptBook is a ReceiptBook
 * @postcondition the receipt book is not changed
 *
 * @param {ReceiptBook} receiptBook the receipt book to summarize
 * @param {string} [startText] the first day of the range, as yyyy-mm-dd; blank for no range
 * @param {string} [endText] the last day of the range, as yyyy-mm-dd; blank for no range
 * @returns {{categories: Array<{name: string, total: string}>, taxTotal: string,
 *            range: ({start: string, end: string, total: string}|null),
 *            error: (string|null)}} the model for views/summary.ejs
 */
function buildSummary(receiptBook, startText, endText) {
  const summary = new ReceiptSummary(receiptBook);
  const rangeResult = totalForRange(summary, startText, endText);
  return {
    categories: Category.values().map((category) => ({
      name: category.displayName,
      total: Receipt.formatAmount(summary.totalForCategory(category))
    })),
    taxTotal: Receipt.formatAmount(summary.totalTaxRelated()),
    range: rangeResult.range,
    error: rangeResult.error
  };
}

module.exports = { buildSummary };
