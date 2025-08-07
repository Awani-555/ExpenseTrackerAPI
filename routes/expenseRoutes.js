const express = require('express');
const router = express.Router();
const expenseController = require('../controllers/expenseController');
const protect = require('../middleware/authMiddleware');

// Create a new expense
// POST /api/expenses
router.post('/', protect, expenseController.createExpense);

// Get expenses (with optional filters)
// GET /api/expenses?filter=week|month|3months|custom&startDate=YYYY-MM-DD&endDate=YYYY-MM-DD
router.get('/', protect, expenseController.getExpenses);

// Update an expense
// PUT /api/expenses/:id
router.put('/:id', protect, expenseController.updateExpense);

// Delete an expense
// DELETE /api/expenses/:id
router.delete('/:id', protect, expenseController.deleteExpense);

module.exports = router;
