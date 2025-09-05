import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const FinanceContext = createContext();

export const FinanceProvider = ({ children }) => {
  const [transactions, setTransactions] = useState([]);
  const [balance, setBalance] = useState(0);

  useEffect(() => {
    const loadTransactions = async () => {
      try {
        const storedTransactions = await AsyncStorage.getItem('transaction');
        if (storedTransactions) {
          const parsedTransactions = JSON.parse(storedTransactions);
          setTransactions(parsedTransactions);
          calculateBalance(parsedTransactions); 
        }
      } catch (error) {
        console.error('Error loading transactions:', error);
      }
    };
    loadTransactions();
  }, []);
  

  const saveTransactions = async (newTransactions) => {
    try {
      await AsyncStorage.setItem('transaction', JSON.stringify(newTransactions));
      setTransactions(newTransactions);
      calculateBalance(newTransactions);
    } catch (error) {
      console.error('Error saving transactions:', error);
    }
  };

  const calculateBalance = (transactions) => {
    const income = transactions
      .filter(transaction => transaction.type === 'income')
      .reduce((sum, transaction) => sum + transaction.amount, 0);
    const expenses = transactions
      .filter(transaction => transaction.type === 'expense')
      .reduce((sum, transaction) => sum + transaction.amount, 0);
    setBalance(income - expenses);
  };

  const addTransaction = (type, amount, description, selectedDate) => {
    if (!amount || amount <= 0) {
      console.error('Amount must be greater than zero.');
      return;
    }
    const newTransaction = {
      id: Date.now(),
      type,
      amount,
      description,
      date: selectedDate,
    };
    const newTransactions = [...transactions, newTransaction];
    saveTransactions(newTransactions);
  };

  const deleteTransaction = (id) => {
    const newTransactions = transactions.filter(transaction => transaction.id !== id);
    saveTransactions(newTransactions);
  };

  const editTransaction = (id, updatedTransaction) => {
    const newTransactions = transactions.map(transaction =>
      transaction.id === id ? { ...transaction, ...updatedTransaction } : transaction
    );
    saveTransactions(newTransactions);
  };

  return (
    <FinanceContext.Provider
      value={{
        transactions,
        balance,
        addTransaction,
        deleteTransaction,
        editTransaction
      }}
    >
      {children}
    </FinanceContext.Provider>
  );
};

export const useFinance = () => useContext(FinanceContext);
