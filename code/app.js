/**
 * The ReceiptReady web application.
 * Route handlers only call the tested modules and render a view; the rules
 * live in receipt.js, receipt_book.js, receipt_form.js, and receipt_rows.js.
 *
 * Listens on the port in the PORT environment variable, or 8080 if it is not set.
 *
 * AI assistance: drafted with Cursor (Claude); reviewed by Bernard Bawak.
 */
const path = require('path');
const express = require('express');
const ReceiptBook = require('./receipt_book');
const { toRows } = require('./receipt_rows');
const { buildSummary } = require('./summary_page');
const {
  categoryOptions,
  emptyFormValues,
  valuesFromFields,
  receiptFromForm,
  valuesFromReceipt,
  applyFormToReceipt
} = require('./receipt_form');

/**
 * Builds the page model for the add form.
 *
 * @param {object} values the values to show in the form fields
 * @param {string|null} error the message to show, or null for none
 * @returns {object} the model for views/receipts/form.ejs
 */
function addFormModel(values, error) {
  return {
    title: 'Add receipt',
    action: '/receipts',
    submitLabel: 'Add receipt',
    values: values,
    error: error,
    categories: categoryOptions()
  };
}

/**
 * Builds the page model for the edit form.
 *
 * @param {number} id the id of the receipt being edited
 * @param {object} values the values to show in the form fields
 * @param {string|null} error the message to show, or null for none
 * @returns {object} the model for views/receipts/form.ejs
 */
function editFormModel(id, values, error) {
  return {
    title: 'Edit receipt',
    action: '/receipts/' + id + '/edit',
    submitLabel: 'Save changes',
    values: values,
    error: error,
    categories: categoryOptions()
  };
}

/**
 * Creates the Express application around a receipt book.
 *
 * @param {ReceiptBook} receiptBook the receipt book the pages show and change
 * @returns {object} the Express application
 */
function createApp(receiptBook) {
  const app = express();
  app.set('view engine', 'ejs');
  app.set('views', path.join(__dirname, 'views'));
  app.use(express.urlencoded({ extended: false }));

  app.get('/', (request, response) => {
    response.redirect('/receipts');
  });

  app.get('/receipts', (request, response) => {
    response.render('receipts/list', { title: 'Receipts', rows: toRows(receiptBook) });
  });

  app.get('/receipts/new', (request, response) => {
    response.render('receipts/form', addFormModel(emptyFormValues(), null));
  });

  app.post('/receipts', (request, response) => {
    try {
      receiptBook.addReceipt(receiptFromForm(request.body));
      response.redirect('/receipts');
    } catch (error) {
      response.status(400).render('receipts/form',
        addFormModel(valuesFromFields(request.body), error.message));
    }
  });

  function showNotFound(response) {
    response.status(404).render('not_found', { title: 'Receipt not found' });
  }

  app.get('/receipts/:id/edit', (request, response) => {
    const id = Number(request.params.id);
    const receipt = receiptBook.getReceiptById(id);
    if (receipt === null) {
      showNotFound(response);
      return;
    }
    response.render('receipts/form', editFormModel(id, valuesFromReceipt(receipt), null));
  });

  app.post('/receipts/:id/edit', (request, response) => {
    const id = Number(request.params.id);
    const receipt = receiptBook.getReceiptById(id);
    if (receipt === null) {
      showNotFound(response);
      return;
    }
    try {
      applyFormToReceipt(receipt, request.body);
      response.redirect('/receipts');
    } catch (error) {
      response.status(400).render('receipts/form',
        editFormModel(id, valuesFromFields(request.body), error.message));
    }
  });

  app.post('/receipts/:id/delete', (request, response) => {
    if (!receiptBook.removeReceipt(Number(request.params.id))) {
      showNotFound(response);
      return;
    }
    response.redirect('/receipts');
  });

  app.get('/summary', (request, response) => {
    const start = request.query.start || '';
    const end = request.query.end || '';
    response.render('summary', {
      title: 'Summary',
      summary: buildSummary(receiptBook, start, end),
      start: start,
      end: end
    });
  });

  return app;
}

module.exports = createApp;

if (require.main === module) {
  const port = process.env.PORT || 8080;
  createApp(new ReceiptBook()).listen(port, () => {
    console.log('ReceiptReady listening on port ' + port);
  });
}
