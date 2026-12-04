/**
 * Turns the receipts in a receipt book into rows for the list page.
 *
 * AI assistance: drafted with Cursor (Claude); reviewed by Bernard Bawak.
 */

/**
 * Builds one display row per receipt, in the order the receipts were added.
 *
 * @precondition receiptBook is a ReceiptBook
 * @postcondition the receipt book is not changed
 *
 * @param {ReceiptBook} receiptBook the receipt book to list
 * @returns {Array<{id: number, vendor: string, date: string, amount: string,
 *                  category: string, taxRelated: string}>} the rows to show
 */
function toRows(receiptBook) {
  return receiptBook.getReceipts().map((entry) => ({
    id: entry.id,
    vendor: entry.receipt.getVendor(),
    date: entry.receipt.getFormattedDate(),
    amount: entry.receipt.getFormattedAmount(),
    category: entry.receipt.getCategory().displayName,
    taxRelated: entry.receipt.isTaxRelated() ? 'Yes' : 'No'
  }));
}

module.exports = { toRows };
