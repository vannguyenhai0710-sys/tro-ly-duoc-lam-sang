import { useState, KeyboardEvent } from 'react';
import { Plus, Trash2, Stethoscope, Loader2 } from 'lucide-react';
import { QUICK_ADD_DRUGS } from '../data/presets';

interface MedicationInputPanelProps {
  drugs: string[];
  patientContext: string;
  isAnalyzing: boolean;
  onAddDrugs: (names: string[]) => void;
  onRemoveDrug: (index: number) => void;
  onClearDrugs: () => void;
  onChangeContext: (value: string) => void;
  onAnalyze: () => void;
}

export function MedicationInputPanel({
  drugs,
  patientContext,
  isAnalyzing,
  onAddDrugs,
  onRemoveDrug,
  onClearDrugs,
  onChangeContext,
  onAnalyze,
}: MedicationInputPanelProps) {
  const [inputValue, setInputValue] = useState('');

  const handleAdd = () => {
    const tokens = inputValue
      .split(/[,;\n]+/)
      .map((t) => t.trim())
      .filter((t) => t.length > 0);
    if (tokens.length === 0) return;
    onAddDrugs(tokens);
    setInputValue('');
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAdd();
    }
  };

  const normalizedSet = new Set(drugs.map((d) => d.toLowerCase()));

  return (
    <section
      aria-labelledby="medication-input-heading"
      className="bg-white border border-slate-200 rounded-lg p-5 sm:p-6 flex flex-col gap-5"
    >
      <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h2 id="medication-input-heading" className="text-base font-semibold text-slate-900">
            01. Thuốc bệnh nhân đang dùng
          </h2>
          <p className="text-xs text-slate-500 mt-1 leading-relaxed">
            Nhập từng tên thuốc (hoạt chất hoặc biệt dược), hoặc dán nhiều thuốc ngăn cách bởi dấu phẩy.
          </p>
        </div>
        {drugs.length > 0 && (
          <button
            type="button"
            onClick={onClearDrugs}
            className="text-xs font-medium text-slate-500 hover:text-rose-700 transition-colors whitespace-nowrap shrink-0 py-1 px-2 rounded focus-visible:outline-2 focus-visible:outline-teal-700"
          >
            Xóa hết
          </button>
        )}
      </div>

      {/* Drug Entry Input */}
      <div className="flex flex-col gap-2">
        <label htmlFor="drug-name-input" className="text-xs font-medium text-slate-700">
          Tên thuốc / Hoạt chất
        </label>
        <div className="flex items-stretch gap-2">
          <input
            id="drug-name-input"
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="VD: Warfarin, Aspirin, Omeprazole..."
            className="flex-1 min-w-0 h-10 px-3 text-sm bg-white border border-slate-300 rounded-md text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-teal-700 focus:ring-1 focus:ring-teal-700"
          />
          <button
            type="button"
            onClick={handleAdd}
            disabled={!inputValue.trim()}
            className="inline-flex items-center justify-center gap-1.5 h-10 px-4 text-xs font-semibold rounded-md bg-slate-900 text-white hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Thêm</span>
          </button>
        </div>
      </div>

      {/* Quick-add pharmacy drugs */}
      <div className="flex flex-col gap-2">
        <span className="text-xs font-medium text-slate-600">Thêm nhanh hoạt chất thường gặp</span>
        <div className="flex flex-wrap gap-1.5">
          {QUICK_ADD_DRUGS.map((drug) => {
            const exists = normalizedSet.has(drug.toLowerCase());
            return (
              <button
                key={drug}
                type="button"
                disabled={exists}
                onClick={() => onAddDrugs([drug])}
                className={`px-2.5 py-1 text-xs font-medium rounded border transition-colors whitespace-nowrap shrink-0 ${
                  exists
                    ? 'bg-teal-50 border-teal-200 text-teal-800 cursor-default'
                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100 hover:border-slate-300'
                }`}
              >
                {exists ? `✓ ${drug}` : `+ ${drug}`}
              </button>
            );
          })}
        </div>
      </div>

      {/* Current Drug List */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-slate-700">Danh mục đã chọn</span>
          <span className="font-mono tabular-nums text-slate-500">
            {drugs.length} {drugs.length === 1 ? 'thuốc' : 'thuốc'}
          </span>
        </div>

        {drugs.length === 0 ? (
          <div className="border border-dashed border-slate-300 rounded-md p-4 text-center text-xs text-slate-500 bg-slate-50/70">
            Chưa có thuốc nào trong đơn. Thêm ít nhất 2 thuốc để tiến hành phân tích tương tác.
          </div>
        ) : (
          <ul className="border border-slate-200 rounded-md divide-y divide-slate-200 bg-slate-50/40 max-h-60 overflow-y-auto">
            {drugs.map((drug, idx) => (
              <li
                key={`${drug}-${idx}`}
                className="flex items-center justify-between gap-3 px-3 py-2 text-sm"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="font-mono tabular-nums text-xs text-slate-400 w-5 shrink-0">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span className="font-medium text-slate-900 truncate">{drug}</span>
                </div>
                <button
                  type="button"
                  onClick={() => onRemoveDrug(idx)}
                  aria-label={`Xóa ${drug}`}
                  className="p-1.5 text-slate-400 hover:text-rose-700 rounded transition-colors shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Optional Clinical Context */}
      <div className="flex flex-col gap-2 pt-1 border-t border-slate-200">
        <label htmlFor="patient-context-input" className="text-xs font-medium text-slate-700">
          Bối cảnh lâm sàng bổ sung <span className="text-slate-400 font-normal">(không bắt buộc)</span>
        </label>
        <textarea
          id="patient-context-input"
          rows={2}
          value={patientContext}
          onChange={(e) => onChangeContext(e.target.value)}
          placeholder="VD: Bệnh nhân 70 tuổi, suy thận nhẹ (eGFR 45 mL/phút), có tiền sử xuất huyết tiêu hóa..."
          className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-md text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-teal-700 focus:ring-1 focus:ring-teal-700 resize-none"
        />
      </div>

      {/* Primary CTA: Phân tích */}
      <div className="pt-1">
        <button
          type="button"
          onClick={onAnalyze}
          disabled={drugs.length < 2 || isAnalyzing}
          className="w-full h-11 inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-md bg-teal-700 text-white hover:bg-teal-800 disabled:bg-slate-300 disabled:text-slate-500 disabled:cursor-not-allowed transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
        >
          {isAnalyzing ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              <span>Đang phân tích tương tác...</span>
            </>
          ) : (
            <>
              <Stethoscope className="w-4 h-4" aria-hidden="true" />
              <span>Phân tích</span>
            </>
          )}
        </button>
        {drugs.length < 2 && (
          <p className="text-xs text-slate-500 mt-2 text-center">
            Cần tối thiểu 2 thuốc để kiểm tra cặp tương tác tiềm ẩn.
          </p>
        )}
      </div>
    </section>
  );
}
