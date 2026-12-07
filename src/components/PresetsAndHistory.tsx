import { ArrowUpRight, Clock } from 'lucide-react';
import { CLINICAL_CASE_PRESETS } from '../data/presets';
import { AnalysisHistoryEntry, ClinicalCasePreset } from '../types/interaction';

interface PresetsAndHistoryProps {
  history: AnalysisHistoryEntry[];
  onSelectPreset: (preset: ClinicalCasePreset) => void;
  onSelectHistory: (entry: AnalysisHistoryEntry) => void;
  onClearHistory: () => void;
}

export function PresetsAndHistory({
  history,
  onSelectPreset,
  onSelectHistory,
  onClearHistory,
}: PresetsAndHistoryProps) {
  return (
    <div className="no-print flex flex-col gap-10 mt-10 pt-8 border-t border-slate-200">
      {/* Clinical Case Presets */}
      <section id="presets" aria-labelledby="presets-heading" className="flex flex-col gap-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 id="presets-heading" className="text-lg font-semibold text-slate-900">
              Ca lâm sàng mẫu cho sinh viên Dược
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Chọn nhanh một tình huống thực hành để nạp đơn thuốc vào bảng tra cứu và phân tích cơ chế tương tác.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {CLINICAL_CASE_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => onSelectPreset(preset)}
              className="text-left bg-white border border-slate-200 hover:border-teal-600 rounded-lg p-4 flex flex-col justify-between gap-3 transition-colors group focus-visible:outline-2 focus-visible:outline-teal-700"
            >
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                  <span>{preset.specialty}</span>
                  <ArrowUpRight
                    className="w-3.5 h-3.5 text-slate-400 group-hover:text-teal-700 transition-colors shrink-0"
                    aria-hidden="true"
                  />
                </div>
                <h3 className="text-sm font-semibold text-slate-900 group-hover:text-teal-800 transition-colors">
                  {preset.title}
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">{preset.description}</p>
              </div>
              <div className="pt-2 border-t border-slate-100 text-xs font-mono text-slate-600 truncate">
                {preset.drugs.join(' + ')}
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Severity Classification Guide & Session History */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section
          id="severity-guide"
          aria-labelledby="severity-guide-heading"
          className="lg:col-span-7 bg-white border border-slate-200 rounded-lg p-5 sm:p-6 flex flex-col gap-4"
        >
          <div>
            <h2 id="severity-guide-heading" className="text-base font-semibold text-slate-900">
              Thang phân loại mức độ nguy hiểm tương tác
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Tiêu chuẩn phân tầng rủi ro được dùng trong nhận định Dược lâm sàng.
            </p>
          </div>

          <div className="overflow-x-auto border border-slate-200 rounded-md">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <th className="py-2.5 px-3 font-semibold w-32">Mức độ</th>
                  <th className="py-2.5 px-3 font-semibold">Ý nghĩa lâm sàng</th>
                  <th className="py-2.5 px-3 font-semibold">Hướng xử trí chung</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                <tr>
                  <td className="py-3 px-3 font-semibold text-rose-700 whitespace-nowrap">
                    ▲ Nghiêm trọng
                  </td>
                  <td className="py-3 px-3 text-slate-700 leading-relaxed">
                    Nguy cơ tử vong, nhập viện hoặc tổn thương cơ quan không hồi phục cao hơn lợi ích.
                  </td>
                  <td className="py-3 px-3 text-slate-600 leading-relaxed">
                    Tránh phối hợp; thay bằng thuốc khác không tương tác hoặc ngưng ngay tác nhân gây hại.
                  </td>
                </tr>
                <tr>
                  <td className="py-3 px-3 font-semibold text-amber-700 whitespace-nowrap">
                    ◆ Trung bình
                  </td>
                  <td className="py-3 px-3 text-slate-700 leading-relaxed">
                    Có thể làm giảm hiệu quả điều trị hoặc làm nặng thêm tình trạng lâm sàng.
                  </td>
                  <td className="py-3 px-3 text-slate-600 leading-relaxed">
                    Hiệu chỉnh liều, giãn cách thời gian uống hoặc theo dõi sát chỉ số cận lâm sàng.
                  </td>
                </tr>
                <tr>
                  <td className="py-3 px-3 font-semibold text-sky-700 whitespace-nowrap">
                    ● Nhẹ
                  </td>
                  <td className="py-3 px-3 text-slate-700 leading-relaxed">
                    Ảnh hưởng ít hoặc rất hiếm gặp hậu quả lâm sàng rõ rệt trên đa số bệnh nhân.
                  </td>
                  <td className="py-3 px-3 text-slate-600 leading-relaxed">
                    Thường không cần thay đổi phác đồ; ghi nhận để tư vấn thêm cho bệnh nhân.
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section
          id="history"
          aria-labelledby="history-heading"
          className="lg:col-span-5 bg-white border border-slate-200 rounded-lg p-5 sm:p-6 flex flex-col gap-4"
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 id="history-heading" className="text-base font-semibold text-slate-900">
                Lịch sử tra cứu phiên học
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Xem lại các đơn thuốc đã phân tích trong phiên làm việc hiện tại.
              </p>
            </div>
            {history.length > 0 && (
              <button
                type="button"
                onClick={onClearHistory}
                className="text-xs font-medium text-slate-500 hover:text-rose-700 transition-colors whitespace-nowrap"
              >
                Xóa lịch sử
              </button>
            )}
          </div>

          {history.length === 0 ? (
            <div className="flex-1 border border-dashed border-slate-300 rounded-md p-6 flex flex-col items-center justify-center text-center text-xs text-slate-500 bg-slate-50/50">
              <Clock className="w-4 h-4 text-slate-400 mb-2" aria-hidden="true" />
              <span>Chưa có lượt tra cứu nào được lưu trong phiên này.</span>
            </div>
          ) : (
            <ul className="divide-y divide-slate-200 border border-slate-200 rounded-md max-h-64 overflow-y-auto">
              {history.map((entry) => {
                const severe = entry.result.interactions.filter(
                  (i) => i.severity === 'Nghiêm trọng'
                ).length;
                return (
                  <li key={entry.id}>
                    <button
                      type="button"
                      onClick={() => onSelectHistory(entry)}
                      className="w-full text-left px-3.5 py-2.5 hover:bg-slate-50 transition-colors flex flex-col gap-1"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-mono tabular-nums text-slate-400">
                          {entry.timestamp}
                        </span>
                        <span className="text-slate-600 font-medium">
                          {entry.result.interactions.length} tương tác
                          {severe > 0 ? ` (${severe} nghiêm trọng)` : ''}
                        </span>
                      </div>
                      <p className="text-xs font-medium text-slate-900 truncate">
                        {entry.drugs.join(' + ')}
                      </p>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
