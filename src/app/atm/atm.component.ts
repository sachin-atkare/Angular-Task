import { Component, OnInit } from '@angular/core';
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';

/**
 * Interface representing a single transaction entry
 */
export interface Transaction {
  id: number;
  date: Date;
  description: string;
  amount: number;
  type: 'deposit' | 'withdrawal';
}

/**
 * ATM Machine Component
 * Provides a banking dashboard UI with:
 * - Current balance display
 * - Toggle between Deposit and Credit (withdrawal) modes
 * - Amount input + submit to process a transaction
 * - Recent transaction history table
 */
@Component({
  selector: 'app-atm',
  standalone: true,
  imports: [CommonModule, FormsModule, CurrencyPipe, DatePipe],
  templateUrl: './atm.component.html',
  styleUrl: './atm.component.css'
})
export class AtmComponent implements OnInit {

  /** Current account balance */
  balance: number = 1200.00;

  /** Amount entered by the user */
  amountInput: string = '';

  /**
   * Mode toggle: false = Deposit, true = Credit (withdrawal)
   */
  isCreditMode: boolean = false;

  /** Current date (used in the header timestamp) */
  today: Date = new Date();

  /** Feedback/status message shown to the user */
  statusMessage: string = 'Welcome, User.\nPlease select a transaction.';

  /** Status type for styling (success / error / info) */
  statusType: 'success' | 'error' | 'info' = 'info';

  /** List of recent transactions (pre-seeded with dummy data) */
  transactions: Transaction[] = [];

  ngOnInit(): void {
    // Seed with dummy historical transactions
    this.transactions = [
      {
        id: 1,
        date: new Date('2023-10-24'),
        description: 'Deposit',
        amount: 600.00,
        type: 'deposit'
      },
      {
        id: 2,
        date: new Date('2023-10-24'),
        description: 'Deposit',
        amount: 500.00,
        type: 'deposit'
      },
      {
        id: 3,
        date: new Date('2023-10-25'),
        description: 'Withdrawal',
        amount: 100.00,
        type: 'withdrawal'
      },
      {
        id: 4,
        date: new Date('2023-10-25'),
        description: 'Withdrawal',
        amount: 100.00,
        type: 'withdrawal'
      }
    ];
  }

  /**
   * Returns the current transaction mode label
   */
  get modeLabel(): string {
    return this.isCreditMode ? 'Credit (Withdrawal)' : 'Deposit';
  }

  /**
   * Toggles between Deposit and Credit mode
   */
  toggleMode(): void {
    this.isCreditMode = !this.isCreditMode;
    this.statusMessage = `Mode switched to ${this.modeLabel}. Please enter amount.`;
    this.statusType = 'info';
  }

  /**
   * Submits the transaction (deposit or withdrawal).
   * Validates input before processing.
   */
  submitTransaction(): void {
    const amount = parseFloat(this.amountInput);

    // Validation: check for valid positive number
    if (!this.amountInput || isNaN(amount) || amount <= 0) {
      this.statusMessage = 'Please enter a valid positive amount.';
      this.statusType = 'error';
      return;
    }

    if (this.isCreditMode) {
      // Withdrawal mode: check sufficient funds
      if (amount > this.balance) {
        this.statusMessage = 'Insufficient funds. Please enter a smaller amount.';
        this.statusType = 'error';
        return;
      }
      this.balance -= amount;
      this.addTransaction('Withdrawal', amount, 'withdrawal');
      this.statusMessage = `Withdrawal of ${this.formatCurrency(amount)} successful.`;
      this.statusType = 'success';
    } else {
      // Deposit mode
      this.balance += amount;
      this.addTransaction('Deposit', amount, 'deposit');
      this.statusMessage = `Deposit of ${this.formatCurrency(amount)} successful.`;
      this.statusType = 'success';
    }

    // Clear input after transaction
    this.amountInput = '';
  }

  /**
   * Adds a new transaction to the top of the history list
   */
  private addTransaction(description: string, amount: number, type: 'deposit' | 'withdrawal'): void {
    const newTransaction: Transaction = {
      id: this.transactions.length + 1,
      date: new Date(),
      description,
      amount,
      type
    };
    // Prepend so newest appears first
    this.transactions = [newTransaction, ...this.transactions];
  }

  /**
   * TrackBy function for *ngFor — improves rendering performance
   */
  trackById(_index: number, item: Transaction): number {
    return item.id;
  }

  /**
   * Utility: formats a number as USD currency string
   */
  private formatCurrency(value: number): string {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value);
  }
}
