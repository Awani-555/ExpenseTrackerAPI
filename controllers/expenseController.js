const Expense = require('../models/Expense');

// @desc    Create a new expense
// @route   POST /api/expenses
// @access  Private
exports.createExpense = async (req, res) => {
  try {
    // Destructure data from request body
    const { amount, description, category, date } = req.body;

    // Basic validation to ensure required fields are present
    if (!amount || !description || !category) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    // Create the expense document in MongoDB
    const expense = await Expense.create({
      user: req.user._id,             // Set the expense owner to the logged-in user
      amount,
      description,
      category,
      date: date || new Date(),       // Use provided date, or default to current date
    });

    // Return the created expense
    res.status(201).json(expense);
  } catch (err) {
    // Catch unexpected server/database errors
    res.status(500).json({ message: 'Failed to create expense' });
  }
};

// @desc    Get all expenses (with optional date filters)
// @route   GET /api/expenses
// @access  Private
exports.getExpenses = async (req, res) => {
  try {
    const { filter, startDate, endDate,category } = req.query;

    // Build base query: fetch only expenses of the logged-in user
    const query = { user: req.user._id };

    const now = new Date();
    let fromDate;

    // Apply date filters based on query string
    switch (filter) {
      case 'week':
        fromDate = new Date(now.setDate(now.getDate() - 7));
        query.date = { $gte: fromDate };
        break;
      case 'month':
        fromDate = new Date(now.setMonth(now.getMonth() - 1));
        query.date = { $gte: fromDate };
        break;
      case '3months':
        fromDate = new Date(now.setMonth(now.getMonth() - 3));
        query.date = { $gte: fromDate };
        break;
      case 'custom':
        // If both startDate and endDate are provided, use them
        if (startDate && endDate) {
          query.date = {
            $gte: new Date(startDate),
            $lte: new Date(endDate),
          };
        }
        break;
    }
      if (category) {
      query.category = category;
    }

    // Fetch expenses from DB, most recent first
    const expenses = await Expense.find(query).sort({ date: -1 });

    // Return expenses
    res.json(expenses);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch expenses' });
  }
};

// @desc    Update a specific expense
// @route   PUT /api/expenses/:id
// @access  Private
exports.updateExpense = async (req, res) => {
  try {
    // Find the expense that belongs to the current user
    const expense = await Expense.findOne({ _id: req.params.id, user: req.user._id });

    // If no such expense found, return error
    if (!expense) {
      return res.status(404).json({ message: 'Expense not found' });
    }

    // Destructure updated fields from body
    const { amount, description, category, date } = req.body;

    // Update only provided fields (optional updates)
    if (amount !== undefined) expense.amount = amount;
    if (description !== undefined) expense.description = description;
    if (category !== undefined) expense.category = category;
    if (date !== undefined) expense.date = date;

    // Save changes to DB
    const updated = await expense.save();

    // Return updated expense
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: 'Failed to update expense' });
  }
};

// @desc    Delete a specific expense
// @route   DELETE /api/expenses/:id
// @access  Private
exports.deleteExpense = async (req, res) => {
  try {
    // Find and delete the expense owned by the current user
    const expense = await Expense.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });

    // If no expense found to delete, send 404
    if (!expense) {
      return res.status(404).json({ message: 'Expense not found' });
    }

    // Return success message
    res.json({ message: 'Expense deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete expense' });
  }
};
