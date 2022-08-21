import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import { db, initializeDb } from './database';

const app = express();
const port = process.env.PORT || 3001;

// Middleware
app.use(cors({
	origin: 'http://localhost:3000',
	methods: ['GET', 'POST', 'DELETE', 'OPTIONS'],
	allowedHeaders: ['Content-Type']
}));
app.use(express.json());

// Get all expenses
app.get('/expenses', (_req: Request, res: Response) => {
	const expenses = db.getAllExpenses();
	res.json(expenses);
});

// Add new expense
app.post('/expenses', async (req: Request, res: Response) => {
	try {
		const expenseData = req.body;
		const newExpense = await db.addExpense(expenseData);
		res.status(201).json(newExpense);
	} catch (error) {
		res.status(400).json({ error: 'Invalid expense data' });
	}
});

// Delete expense
app.delete('/expenses/:id', async (req: Request, res: Response) => {
	const deletedId = await db.deleteExpense(req.params.id);
	res.status(200).json(deletedId);
});

// Error handling middleware
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
	console.error(err.stack);
	res.status(500).json({ error: 'Something went wrong!' });
});

async function startServer() {
	try {
		await initializeDb();
		app.listen(port, () => {
			console.log(`Server running at http://localhost:${port}`);
		});
	} catch (error) {
		console.error(error)
		process.exit(1)
	}
}

startServer();
