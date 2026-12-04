/**
 * Keeps the receipt entries recorded by the owner, in memory.
 * Ported from the Project 1 ReceiptBook class. Each entry gets an id so
 * the web routes can find, edit, and delete it.
 *
 * AI assistance: drafted with Cursor (Claude); reviewed by Bernard Bawak.
 */
const Receipt = require('./receipt');

class ReceiptBook {
  /**
   * Creates an empty receipt book.
   *
   * @precondition none
   * @postcondition size() === 0
   */
  constructor() {
    this.entries = [];
    this.nextId = 1;
  }

  /**
   * Adds a receipt entry and gives it a new id. Ids are never reused.
   *
   * @precondition receipt is a Receipt and is not already in the book
   * @postcondition size() increases by 1 && getReceiptById(id) === receipt
   *
   * @param {Receipt} receipt the receipt entry to add
   * @returns {number} the id assigned to the receipt
   * @throws {Error} if the receipt is missing or already in the book
   */
  addReceipt(receipt) {
    if (!(receipt instanceof Receipt)) {
      throw new Error(ReceiptBook.RECEIPT_REQUIRED);
    }
    if (this.entries.some((entry) => entry.receipt === receipt)) {
      throw new Error(ReceiptBook.RECEIPT_ALREADY_ADDED);
    }
    const id = this.nextId;
    this.nextId += 1;
    this.entries.push({ id: id, receipt: receipt });
    return id;
  }

  /**
   * Finds the receipt with the given id.
   *
   * @param {number} id the id returned by addReceipt
   * @returns {Receipt|null} the receipt, or null if no entry has that id
   */
  getReceiptById(id) {
    const entry = this.entries.find((candidate) => candidate.id === id);
    return entry ? entry.receipt : null;
  }

  /**
   * Removes the receipt with the given id.
   *
   * @param {number} id the id of the receipt to remove
   * @returns {boolean} true if a receipt was removed, false if no entry has that id
   */
  removeReceipt(id) {
    const index = this.entries.findIndex((candidate) => candidate.id === id);
    if (index === -1) {
      return false;
    }
    this.entries.splice(index, 1);
    return true;
  }

  /**
   * Lists the entries in the order they were added. The returned array is a
   * copy; use addReceipt and removeReceipt to change the book.
   *
   * @returns {Array<{id: number, receipt: Receipt}>} the entries with their ids
   */
  getReceipts() {
    return this.entries.map((entry) => ({ id: entry.id, receipt: entry.receipt }));
  }

  /**
   * @returns {number} the number of receipt entries in the book
   */
  size() {
    return this.entries.length;
  }
}

ReceiptBook.RECEIPT_REQUIRED = 'Receipt is required.';
ReceiptBook.RECEIPT_ALREADY_ADDED = 'Receipt is already in the receipt book.';

module.exports = ReceiptBook;
