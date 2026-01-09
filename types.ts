
export interface Material {
  id: string;
  name: string;
  pricePerM2: number;
  pricePerUnit: number;
  isUnitPrice: boolean;
  thickness: string;
  category: 'mdf' | 'acrilico' | 'outro';
}

export interface CalculationResult {
  materialCost: number;
  machineCost: number;
  laborCost: number;
  subtotal: number;
  total: number;
  profit: number;
  areaM2: number;
  unitPrice: number;
  totalWithQuantity: number;
  discountPercent: number;
  discountAmount: number;
}

export interface CalculationInputs {
  materialId: string;
  widthCm: number;
  heightCm: number;
  // Segundo material
  hasSecondMaterial: boolean;
  materialId2: string;
  widthCm2: number;
  heightCm2: number;
  
  cutTimeMinutes: number;
  machineHourlyRate: number;
  laborHourlyRate: number;
  setupTimeMinutes: number;
  marginPercent: number;
  quantity: number;
}

export interface HistoryItem {
  id: string;
  timestamp: number;
  inputs: CalculationInputs;
  total: number;
  materialName: string;
  materialThickness: string;
}
