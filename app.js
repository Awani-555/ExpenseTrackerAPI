const express = require('express');
const cors = require('cors');
const morgan = require('morgan'); 

//Initiaize Routes
const authRoutes = require('./routes/authRoutes');
const expenseRoutes = require('./routes/expenseRoutes');

const app=express();


///Middleware
app.use(cors());
app.use(morgan('dev')); 
app.use(express.json());

//Use Routes
app.use('/api/auth', authRoutes);
app.use('/api/expenses', expenseRoutes);

app.get('/', (req, res) => {
  res.send(' Expense Tracker API');
});


module.exports = app;
