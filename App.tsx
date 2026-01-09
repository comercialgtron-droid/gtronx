
import React, { useState, useEffect, useMemo } from 'react';
import { 
  Calculator, 
  Layers, 
  Clock, 
  Settings, 
  TrendingUp, 
  PlusCircle, 
  Trash2, 
  Info,
  Zap,
  CheckCircle2,
  FileText,
  X,
  AlertTriangle,
  History as HistoryIcon,
  RotateCcw,
  Calendar,
  Package,
  Tag,
  ShoppingBag,
  Box,
  Droplets,
  Maximize,
  Coins,
  ArrowRight,
  ChevronRight,
  Edit3,
  Plus,
  Download
} from 'lucide-react';
import { Material, CalculationInputs, CalculationResult, HistoryItem } from './types';
import { DEFAULT_MATERIALS, INITIAL_INPUTS } from './constants';

type CalcMode = 'area' | 'unit';

const App: React.FC = () => {
  const [materials, setMaterials] = useState<Material[]>(DEFAULT_MATERIALS);
  const [inputs, setInputs] = useState<CalculationInputs>({ ...INITIAL_INPUTS, materialId: '1' });
  const [calcMode, setCalcMode] = useState<CalcMode>('unit');
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [saveSuccess, setSaveSuccess] = useState(false);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newMaterial, setNewMaterial] = useState({ 
    name: '', 
    price: '', 
    thickness: '', 
    category: 'mdf' as 'mdf' | 'acrilico' | 'outro',
    isUnitPrice: false 
  });

  useEffect(() => {
    const savedMaterials = localStorage.getItem('laser_materials_v4');
    if (savedMaterials) {
      try {
        const parsed = JSON.parse(savedMaterials);
        if (parsed && parsed.length > 0) {
          setMaterials(parsed);
        }
      } catch (e) {
        console.error("Erro ao carregar materiais", e);
      }
    }
    const savedHistory = localStorage.getItem('laser_history_v4');
    if (savedHistory) {
      try {
        setHistory(JSON.parse(savedHistory));
      } catch (e) {
        console.error("Erro ao carregar histórico", e);
      }
    }
  }, []);

  const saveMaterials = (newMaterials: Material[]) => {
    setMaterials(newMaterials);
    localStorage.setItem('laser_materials_v4', JSON.stringify(newMaterials));
  };

  const saveHistory = (newHistory: HistoryItem[]) => {
    setHistory(newHistory);
    localStorage.setItem('laser_history_v4', JSON.stringify(newHistory));
  };

  const selectedMaterial = useMemo(() => 
    materials.find(m => m.id === inputs.materialId), 
  [inputs.materialId, materials]);

  const selectedMaterial2 = useMemo(() => 
    materials.find(m => m.id === inputs.materialId2), 
  [inputs.materialId2, materials]);

  const mat1CostIndividual = useMemo(() => {
    if (!selectedMaterial) return 0;
    return ((inputs.widthCm * inputs.heightCm) / 10000) * (selectedMaterial.pricePerM2 || 0);
  }, [inputs.widthCm, inputs.heightCm, selectedMaterial]);

  const mat2CostIndividual = useMemo(() => {
    if (!selectedMaterial2 || !inputs.hasSecondMaterial) return 0;
    return ((inputs.widthCm2 * inputs.heightCm2) / 10000) * (selectedMaterial2.pricePerM2 || 0);
  }, [inputs.widthCm2, inputs.heightCm2, selectedMaterial2, inputs.hasSecondMaterial]);

  const results = useMemo((): CalculationResult => {
    if (!selectedMaterial) {
      return { materialCost: 0, machineCost: 0, laborCost: 0, subtotal: 0, total: 0, profit: 0, areaM2: 0, unitPrice: 0, totalWithQuantity: 0, discountPercent: 0, discountAmount: 0 };
    }

    const quantity = calcMode === 'area' ? 1 : Math.max(1, inputs.quantity);
    const totalMaterialCostPerPiece = mat1CostIndividual + mat2CostIndividual;
    
    const machineCostPerPiece = (inputs.cutTimeMinutes / 60) * inputs.machineHourlyRate;
    const laborCostPerPiece = (inputs.setupTimeMinutes / 60) * inputs.laborHourlyRate;
    
    const subtotalPerUnit = totalMaterialCostPerPiece + machineCostPerPiece + laborCostPerPiece;
    const profitPerUnit = subtotalPerUnit * (inputs.marginPercent / 100);
    const pricePerUnitBase = subtotalPerUnit + profitPerUnit;

    let discountPercent = 0;
    if (calcMode === 'unit' && quantity >= 20) {
      discountPercent = Math.floor((quantity - 20) / 10) * 5;
      discountPercent = Math.min(discountPercent, 10);
    }

    const rawTotal = pricePerUnitBase * quantity;
    const discountAmount = rawTotal * (discountPercent / 100);
    const totalWithQuantity = rawTotal - discountAmount;

    return {
      materialCost: totalMaterialCostPerPiece * quantity,
      machineCost: machineCostPerPiece * quantity,
      laborCost: laborCostPerPiece * quantity,
      subtotal: subtotalPerUnit * quantity,
      total: pricePerUnitBase,
      profit: profitPerUnit * quantity,
      areaM2: ((inputs.widthCm * inputs.heightCm / 10000) + (inputs.hasSecondMaterial ? (inputs.widthCm2 * inputs.heightCm2 / 10000) : 0)) * quantity,
      unitPrice: totalWithQuantity / quantity,
      totalWithQuantity,
      discountPercent,
      discountAmount
    };
  }, [inputs, selectedMaterial, mat1CostIndividual, mat2CostIndividual, calcMode]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target as HTMLInputElement;
    const isCheckbox = type === 'checkbox';
    const val = isCheckbox ? (e.target as HTMLInputElement).checked : value;
    const numValue = parseFloat(value);
    
    setInputs(prev => ({
      ...prev,
      [name]: (name === 'materialId' || name === 'materialId2' || isCheckbox) 
        ? val 
        : (isNaN(numValue) ? 0 : numValue)
    }));
  };

  const handlePriceUpdate = (id: string, newPrice: number) => {
    const updatedMaterials = materials.map(m => 
      m.id === id ? { ...m, pricePerM2: newPrice } : m
    );
    saveMaterials(updatedMaterials);
  };

  const handleSaveNewMaterial = (e: React.FormEvent) => {
    e.preventDefault();
    const priceNum = parseFloat(newMaterial.price.replace(',', '.'));
    if (newMaterial.name && !isNaN(priceNum) && newMaterial.thickness) {
      const newMat: Material = {
        id: Date.now().toString(),
        name: newMaterial.name,
        thickness: newMaterial.thickness,
        category: newMaterial.category,
        isUnitPrice: newMaterial.isUnitPrice,
        pricePerM2: priceNum,
        pricePerUnit: 0
      };
      const updatedMaterials = [...materials, newMat];
      saveMaterials(updatedMaterials);
      setInputs(prev => ({ ...prev, materialId: newMat.id }));
      setIsModalOpen(false);
      setNewMaterial({ name: '', price: '', thickness: '', category: 'mdf', isUnitPrice: false });
    }
  };

  const addToHistory = () => {
    if (!selectedMaterial) return;
    const newItem: HistoryItem = {
      id: Date.now().toString(),
      timestamp: Date.now(),
      inputs: { ...inputs },
      total: results.totalWithQuantity,
      materialName: inputs.hasSecondMaterial ? `${selectedMaterial.name} + ${selectedMaterial2?.name}` : selectedMaterial.name,
      materialThickness: selectedMaterial.thickness
    };
    const newHistory = [newItem, ...history].slice(0, 20);
    saveHistory(newHistory);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2000);
  };

  const handleGeneratePDF = () => {
    window.print();
  };

  const removeHistoryItem = (id: string) => {
    const newHistory = history.filter(item => item.id !== id);
    saveHistory(newHistory);
  };

  const clearHistory = () => {
    if (confirm("Deseja realmente apagar todo o histórico de orçamentos?")) {
      saveHistory([]);
    }
  };

  return (
    <div className="min-h-screen pb-24 bg-slate-50 font-sans">
      <header className="bg-slate-900 text-white py-12 px-6 no-print">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex items-center gap-5">
            <div className="p-4 bg-blue-600 rounded-2xl shadow-2xl shadow-blue-600/30 rotate-3 transform transition-transform hover:rotate-0">
              <Zap className="w-10 h-10 fill-current" />
            </div>
            <div>
              <h1 className="text-4xl font-black tracking-tight leading-none mb-2">LaserCalc <span className="text-blue-400">Pro</span></h1>
              <p className="text-slate-400 text-sm font-bold uppercase tracking-widest opacity-80">Software de Precificação de Precisão</p>
            </div>
          </div>
          
          <div className="flex bg-slate-800 p-2 rounded-3xl border border-slate-700 shadow-2xl no-print">
            <button onClick={() => setCalcMode('area')} className={`flex items-center gap-3 px-8 py-3.5 rounded-2xl text-sm font-black transition-all ${calcMode === 'area' ? 'bg-blue-600 text-white shadow-xl' : 'text-slate-500 hover:text-white'}`}>
              <Maximize className="w-5 h-5" /> MODO CHAPA
            </button>
            <button onClick={() => setCalcMode('unit')} className={`flex items-center gap-3 px-8 py-3.5 rounded-2xl text-sm font-black transition-all ${calcMode === 'unit' ? 'bg-blue-600 text-white shadow-xl' : 'text-slate-500 hover:text-white'}`}>
              <ShoppingBag className="w-5 h-5" /> MODO UNIDADE
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 -mt-8 grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 space-y-8 no-print">
          
          <section className="bg-white rounded-[2.5rem] shadow-xl border border-slate-200 overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-10 py-8 flex justify-between items-center">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-white/10 rounded-2xl backdrop-blur-sm">
                  {calcMode === 'unit' ? <Package className="w-8 h-8" /> : <Maximize className="w-8 h-8" />}
                </div>
                <div>
                  <h2 className="text-xl font-black uppercase tracking-tight">
                    {calcMode === 'unit' ? 'Configurar Unidade' : 'Configurar Chapa'}
                  </h2>
                  <p className="text-blue-100 text-xs font-bold opacity-80">Soma individual de materiais por peça</p>
                </div>
              </div>
              <button onClick={() => setIsModalOpen(true)} className="bg-white text-blue-700 px-5 py-2.5 rounded-2xl text-xs font-black uppercase shadow-lg hover:scale-105 transition-all active:scale-95 no-print">
                + Novo Material
              </button>
            </div>

            <div className="p-10 space-y-12">
              {/* MATERIAL 1 */}
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <h3 className="text-sm font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2">
                    <div className="w-2 h-2 bg-blue-600 rounded-full"></div> Material 1
                  </h3>
                  <div className="bg-blue-50 px-4 py-1 rounded-full text-[10px] font-black text-blue-600 uppercase">
                    Custo/Peça: R$ {mat1CostIndividual.toFixed(2)}
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-3">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Selecionar</label>
                    <select name="materialId" value={inputs.materialId} onChange={handleInputChange} className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl px-5 py-4 font-black text-slate-800 outline-none focus:border-blue-500 appearance-none disabled:opacity-100">
                      {materials.map(m => <option key={m.id} value={m.id}>{m.name} {m.thickness}</option>)}
                    </select>
                  </div>
                  <div className="space-y-3">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Valor da Chapa (R$)</label>
                    <input type="number" step="0.01" value={selectedMaterial?.pricePerM2 || 0} onChange={(e) => handlePriceUpdate(inputs.materialId, parseFloat(e.target.value))} className="w-full bg-emerald-50/50 border-2 border-emerald-100 rounded-2xl px-5 py-4 font-black text-slate-800 outline-none focus:border-emerald-500 no-print" />
                    <div className="hidden print:block font-black text-slate-800 py-4">R$ {selectedMaterial?.pricePerM2.toFixed(2)}</div>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6 bg-slate-50 rounded-3xl border border-slate-100">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase">Largura (cm)</label>
                    <input type="number" name="widthCm" value={inputs.widthCm} onChange={handleInputChange} className="w-full bg-white border-2 border-slate-200 rounded-xl px-4 py-3 font-black text-lg text-slate-800 outline-none focus:border-blue-500" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase">Altura (cm)</label>
                    <input type="number" name="heightCm" value={inputs.heightCm} onChange={handleInputChange} className="w-full bg-white border-2 border-slate-200 rounded-xl px-4 py-3 font-black text-lg text-slate-800 outline-none focus:border-blue-500" />
                  </div>
                </div>
              </div>

              {/* TOGGLE SEGUNDO MATERIAL */}
              <div className="flex items-center gap-3 py-4 border-y-2 border-dashed border-slate-100 no-print">
                <input type="checkbox" id="hasSecondMaterial" name="hasSecondMaterial" checked={inputs.hasSecondMaterial} onChange={handleInputChange} className="w-6 h-6 accent-blue-600 cursor-pointer" />
                <label htmlFor="hasSecondMaterial" className="text-sm font-black text-slate-700 uppercase tracking-widest cursor-pointer select-none">Usar dois materiais nesta peça?</label>
              </div>

              {/* MATERIAL 2 */}
              {inputs.hasSecondMaterial && (
                <div className="space-y-6 pt-6 animate-in slide-in-from-top-4 duration-300">
                  <div className="flex justify-between items-center">
                    <h3 className="text-sm font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2">
                      <div className="w-2 h-2 bg-purple-600 rounded-full"></div> Material 2
                    </h3>
                    <div className="bg-purple-50 px-4 py-1 rounded-full text-[10px] font-black text-purple-600 uppercase">
                      Custo/Peça: R$ {mat2CostIndividual.toFixed(2)}
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-3">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Selecionar</label>
                      <select name="materialId2" value={inputs.materialId2} onChange={handleInputChange} className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl px-5 py-4 font-black text-slate-800 outline-none focus:border-purple-500 appearance-none">
                        {materials.map(m => <option key={m.id} value={m.id}>{m.name} {m.thickness}</option>)}
                      </select>
                    </div>
                    <div className="space-y-3">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Valor da Chapa (R$)</label>
                      <input type="number" step="0.01" value={selectedMaterial2?.pricePerM2 || 0} onChange={(e) => handlePriceUpdate(inputs.materialId2, parseFloat(e.target.value))} className="w-full bg-emerald-50/50 border-2 border-emerald-100 rounded-2xl px-5 py-4 font-black text-slate-800 outline-none focus:border-emerald-500 no-print" />
                      <div className="hidden print:block font-black text-slate-800 py-4">R$ {selectedMaterial2?.pricePerM2.toFixed(2)}</div>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6 bg-slate-50 rounded-3xl border border-slate-100">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase">Largura (cm)</label>
                      <input type="number" name="widthCm2" value={inputs.widthCm2} onChange={handleInputChange} className="w-full bg-white border-2 border-slate-200 rounded-xl px-4 py-3 font-black text-lg text-slate-800 outline-none focus:border-purple-500" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase">Altura (cm)</label>
                      <input type="number" name="heightCm2" value={inputs.heightCm2} onChange={handleInputChange} className="w-full bg-white border-2 border-slate-200 rounded-xl px-4 py-3 font-black text-lg text-slate-800 outline-none focus:border-purple-500" />
                    </div>
                  </div>
                </div>
              )}

              {calcMode === 'unit' && (
                <div className="space-y-6 pt-4">
                  <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-black text-slate-500 uppercase tracking-widest">Quantidade no Pedido</label>
                      <p className="text-[10px] text-slate-400 font-bold italic uppercase tracking-tight no-print">Digite ou deslize para ajustar</p>
                    </div>
                    <div className="flex items-center gap-2 bg-blue-50 p-2 rounded-2xl border border-blue-100 self-end md:self-auto">
                      <input 
                        type="number" 
                        name="quantity" 
                        value={inputs.quantity} 
                        onChange={handleInputChange} 
                        className="w-24 bg-transparent text-4xl font-black text-blue-600 text-right outline-none tracking-tighter tabular-nums"
                        min="1"
                      />
                      <span className="text-xs text-blue-300 uppercase font-black pr-2">UN</span>
                    </div>
                  </div>
                  <input type="range" min="1" max="1000" step="1" name="quantity" value={inputs.quantity} onChange={handleInputChange} className="w-full h-5 bg-slate-100 rounded-full appearance-none cursor-pointer accent-blue-600 border-4 border-white shadow-sm no-print" />
                </div>
              )}
            </div>
          </section>

          <section className="bg-white rounded-[2.5rem] shadow-sm border border-slate-200 overflow-hidden group">
            <div className="bg-slate-50 px-10 py-6 border-b border-slate-200 flex justify-between items-center group-hover:bg-slate-100/50 transition-colors">
              <div className="flex items-center gap-3">
                <Settings className="w-5 h-5 text-slate-400" />
                <h3 className="text-xs font-black uppercase tracking-widest text-slate-600">Custos de Operação & Máquina</h3>
              </div>
              <Info className="w-4 h-4 text-slate-300 no-print" />
            </div>
            <div className="p-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {[
                { label: 'Tempo Corte (min)', name: 'cutTimeMinutes', icon: Clock, suffix: 'min' },
                { label: 'Margem Lucro (%)', name: 'marginPercent', icon: TrendingUp, suffix: '%' },
                { label: 'Hora Máquina', name: 'machineHourlyRate', icon: Coins, suffix: 'R$/h' },
                { label: 'Hora Mão Obra', name: 'laborHourlyRate', icon: Coins, suffix: 'R$/h' }
              ].map(field => (
                <div key={field.name} className="space-y-3">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                    <field.icon className="w-3 h-3" /> {field.label}
                  </label>
                  <div className="relative">
                    <input type="number" name={field.name} value={(inputs as any)[field.name]} onChange={handleInputChange} className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl px-4 py-4 font-black text-slate-700 focus:border-blue-500 outline-none transition-all shadow-sm no-print" />
                    <div className="hidden print:block font-black text-slate-700 py-4">{(inputs as any)[field.name]} {field.suffix}</div>
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-black text-slate-300 uppercase no-print">{field.suffix}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {history.length > 0 && (
            <section className="bg-white rounded-[2.5rem] shadow-sm border border-slate-200 overflow-hidden animate-in slide-in-from-bottom-8 duration-700 no-print">
              <div className="bg-slate-50 px-10 py-6 border-b border-slate-200 flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <HistoryIcon className="w-5 h-5 text-blue-600" />
                  <h3 className="text-xs font-black uppercase tracking-widest text-slate-600">Orçamentos Recentes</h3>
                </div>
                <button onClick={clearHistory} className="text-[10px] font-black text-red-400 uppercase hover:text-red-600 transition-colors">Limpar Tudo</button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50/50">
                      <th className="px-10 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Data</th>
                      <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Material</th>
                      <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Qtd</th>
                      <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Total</th>
                      <th className="px-10 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Ação</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {history.map((item) => (
                      <tr key={item.id} className="hover:bg-blue-50/30 transition-colors group">
                        <td className="px-10 py-5">
                          <div className="flex items-center gap-2">
                            <Calendar className="w-3.5 h-3.5 text-slate-300" />
                            <span className="text-xs font-bold text-slate-500">{new Date(item.timestamp).toLocaleDateString('pt-BR')}</span>
                          </div>
                        </td>
                        <td className="px-6 py-5">
                          <p className="text-sm font-black text-slate-700 truncate max-w-[200px]">{item.materialName}</p>
                          <p className="text-[10px] font-bold text-slate-400 italic">{item.materialThickness}</p>
                        </td>
                        <td className="px-6 py-5">
                          <span className="bg-slate-100 text-slate-500 px-2.5 py-1 rounded-lg text-[10px] font-black">{item.inputs.quantity} UN</span>
                        </td>
                        <td className="px-6 py-5 text-right">
                          <span className="text-sm font-black text-emerald-600">R$ {item.total.toFixed(2)}</span>
                        </td>
                        <td className="px-10 py-5 text-right">
                          <button onClick={() => removeHistoryItem(item.id)} className="p-2.5 bg-slate-100 text-slate-400 rounded-xl hover:bg-red-50 hover:text-red-500 transition-all opacity-0 group-hover:opacity-100">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </div>

        <div className="space-y-8">
          <div className="budget-card bg-slate-900 rounded-[3rem] p-10 text-white shadow-2xl relative overflow-hidden border border-white/5 sticky top-8">
            <h3 className="text-xl font-black mb-10 flex items-center gap-4 border-b border-slate-800 pb-6 uppercase tracking-tight">
              <div className="p-2.5 bg-blue-600 rounded-2xl shadow-lg shadow-blue-600/20"><Calculator className="w-6 h-6 text-white" /></div> 
              Orçamento
            </h3>

            <div className="space-y-6">
              <div className="flex flex-col gap-2 mb-4">
                <div className="flex justify-between items-center text-xs opacity-60">
                  <span className="uppercase font-bold tracking-widest">Mat. Principal</span>
                  <span className="tabular-nums">R$ {(mat1CostIndividual * (calcMode === 'unit' ? inputs.quantity : 1)).toFixed(2)}</span>
                </div>
                {inputs.hasSecondMaterial && (
                  <div className="flex justify-between items-center text-xs opacity-60">
                    <span className="uppercase font-bold tracking-widest">Mat. Secundário</span>
                    <span className="tabular-nums">R$ {(mat2CostIndividual * (calcMode === 'unit' ? inputs.quantity : 1)).toFixed(2)}</span>
                  </div>
                )}
              </div>

              <div className="flex justify-between items-center text-sm">
                <span className="text-slate-500 font-bold uppercase tracking-widest">Subtotal Matéria-Prima</span>
                <span className="text-xl font-black tabular-nums text-emerald-400">R$ {results.materialCost.toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-slate-500 font-bold uppercase tracking-widest">Operação Total</span>
                <span className="text-xl font-black tabular-nums">R$ {(results.machineCost + results.laborCost).toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center text-sm border-b border-slate-800 pb-8">
                <span className="text-slate-500 font-bold uppercase tracking-widest">Lucro Total</span>
                <span className="text-xl font-black tabular-nums text-blue-400">R$ {results.profit.toFixed(2)}</span>
              </div>

              {calcMode === 'unit' && (
                <div className="bg-blue-600/10 p-8 rounded-[2.5rem] border border-blue-500/20 text-center shadow-inner animate-in zoom-in duration-500">
                  <p className="text-[10px] font-black text-blue-400 uppercase tracking-[0.2em] mb-2">Preço por Unidade (Soma Total)</p>
                  <div className="text-6xl font-black text-white tracking-tighter tabular-nums mb-2">R$ {results.unitPrice.toFixed(2)}</div>
                  {results.discountPercent > 0 && (
                    <div className="inline-flex items-center gap-2 bg-emerald-500/20 text-emerald-400 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border border-emerald-500/10">
                      <Tag className="w-3.5 h-3.5" /> {results.discountPercent}% OFF ATACADO
                    </div>
                  )}
                </div>
              )}

              <div className="pt-8 text-center flex flex-col gap-4">
                <div>
                  <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-3">
                    {calcMode === 'area' ? 'Total do Projeto' : 'Total do Lote Final'}
                  </p>
                  <div className="text-6xl font-black text-emerald-400 tracking-tighter mb-4 tabular-nums leading-none">R$ {results.totalWithQuantity.toFixed(2)}</div>
                </div>
                
                <button 
                  disabled={!selectedMaterial || saveSuccess} 
                  onClick={addToHistory} 
                  className={`w-full py-5 rounded-2xl font-black text-white flex items-center justify-center gap-3 transition-all shadow-2xl active:scale-95 disabled:opacity-80 uppercase tracking-widest text-xs group no-print ${saveSuccess ? 'bg-blue-500' : 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-600/20'}`}
                >
                  {saveSuccess ? (
                    <>
                      <CheckCircle2 className="w-5 h-5 animate-bounce" /> Salvo com Sucesso!
                    </>
                  ) : (
                    <>
                      <FileText className="w-5 h-5 group-hover:rotate-6 transition-transform" /> Salvar Orçamento
                    </>
                  )}
                </button>

                <button 
                  onClick={handleGeneratePDF}
                  className="w-full py-5 rounded-2xl font-black text-slate-300 bg-slate-800 hover:bg-slate-700 hover:text-white flex items-center justify-center gap-3 transition-all active:scale-95 uppercase tracking-widest text-xs group no-print"
                >
                  <Download className="w-5 h-5 group-hover:translate-y-0.5 transition-transform" /> Gerar PDF (Orçamento)
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* MODAL NOVO MATERIAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center px-6 no-print">
          <div className="absolute inset-0 bg-slate-900/90 backdrop-blur-md" onClick={() => setIsModalOpen(false)}></div>
          <form onSubmit={handleSaveNewMaterial} className="relative w-full max-w-xl bg-white rounded-[3rem] shadow-2xl overflow-hidden animate-in zoom-in duration-300">
            <div className="bg-slate-50 px-10 py-8 border-b border-slate-100 flex justify-between items-center">
              <h3 className="font-black text-slate-800 uppercase tracking-tight text-2xl">Cadastrar Material</h3>
              <button type="button" onClick={() => setIsModalOpen(false)} className="p-3 hover:bg-slate-200 rounded-full transition-colors"><X className="w-7 h-7" /></button>
            </div>
            <div className="p-10 space-y-8">
              <div className="grid grid-cols-2 gap-6">
                <button type="button" onClick={() => setNewMaterial({...newMaterial, category: 'mdf'})} className={`py-5 rounded-3xl border-2 font-black transition-all flex items-center justify-center gap-3 text-sm ${newMaterial.category === 'mdf' ? 'border-orange-500 bg-orange-50 text-orange-700' : 'border-slate-100 bg-slate-50 text-slate-400'}`}>
                  <Box className="w-6 h-6" /> MDF
                </button>
                <button type="button" onClick={() => setNewMaterial({...newMaterial, category: 'acrilico'})} className={`py-5 rounded-3xl border-2 font-black transition-all flex items-center justify-center gap-3 text-sm ${newMaterial.category === 'acrilico' ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-slate-100 bg-slate-50 text-slate-400'}`}>
                  <Droplets className="w-6 h-6" /> ACRÍLICO
                </button>
              </div>
              <div className="space-y-3">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Descrição</label>
                <input required placeholder="Ex: Acrílico Preto" className="w-full border-2 border-slate-100 rounded-3xl px-8 py-5 font-black outline-none focus:border-blue-500 text-slate-800" value={newMaterial.name} onChange={(e) => setNewMaterial({ ...newMaterial, name: e.target.value })} />
              </div>
              <div className="grid grid-cols-2 gap-8">
                <div className="space-y-3">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Valor da Chapa (R$)</label>
                  <input required placeholder="0.00" className="w-full border-2 border-slate-100 rounded-3xl px-8 py-5 font-black outline-none focus:border-blue-500 text-slate-800" value={newMaterial.price} onChange={(e) => setNewMaterial({ ...newMaterial, price: e.target.value })} />
                </div>
                <div className="space-y-3">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Espessura</label>
                  <input required placeholder="3mm" className="w-full border-2 border-slate-100 rounded-3xl px-8 py-5 font-black outline-none focus:border-blue-500 text-slate-800" value={newMaterial.thickness} onChange={(e) => setNewMaterial({ ...newMaterial, thickness: e.target.value })} />
                </div>
              </div>
            </div>
            <div className="bg-slate-50 p-10 border-t border-slate-100 flex gap-6">
              <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-5 rounded-3xl font-black text-slate-500 uppercase tracking-widest hover:bg-slate-200 transition-all">Cancelar</button>
              <button type="submit" className="flex-[2] py-5 bg-blue-600 rounded-3xl font-black text-white uppercase tracking-widest shadow-2xl shadow-blue-600/30 hover:bg-blue-700 transition-all">Salvar</button>
            </div>
          </form>
        </div>
      )}

      <div className="fixed bottom-8 left-1/2 -translate-x-1/2 w-[92%] md:hidden bg-slate-900/95 backdrop-blur-xl text-white p-8 rounded-[3rem] flex justify-between items-center shadow-2xl z-[90] border border-white/10 no-print">
        <div>
          <p className="text-[9px] text-slate-500 uppercase font-black tracking-[0.2em] mb-1">Total Orçado</p>
          <p className="text-4xl font-black text-emerald-400 leading-none tracking-tighter tabular-nums">R$ {results.totalWithQuantity.toFixed(2)}</p>
        </div>
        <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="bg-blue-600 p-5 rounded-full shadow-2xl shadow-blue-600/50 active:scale-90 transition-transform">
          <ArrowRight className="w-6 h-6 -rotate-90" />
        </button>
      </div>
    </div>
  );
};

export default App;
