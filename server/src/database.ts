// src/database.ts
import { Pool } from 'pg';
import { v4 as uuidv4 } from 'uuid';

export interface Expense {
	id: string;
	amount: number;
	category: string;
	description?: string;
	created_at: Date;
}

// Connection configuration - should be moved to environment variables
console.log(`PGUSER: ${process.env.POSTRES_USER}`)
const pool = new Pool({
	user: process.env.POSTGRES_USER,
	host: process.env.POSTGRES_HOST,
	database: process.env.POSTGRES_DB,
	password: process.env.POSTGRES_PASSWORD,
	port: 5432,
});

// SQL for table creation
const CREATE_TABLE_SQL = `
    CREATE TABLE IF NOT EXISTS expenses (
        id UUID PRIMARY KEY,
        amount DECIMAL(10,2) NOT NULL,
        category VARCHAR(100) NOT NULL,
        description TEXT,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    );
`;

// Initialize database
export async function initializeDb() {
	try {
		await pool.query(CREATE_TABLE_SQL);
		console.log('Database initialized successfully');
	} catch (error) {
		console.error('Failed to initialize database:', error);
		throw error;
	}
}

export const db = {
	async addExpense(expenseData: Omit<Expense, 'id' | 'created_at'>): Promise<Expense> {
		const client = await pool.connect();
		try {
			const id = uuidv4();
			const result = await client.query(
				`INSERT INTO expenses (id, amount, category, description)
                 VALUES ($1, $2, $3, $4)
                 RETURNING *`,
				[id, expenseData.amount, expenseData.category, expenseData.description]
			);
			return result.rows[0];
		} catch (error) {
			console.error('Error adding expense:', error);
			throw new Error('Failed to add expense');
		} finally {
			client.release();
		}
	},

	async getAllExpenses(): Promise<Expense[]> {
		const client = await pool.connect();
		try {
			const result = await client.query('SELECT * FROM expenses ORDER BY created_at DESC');
			return result.rows;
		} catch (error) {
			console.error('Error getting expenses:', error);
			throw new Error('Failed to get expenses');
		} finally {
			client.release();
		}
	},

	async deleteExpense(id: string): Promise<boolean> {
		const client = await pool.connect();
		try {
			const result = await client.query(
				'DELETE FROM expenses WHERE id = $1 RETURNING id',
				[id]
			);
			return result.rows[0];
		} catch (error) {
			console.error('Error deleting expense:', error);
			throw new Error('Failed to delete expense');
		} finally {
			client.release();
		}
	}
};
