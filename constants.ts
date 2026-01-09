
import { Material, CalculationInputs } from './types';

export const DEFAULT_MATERIALS: Material[] = [
  { id: '1', name: 'MDF Cru', pricePerM2: 45.00, pricePerUnit: 0, isUnitPrice: false, thickness: '3mm', category: 'mdf' },
  { id: '2', name: 'MDF Branco 1 Face', pricePerM2: 65.00, pricePerUnit: 0, isUnitPrice: false, thickness: '3mm', category: 'mdf' },
  { id: '3', name: 'Acrílico Transp.', pricePerM2: 280.00, pricePerUnit: 0, isUnitPrice: false, thickness: '2mm', category: 'acrilico' },
  { id: '4', name: 'Acrílico Transp.', pricePerM2: 380.00, pricePerUnit: 0, isUnitPrice: false, thickness: '3mm', category: 'acrilico' },
  { id: '5', name: 'Base Chaveiro MDF', pricePerM2: 0, pricePerUnit: 0.45, isUnitPrice: true, thickness: '3mm', category: 'mdf' },
  { id: '6', name: 'Base Chaveiro Acrílico', pricePerM2: 0, pricePerUnit: 1.20, isUnitPrice: true, thickness: '2mm', category: 'acrilico' },
];

export const INITIAL_INPUTS: CalculationInputs = {
  materialId: '1',
  widthCm: 5,
  heightCm: 5,
  hasSecondMaterial: false,
  materialId2: '3',
  widthCm2: 0,
  heightCm2: 0,
  cutTimeMinutes: 2,
  machineHourlyRate: 80.00,
  laborHourlyRate: 40.00,
  setupTimeMinutes: 10,
  marginPercent: 100,
  quantity: 20,
};
