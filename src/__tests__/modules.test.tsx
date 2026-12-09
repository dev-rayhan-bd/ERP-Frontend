import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import PoCombineClient from '../app/merchandising/po-combine/PoCombineClient';
import BuyersClient from '../app/merchandising/buyers/BuyersClient';
import CuttingTargetClient from '../app/production/cutting-target/page';
import SewingTargetClient from '../app/production/sewing-target/page';
import FinishingTargetClient from '../app/production/finishing-target/page';

describe('RegardsGarmentsERP - Interactive Modal Forms Unit Tests', () => {
  // Test 1: PO Combine Modal
  test('PO Combine button opens modal and creates combined batch', () => {
    render(<PoCombineClient initialPos={[]} />);

    const openBtn = screen.getByRole('button', { name: /create combined job po/i });
    expect(openBtn).toBeInTheDocument();

    // Click to open modal
    fireEvent.click(openBtn);
    expect(screen.getByText('Create Combined Job PO Batch')).toBeInTheDocument();

    // Select PO checkbox
    const poCheckbox = screen.getByText('PO-2026-00414');
    fireEvent.click(poCheckbox);

    // Submit form
    const submitBtn = screen.getByRole('button', { name: /confirm & combine/i });
    fireEvent.click(submitBtn);

    // Modal should close and new batch appears in table
    expect(screen.queryByText('Create Combined Job PO Batch')).not.toBeInTheDocument();
    expect(screen.getByText('26-AU-0002')).toBeInTheDocument();
  });

  // Test 2: Buyer Setup Modal
  test('Buyer setup modal opens and registers new buyer', () => {
    render(<BuyersClient initialBuyers={[]} />);

    const openBtn = screen.getByRole('button', { name: /add new buyer/i });
    fireEvent.click(openBtn);

    expect(screen.getByRole('heading', { name: 'Add New Buyer' })).toBeInTheDocument();

    // Fill form
    const codeInput = screen.getByPlaceholderText(/e\.g\. METRO ATTIRE, HNM/i);
    const nameInput = screen.getByPlaceholderText(/e\.g\. Inditex/i);

    fireEvent.change(codeInput, { target: { value: 'METRO ATTIRE' } });
    fireEvent.change(nameInput, { target: { value: 'METRO ATTIRE FASHIONS' } });

    const submitBtn = screen.getByRole('button', { name: /save buyer/i });
    fireEvent.click(submitBtn);

    expect(screen.queryByRole('heading', { name: 'Add New Buyer' })).not.toBeInTheDocument();
    expect(screen.getByText('METRO ATTIRE')).toBeInTheDocument();
    expect(screen.getByText('METRO ATTIRE FASHIONS')).toBeInTheDocument();
  });

  // Test 3: Cutting Target Modal
  test('Cutting target modal opens and adds table allocation', () => {
    render(<CuttingTargetClient />);

    const openBtn = screen.getByRole('button', { name: /new cutting allocation/i });
    fireEvent.click(openBtn);

    expect(screen.getByText('Add Cutting Table Allocation')).toBeInTheDocument();

    const submitBtn = screen.getByRole('button', { name: /save allocation/i });
    fireEvent.click(submitBtn);

    expect(screen.queryByText('Add Cutting Table Allocation')).not.toBeInTheDocument();
    expect(screen.getByText('Table-02')).toBeInTheDocument();
  });

  // Test 4: Sewing Target & IE Calculation Modal
  test('Sewing target modal computes IE hourly target and adds line target', () => {
    render(<SewingTargetClient />);

    const openBtn = screen.getByRole('button', { name: /set daily target/i });
    fireEvent.click(openBtn);

    expect(screen.getByText('Configure Line Manpower & Target')).toBeInTheDocument();

    const submitBtn = screen.getByRole('button', { name: /confirm target/i });
    fireEvent.click(submitBtn);

    expect(screen.queryByText('Configure Line Manpower & Target')).not.toBeInTheDocument();
    expect(screen.getByText('Line-03')).toBeInTheDocument();
  });

  // Test 5: Finishing Target & WIP Reconciliation Modal
  test('Finishing target modal opens and records packed garments and WIP', () => {
    render(<FinishingTargetClient />);

    const openBtn = screen.getByRole('button', { name: /new finishing setup/i });
    fireEvent.click(openBtn);

    expect(screen.getByText('Add Daily Finishing Tracking')).toBeInTheDocument();

    const submitBtn = screen.getByRole('button', { name: /confirm finishing entry/i });
    fireEvent.click(submitBtn);

    expect(screen.queryByText('Add Daily Finishing Tracking')).not.toBeInTheDocument();
    expect(screen.getByText('PO-2026-00413')).toBeInTheDocument();
  });
});
