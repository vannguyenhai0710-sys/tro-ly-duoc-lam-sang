import { useState } from 'react';
import { Header } from './components/Header';
import { MedicationInputPanel } from './components/MedicationInputPanel';
import { AnalysisResultPanel } from './components/AnalysisResultPanel';
import { PresetsAndHistory } from './components/PresetsAndHistory';
import {
  AnalysisHistoryEntry,
  ClinicalCasePreset,
  InteractionAnalysisResult,
} from './types/interaction';

export default function App() {
  const [drugs, setDrugs] = useState<string[]>([
    'Warfarin',
    'Aspirin',
    'Omeprazole',
  ]);
  const [patientContext, setPatientContext] = useState<string>('');
  const [analyzedDrugs, setAnalyzedDrugs] = useState<string[]>([]);
  const [result, setResult] = useState<InteractionAnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<AnalysisHistoryEntry[]>([]);

  const handleAddDrugs = (newNames: string[]) => {
    setDrugs((prev) => {
      const existing = new Set(prev.map((d) => d.toLowerCase()));
      const additions: string[] = [];
      for (const name of newNames) {
        const clean = name.trim();
        if (clean && !existing.has(clean.toLowerCase())) {
          existing.add(clean.toLowerCase());
          additions.push(clean);
        }
      }
      return [...prev, ...additions];
    });
  };

  const handleRemoveDrug = (index: number) => {
    setDrugs((prev) => prev.filter((_, i) => i !== index));
  };

  const handleClearDrugs = () => {
    setDrugs([]);
    setPatientContext('');
    setResult(null);
    setError(null);
    setAnalyzedDrugs([]);
  };

  const runAnalysis = async (drugList: string[], contextText: string) => {
    if (drugList.length < 2) return;

    setIsAnalyzing(true);
    setError(null);
    setAnalyzedDrugs(drugList);

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          drugs: drugList,
          patientContext: contextText,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data?.error || 'Hệ thống gặp sự cố khi phân tích tương tác thuốc.'
        );
      }

      const analysisResult = data as InteractionAnalysisResult;
      setResult(analysisResult);

      const now = new Date();
      const timeLabel = now.toLocaleTimeString('vi-VN', {
        hour: '2-digit',
        minute: '2-digit',
      });

      setHistory((prev) => [
        {
          id: `${now.getTime()}`,
          timestamp: timeLabel,
          drugs: [...drugList],
          patientContext: contextText,
          result: analysisResult,
        },
        ...prev.slice(0, 9),
      ]);
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Không thể kết nối đến máy chủ phân tích.';
      setError(msg);
      setResult(null);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSelectPreset = (preset: ClinicalCasePreset) => {
    setDrugs([...preset.drugs]);
    setPatientContext(preset.patientContext);
    setError(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    void runAnalysis(preset.drugs, preset.patientContext);
  };

  const handleSelectHistory = (entry: AnalysisHistoryEntry) => {
    setDrugs([...entry.drugs]);
    setPatientContext(entry.patientContext || '');
    setAnalyzedDrugs([...entry.drugs]);
    setResult(entry.result);
    setError(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div id="top" className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Header onReset={handleClearDrugs} hasDrugs={drugs.length > 0 || result !== null} />

      <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* Page Title & Clinical Purpose */}
        <div className="mb-6 sm:mb-8 max-w-3xl">
          <div className="text-xs font-medium text-teal-800 mb-1.5">
            Dược lâm sàng · Công cụ hỗ trợ học tập cho sinh viên Dược
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 leading-tight">
            Trợ lý Tra cứu &amp; Cảnh báo Tương tác Thuốc
          </h1>
          <p className="text-sm sm:text-base text-slate-600 mt-2 leading-relaxed">
            Nhập danh sách thuốc bệnh nhân đang dùng để rà soát tương tác tiềm ẩn, đánh giá chất lượng phác đồ, phân loại mức độ nguy hiểm (Nhẹ, Trung bình, Nghiêm trọng) và xem giải thích cơ chế ngắn gọn.
          </p>
        </div>

        {/* Asymmetric Split Clinical Console */}
        <div id="lookup" className="flex flex-col lg:flex-row items-start gap-6">
          <div className="no-print w-full lg:w-[400px] xl:w-[420px] shrink-0">
            <MedicationInputPanel
              drugs={drugs}
              patientContext={patientContext}
              isAnalyzing={isAnalyzing}
              onAddDrugs={handleAddDrugs}
              onRemoveDrug={handleRemoveDrug}
              onClearDrugs={handleClearDrugs}
              onChangeContext={setPatientContext}
              onAnalyze={() => void runAnalysis(drugs, patientContext)}
            />
          </div>

          <div className="w-full flex-1 min-w-0">
            <AnalysisResultPanel
              result={result}
              isAnalyzing={isAnalyzing}
              error={error}
              analyzedDrugs={analyzedDrugs}
              onRetry={() => void runAnalysis(drugs, patientContext)}
            />
          </div>
        </div>

        <PresetsAndHistory
          history={history}
          onSelectPreset={handleSelectPreset}
          onSelectHistory={handleSelectHistory}
          onClearHistory={() => setHistory([])}
        />
      </main>

      <footer className="no-print border-t border-slate-200 bg-white mt-12">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
          <span>
            Trợ lý Tra cứu &amp; Cảnh báo Tương tác Thuốc · Thực hiện bởi NGUYỄN HẢI VÂN (MSSV: 26250027)
          </span>
          <span>Phục vụ mục đích học tập &amp; thực hành Dược lâm sàng</span>
        </div>
      </footer>
    </div>
  );
}
