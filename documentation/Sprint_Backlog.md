# ReceiptReady Web: Sprint Backlog

AI assistance: Cursor (Claude) drafted this document from the Product Backlog. Reviewed and edited by Bernard Bawak.

This backlog lists the tasks for the single sprint that builds the MVP. Each feature task is developed on its own branch from `dev` and merged back by pull request.

## Setup tasks

| # | Task | Status |
|---|---|---|
| S1 | Create the repository with documentation | Done |
| S2 | Add product and sprint backlog documents | Done |
| S3 | Create the base Node.js project (`code/`) | To do |
| S4 | Add the CI workflow (`.github/workflows/ci.yml`) | To do |
| S5 | Create the `release` branch and make `dev` the default branch | To do |
| S6 | Turn on branch protection for `dev` and `release` | To do |

## Feature tasks

| # | Branch | Task | User stories covered | Status |
|---|---|---|---|---|
| F1 | `feature/category-and-receipt` | Receipt model with validation, amount parsing, and formatting; category list | Add a receipt entry; assign a category; mark as tax-related | To do |
| F2 | `feature/receipt-book` | Receipt book: add, remove, and list receipts | View my list of receipt entries; delete a receipt entry | To do |
| F3 | `feature/receipt-summary` | Summary calculations: totals by category, by date range, and tax-related | View total per category; view total within a date range; view tax-related total | To do |
| F4 | `feature/list-and-add-pages` | Receipt list page and add page, with routes and views | Add a receipt entry; view my list of receipt entries | To do |
| F5 | `feature/edit-and-delete` | Edit page and delete action | Edit the details of a receipt entry; delete a receipt entry | To do |
| F6 | `feature/summary-page` | Summary page with category totals, date range form, and tax total | View total per category; view total within a date range; view tax-related total | To do |
| F7 | `feature/deploy-azure` | Deployment workflow to Azure App Service | Required by the assignment (not a user story) | To do |

## Definition of done

- Significant logic has tests, and the tests pass locally with `npm test`.
- The CI check passes on the pull request.
- Route handlers only call tested modules.
- Docstrings describe the purpose, parameters, and preconditions.
- AI-assisted commits and docstrings include an `AI assistance:` note.
- The pull request into `dev` is reviewed and merged manually.
