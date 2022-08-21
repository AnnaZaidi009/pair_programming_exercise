import React, { useEffect, useState } from 'react';

interface Expense {
  id: string;
  amount: number;
  category: string;
  description?: string;
  created_at: string;
}

const ExpenseList = () => {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchExpenses = async () => {
      try {
        const response = await fetch('http://localhost:3001/expenses');
        if (!response.ok) {
          throw new Error('Failed to fetch expenses');
        }
        const data = await response.json();
        setExpenses(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setIsLoading(false);
      }
    };

    fetchExpenses();
  }, []);

  if (isLoading) {
    return <article aria-busy="true">Loading expenses...</article>;
  }

  if (error) {
    return <article><p>Error: {error}</p></article>;
  }

  if (expenses.length === 0) {
    return <article><p>No expenses found. Add some!</p></article>;
  }

  return (
    <>
      <h2>Expenses</h2>
      <table>
        <thead>
          <tr>
            <th scope="col">Amount</th>
            <th scope="col">Category</th>
            <th scope="col">Description</th>
            <th scope="col">Date</th>
          </tr>
        </thead>
        <tbody>
          {expenses.map((expense) => (
            <tr key={expense.id}>
              <td>${expense.amount}</td>
              <td>{expense.category}</td>
              <td>{expense.description || '-'}</td>
              <td>{new Date(expense.created_at).toLocaleDateString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
};

export default ExpenseList;
