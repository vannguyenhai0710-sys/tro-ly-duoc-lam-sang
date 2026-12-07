import { useState } from 'react';
import {
  AlertTriangle,
  ShieldAlert,
  CheckCircle2,
  Info,
  Copy,
  Check,
  Printer,
  RotateCcw,
} from 'lucide-react';
import {
  InteractionAnalysisResult,
  RegimenQualityRating,
  SeverityLevel,
} from '../types/interaction';

interface AnalysisResultPanelProps {
  result: InteractionAnalysisResult | null;
  isAnalyzing: boolean;
  error: string | null;
  analyzedDrugs: string[];
  onRetry: () => void;
}

type SeverityFilter = 'Tất cả' | SeverityLevel;

const SEVERITY_META: Record<
  SeverityLevel,
  {
    glyph: string;
    textColor: string;
    surfaceBg: string;
    borderColor: string;
    description: string;
  }
> = {
  'Nghiêm trọng': {
    glyph: '▲',
    textColor: 'text-rose-700',
    surfaceBg: 'bg-rose-50/70',
    borderColor: 'border-rose-200',
    description: 'Nguy cơ đe dọa tính mạng hoặc tổn thương cơ quan; thường chống chỉ định hoặc cần đổi thuốc.',
  },
  'Trung bình': {
    glyph: '◆',
    textColor: 'text-amber-700',
    surfaceBg: 'bg-amber-50/70',
    borderColor: 'border-amber-200',
    description: 'Có thể làm thay đổi hiệu lực hoặc tăng độc tính; cần theo dõi lâm sàng hoặc hiệu chỉnh liều.',
  },
  Nhẹ: {
    glyph: '●',
    textColor: 'text-sky-700',
    surfaceBg: 'bg-sky-50/70',
    borderColor: 'border-sky-200',
    description: 'Ý nghĩa lâm sàng hạn chế; thường không cần đổi phác đồ nhưng vẫn nên lưu ý.',
  },
};

const QUALITY_META: Record<
  RegimenQualityRating,
  { glyph: string; color: string }
> = {
  'Hợp lý': { glyph: '✓', color: 'text-emerald-700' },
  'Cần theo dõi': { glyph: '●', color: 'text-sky-700' },
  'Cần hiệu chỉnh': { glyph: '◆', color: 'text-amber-700' },
  'Nguy cơ cao': { glyph: '▲', color: 'text-rose-700' },
};

export function AnalysisResultPanel({
  result,
  isAnalyzing,
  error,
  analyzedDrugs,
  onRetry,
}: AnalysisResultPanelProps) {
  const [filter, setFilter] = useState<SeverityFilter>('Tất cả');
  const [copied, setCopied] = useState(false);

  const handleCopySummary = async () => {
    if (!result) return;
    const lines = [
      `BÁO CÁO PHÂN TÍCH TƯƠNG TÁC THUỐC`,
      `Thuốc rà soát: ${analyzedDrugs.join(', ')}`,
      `Chất lượng phác đồ: ${result.regimenQuality.rating} — ${result.regimenQuality.summary}`,
      '',
      ...result.interactions.map(
        (item, idx) =>
          `${idx + 1}. [${item.severity.toUpperCase()}] ${item.drugA} × ${item.drugB} (${item.interactionType})\n   - Cơ chế: ${item.mechanism}\n   - Hậu quả: ${item.clinicalConsequence}\n   - Xử trí: ${item.recommendation}`
      ),
      '',
      result.medicalDisclaimer,
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard fallback ignored if blocked in sandbox
    }
  };

  if (isAnalyzing) {
    return (
      <section
        aria-live="polite"
        className="bg-white border border-slate-200 rounded-lg p-6 sm:p-8 min-h-[460px] flex flex-col justify-center items-center text-center"
      >
        <div className="w-10 h-10 border-2 border-slate-200 border-t-teal-700 rounded-full animate-spin mb-4" />
        <h3 className="text-base font-semibold text-slate-900">
          Dược sĩ lâm sàng đang rà soát phác đồ
        </h3>
        <p className="text-sm text-slate-500 mt-1 max-w-md">
          Đang đối chiếu tương tác dược động học (CYP450, P-gp, hấp thu, thải trừ) và dược lực học cho{' '}
          <span className="font-mono tabular-nums font-medium text-slate-700">
            {analyzedDrugs.length}
          </span>{' '}
          thuốc...
        </p>
      </section>
    );
  }

  if (error) {
    return (
      <section
        aria-live="assertive"
        className="bg-white border border-rose-200 rounded-lg p-6 sm:p-8"
      >
        <div className="flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-rose-700 shrink-0 mt-0.5" aria-hidden="true" />
          <div className="flex-1 min-w-0">
            <h3 className="text-base font-semibold text-slate-900">
              Không thể hoàn tất phân tích tương tác
            </h3>
            <p className="text-sm text-slate-600 mt-1 leading-relaxed">{error}</p>
            <button
              type="button"
              onClick={onRetry}
              className="mt-4 inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-md bg-slate-900 text-white hover:bg-slate-800 transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Thử phân tích lại</span>
            </button>
          </div>
        </div>
      </section>
    );
  }

  if (!result) {
    return (
      <section className="bg-white border border-slate-200 rounded-lg p-6 sm:p-8 flex flex-col gap-6">
        <div className="border-b border-slate-200 pb-5">
          <h2 className="text-base font-semibold text-slate-900">
            02. Kết quả tra cứu & đánh giá Dược lâm sàng
          </h2>
          <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
            Nhập danh sách thuốc bệnh nhân đang sử dụng ở cột bên trái (tối thiểu 2 thuốc) hoặc chọn một{' '}
            <a href="#presets" className="text-teal-700 font-medium underline underline-offset-2">
              ca lâm sàng mẫu
            </a>{' '}
            rồi nhấn <strong className="font-semibold text-slate-900">Phân tích</strong> để xem phân loại mức độ nguy hiểm và cơ chế tương tác.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {(['Nghiêm trọng', 'Trung bình', 'Nhẹ'] as SeverityLevel[]).map((level) => {
            const meta = SEVERITY_META[level];
            return (
              <div
                key={level}
                className="border border-slate-200 rounded-md p-4 bg-slate-50/50 flex flex-col gap-1.5"
              >
                <div className={`text-sm font-semibold ${meta.textColor} flex items-center gap-1.5`}>
                  <span aria-hidden="true">{meta.glyph}</span>
                  <span>Mức độ: {level}</span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">{meta.description}</p>
              </div>
            );
          })}
        </div>

        <div className="border border-amber-200 bg-amber-50/60 rounded-md p-4 flex items-start gap-3">
          <ShieldAlert className="w-4 h-4 text-amber-800 shrink-0 mt-0.5" aria-hidden="true" />
          <p className="text-xs text-slate-700 leading-relaxed">
            <strong className="font-semibold text-slate-900">
              Cảnh báo miễn trừ trách nhiệm y khoa:
            </strong>{' '}
            Mọi kết quả tra cứu từ hệ thống chỉ phục vụ mục đích học tập và tham khảo cho sinh viên Dược, không thay thế quyết định kê đơn hoặc tư vấn điều trị lâm sàng thực tế.
          </p>
        </div>
      </section>
    );
  }

  const severeCount = result.interactions.filter((i) => i.severity === 'Nghiêm trọng').length;
  const moderateCount = result.interactions.filter((i) => i.severity === 'Trung bình').length;
  const mildCount = result.interactions.filter((i) => i.severity === 'Nhẹ').length;

  const filteredInteractions =
    filter === 'Tất cả'
      ? result.interactions
      : result.interactions.filter((item) => item.severity === filter);

  const qualityStyle = QUALITY_META[result.regimenQuality.rating] ?? {
    glyph: '●',
    color: 'text-slate-900',
  };

  return (
    <section
      aria-live="polite"
      className="bg-white border border-slate-200 rounded-lg p-5 sm:p-6 flex flex-col gap-6"
    >
      {/* Header & Utility Actions */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            02. Kết quả phân tích Dược lâm sàng
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Đánh giá trên {result.drugsNormalized.length || analyzedDrugs.length} thuốc trong phác đồ
          </p>
        </div>
        <div className="no-print flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleCopySummary}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                <span>Đã sao chép</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Sao chép</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
          >
            <Printer className="w-3.5 h-3.5" aria-hidden="true" />
            <span>In kết quả</span>
          </button>
        </div>
      </div>

      {/* 4-Column KPI Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 border border-slate-200 rounded-md divide-y lg:divide-y-0 lg:divide-x divide-slate-200 bg-slate-50/40">
        <div className="p-4 flex flex-col gap-1">
          <span className="text-xs text-slate-500">Chất lượng phác đồ</span>
          <span className={`text-base font-semibold flex items-center gap-1.5 ${qualityStyle.color}`}>
            <span aria-hidden="true">{qualityStyle.glyph}</span>
            <span>{result.regimenQuality.rating}</span>
          </span>
        </div>
        <div className="p-4 flex flex-col gap-1">
          <span className="text-xs text-slate-500">Thuốc đã rà soát</span>
          <span className="text-2xl font-mono tabular-nums font-semibold text-slate-900">
            {String(result.drugsNormalized.length || analyzedDrugs.length).padStart(2, '0')}
          </span>
        </div>
        <div className="p-4 flex flex-col gap-1">
          <span className="text-xs text-slate-500">Tương tác phát hiện</span>
          <span className="text-2xl font-mono tabular-nums font-semibold text-slate-900">
            {String(result.interactions.length).padStart(2, '0')}
          </span>
        </div>
        <div className="p-4 flex flex-col gap-1">
          <span className="text-xs text-slate-500">Mức Nghiêm trọng</span>
          <span
            className={`text-2xl font-mono tabular-nums font-semibold ${
              severeCount > 0 ? 'text-rose-700' : 'text-slate-900'
            }`}
          >
            {String(severeCount).padStart(2, '0')}
          </span>
        </div>
      </div>

      {/* Pharmacist Overall Regimen Assessment */}
      <div className="flex flex-col gap-2">
        <h3 className="text-sm font-semibold text-slate-900">
          Nhận định chất lượng & tính hợp lý của phác đồ
        </h3>
        <p className="text-sm text-slate-700 leading-relaxed">{result.regimenQuality.summary}</p>
      </div>

      {/* Normalized Active Ingredients Table */}
      {result.drugsNormalized.length > 0 && (
        <div className="flex flex-col gap-2">
          <h3 className="text-sm font-semibold text-slate-900">
            Chuẩn hóa hoạt chất & phân nhóm dược lý
          </h3>
          <div className="overflow-x-auto border border-slate-200 rounded-md">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <th className="py-2.5 px-3 font-semibold w-12">STT</th>
                  <th className="py-2.5 px-3 font-semibold">Tên thuốc nhập</th>
                  <th className="py-2.5 px-3 font-semibold">Hoạt chất chuẩn hóa</th>
                  <th className="py-2.5 px-3 font-semibold">Nhóm dược lý</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {result.drugsNormalized.map((item, index) => (
                  <tr key={`${item.inputName}-${index}`} className="bg-white">
                    <td className="py-2.5 px-3 font-mono tabular-nums text-slate-400">
                      {String(index + 1).padStart(2, '0')}
                    </td>
                    <td className="py-2.5 px-3 font-medium text-slate-900">{item.inputName}</td>
                    <td className="py-2.5 px-3 text-slate-700">{item.activeIngredient}</td>
                    <td className="py-2.5 px-3 text-slate-600">{item.drugClass}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Interaction Details Section */}
      <div className="flex flex-col gap-4 pt-2 border-t border-slate-200">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-sm font-semibold text-slate-900">
            Chi tiết tương tác thuốc tiềm ẩn
          </h3>

          {result.interactions.length > 0 && (
            <div
              role="tablist"
              aria-label="Lọc theo mức độ nguy hiểm"
              className="no-print flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-md"
            >
              {(
                [
                  { label: 'Tất cả', count: result.interactions.length },
                  { label: 'Nghiêm trọng', count: severeCount },
                  { label: 'Trung bình', count: moderateCount },
                  { label: 'Nhẹ', count: mildCount },
                ] as { label: SeverityFilter; count: number }[]
              ).map((tab) => {
                const active = filter === tab.label;
                return (
                  <button
                    key={tab.label}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setFilter(tab.label)}
                    className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {tab.label}{' '}
                    <span className="font-mono tabular-nums text-slate-400 ml-1">
                      {tab.count}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {result.interactions.length === 0 ? (
          <div className="border border-emerald-200 bg-emerald-50/50 rounded-md p-4 flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-slate-900">
                Không phát hiện tương tác thuốc có ý nghĩa lâm sàng
              </p>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                {result.noInteractionMessage ||
                  'Các thuốc trong danh sách hiện tại chưa ghi nhận cặp tương tác dược động học hoặc dược lực học đáng kể.'}
              </p>
            </div>
          </div>
        ) : filteredInteractions.length === 0 ? (
          <div className="border border-slate-200 rounded-md p-5 text-center text-xs text-slate-500">
            Không có cặp tương tác nào ở mức độ "{filter}".
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {filteredInteractions.map((interaction, idx) => {
              const meta = SEVERITY_META[interaction.severity] ?? SEVERITY_META['Nhẹ'];
              return (
                <article
                  key={interaction.id || idx}
                  className="border border-slate-200 rounded-md bg-white overflow-hidden"
                >
                  {/* Top Row: Pair Name & Explicit Severity + Type (Zero-Pill Unboxed Metadata) */}
                  <div
                    className={`px-4 py-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 ${meta.surfaceBg}`}
                  >
                    <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                      <span className="font-mono tabular-nums text-xs text-slate-500">
                        {String(idx + 1).padStart(2, '0')}.
                      </span>
                      <span>
                        {interaction.drugA} <span className="text-slate-400 font-normal">×</span>{' '}
                        {interaction.drugB}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 text-xs">
                      <span className={`font-semibold ${meta.textColor} flex items-center gap-1`}>
                        <span aria-hidden="true">{meta.glyph}</span>
                        <span>Mức độ: {interaction.severity}</span>
                      </span>
                      <span aria-hidden="true" className="text-slate-300">
                        ·
                      </span>
                      <span className="text-slate-600 font-medium">{interaction.interactionType}</span>
                    </div>
                  </div>

                  {/* Body: Mechanism, Consequence, Recommendation */}
                  <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm">
                    <div className="flex flex-col gap-1">
                      <span className="text-xs font-semibold text-slate-500">
                        Cơ chế tương tác (ngắn gọn)
                      </span>
                      <p className="text-slate-800 leading-relaxed">{interaction.mechanism}</p>
                    </div>

                    <div className="flex flex-col gap-1">
                      <span className="text-xs font-semibold text-slate-500">
                        Hậu quả lâm sàng tiềm ẩn
                      </span>
                      <p className="text-slate-800 leading-relaxed">
                        {interaction.clinicalConsequence}
                      </p>
                    </div>

                    <div className="md:col-span-2 pt-3 border-t border-slate-100 flex flex-col gap-1.5">
                      <span className="text-xs font-semibold text-teal-800">
                        Khuyến nghị xử trí của Dược sĩ lâm sàng
                      </span>
                      <p className="text-slate-800 leading-relaxed">{interaction.recommendation}</p>
                      {interaction.monitoringParameters.length > 0 && (
                        <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-600">
                          <span className="font-medium text-slate-500">Thông số cần theo dõi:</span>
                          <span>{interaction.monitoringParameters.join(' · ')}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Study Notes for Pharmacy Students */}
      {result.studyNotes.length > 0 && (
        <div className="pt-3 border-t border-slate-200 flex flex-col gap-2">
          <div className="flex items-center gap-1.5 text-sm font-semibold text-slate-900">
            <Info className="w-4 h-4 text-teal-700" aria-hidden="true" />
            <span>Điểm ghi nhớ trọng tâm cho sinh viên Dược</span>
          </div>
          <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700 list-disc pl-5 leading-relaxed">
            {result.studyNotes.map((note, idx) => (
              <li key={idx}>{note}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Mandatory Final Medical Disclaimer — ALWAYS rendered at the bottom of the final result */}
      <div
        role="note"
        aria-label="Cảnh báo miễn trừ trách nhiệm y khoa"
        className="mt-2 border border-amber-300 bg-amber-50/80 rounded-md p-4 flex items-start gap-3"
      >
        <ShieldAlert className="w-5 h-5 text-amber-800 shrink-0 mt-0.5" aria-hidden="true" />
        <div className="text-xs sm:text-sm text-slate-800 leading-relaxed">
          <strong className="font-semibold text-slate-900 block mb-0.5">
            Cảnh báo miễn trừ trách nhiệm y khoa
          </strong>
          <span>
            {result.medicalDisclaimer ||
              'Cảnh báo miễn trừ trách nhiệm y khoa: Kết quả phân tích này chỉ mang tính chất tham khảo phục vụ mục đích học tập và nghiên cứu cho sinh viên Dược, không thay thế cho chẩn đoán, chỉ định điều trị hoặc quyết định chuyên môn của bác sĩ và dược sĩ lâm sàng.'}
          </span>
        </div>
      </div>
    </section>
  );
}
