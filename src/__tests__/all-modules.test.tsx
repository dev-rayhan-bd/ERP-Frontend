import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import FabricStorePage from '../app/inventory/fabric-store/page';
import TrimsStorePage from '../app/inventory/trims-store/page';
import BtbLcPage from '../app/commercial/btb-lc/page';
import QualityInspectionPage from '../app/quality/inspection/page';
import ComplianceAuditsPage from '../app/compliance/audits/page';
import SalarySheetPage from '../app/payroll/salary-sheet/page';
import { api } from '@/lib/api-client';

jest.mock('@/lib/api-client', () => {
  const actual = jest.requireActual('@/lib/api-client');
  return {
    ...actual,
    api: {
      get: jest.fn().mockResolvedValue({ success: true, statusCode: 200, message: 'OK', data: [] }),
      post: jest.fn().mockResolvedValue({ success: true, statusCode: 201, message: 'Created', data: {} }),
      patch: jest.fn().mockResolvedValue({ success: true, statusCode: 200, message: 'Updated', data: {} }),
      delete: jest.fn().mockResolvedValue({ success: true, statusCode: 200, message: 'Deleted', data: {} }),
    },
  };
});

describe('RegardsGarmentsERP - Extended Modules Unit Tests', () => {
  beforeEach(() => {
    (api.get as jest.Mock).mockClear();
  });

  test('Fabric Store fetches /inventory/fabric-lots and renders receive action', async () => {
    render(<FabricStorePage />);
    await waitFor(() => {
      expect(api.get).toHaveBeenCalledWith('/inventory/fabric-lots');
    });
    expect(screen.getByRole('button', { name: /receive fabric lot/i })).toBeInTheDocument();
  });

  test('Trims Store fetches /inventory/trims-skus and renders page heading', async () => {
    render(<TrimsStorePage />);
    await waitFor(() => {
      expect(api.get).toHaveBeenCalledWith('/inventory/trims-skus');
    });
    expect(screen.getByText(/trims & accessories store/i)).toBeInTheDocument();
  });

  test('Commercial BTB LC fetches /commercial/btb-lcs', async () => {
    render(<BtbLcPage />);
    await waitFor(() => {
      expect(api.get).toHaveBeenCalledWith('/commercial/btb-lcs');
    });
  });

  test('Quality Inspection fetches /quality/inspections', async () => {
    render(<QualityInspectionPage />);
    await waitFor(() => {
      expect(api.get).toHaveBeenCalledWith('/quality/inspections');
    });
  });

  test('Compliance Audits fetches /compliance/audits', async () => {
    render(<ComplianceAuditsPage />);
    await waitFor(() => {
      expect(api.get).toHaveBeenCalledWith('/compliance/audits');
    });
  });

  test('Payroll Salary Sheet renders and calls payroll API', async () => {
    render(<SalarySheetPage />);
    await waitFor(() => {
      expect(api.get).toHaveBeenCalled();
    });
  });
});
