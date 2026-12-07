import { RefreshCw } from 'lucide-react';

interface HeaderProps {
  onReset: () => void;
  hasDrugs: boolean;
}

export function Header({ onReset, hasDrugs }: HeaderProps) {
  return (
    <div className="no-print md:sticky md:top-0 z-30 bg-white border-b border-slate-200">
      {/* Top Student Identity Strip — explicitly requested at the top of the web page */}
      <div className="bg-slate-900 text-slate-100 border-b border-slate-800">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-2 flex flex-wrap items-center justify-between gap-x-6 gap-y-1 text-xs">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5">
            <span className="text-slate-400">Sinh viên thực hiện:</span>
            <span className="font-semibold tracking-wide text-white">NGUYỄN HẢI VÂN</span>
            <span aria-hidden="true" className="text-slate-600">
              ·
            </span>
            <span className="text-slate-400">MSSV:</span>
            <span className="font-mono tabular-nums font-semibold text-teal-300">26250027</span>
          </div>
          <div className="hidden sm:flex items-center gap-2 text-slate-400">
            <span>Học phần Dược lâm sàng</span>
            <span aria-hidden="true">·</span>
            <span>Mô hình tra cứu hỗ trợ sinh viên Dược</span>
          </div>
        </div>
      </div>

      {/* 3-Zone Top Navigation Bar */}
      <header className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-8">
        {/* Zone 1: Brand Title (single line) */}
        <a
          href="#top"
          className="text-base sm:text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
        >
          Trợ lý Tương tác Thuốc
        </a>

        {/* Zone 2: Concise Navigation Links */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
          <a
            href="#lookup"
            className="hover:text-teal-700 transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-teal-700"
          >
            Tra cứu
          </a>
          <a
            href="#presets"
            className="hover:text-teal-700 transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-teal-700"
          >
            Ca lâm sàng
          </a>
          <a
            href="#severity-guide"
            className="hover:text-teal-700 transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-teal-700"
          >
            Phân loại
          </a>
          <a
            href="#history"
            className="hover:text-teal-700 transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-teal-700"
          >
            Lịch sử
          </a>
        </nav>

        {/* Zone 3: Single Primary Utility Action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onReset}
            disabled={!hasDrugs}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-md border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 hover:text-slate-900 disabled:opacity-45 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
          >
            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Làm mới đơn</span>
          </button>
        </div>
      </header>
    </div>
  );
}
