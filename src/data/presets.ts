import { ClinicalCasePreset } from '../types/interaction';

export const CLINICAL_CASE_PRESETS: ClinicalCasePreset[] = [
  {
    id: 'cardio-bleeding',
    title: 'Ca 01: Rung nhĩ & Đau dạ dày',
    specialty: 'Tim mạch · Chống đông',
    description:
      'Bệnh nhân lớn tuổi đang dùng thuốc chống đông, kháng kết tập tiểu cầu và kiểm soát nhịp tim.',
    drugs: ['Warfarin', 'Aspirin', 'Amiodarone', 'Omeprazole'],
    patientContext: 'Nam 72 tuổi, rung nhĩ kèm tiền sử bệnh mạch vành và trào ngược dạ dày.',
  },
  {
    id: 'statin-macrolide',
    title: 'Ca 02: Rối loạn lipid & Nhiễm khuẩn hô hấp',
    specialty: 'Nội tiết · Kháng sinh',
    description:
      'Kê đơn kháng sinh macrolid ngắn ngày trên nền bệnh nhân dùng statin chuyển hóa qua CYP3A4.',
    drugs: ['Simvastatin', 'Clarithromycin', 'Amlodipine'],
    patientContext: 'Nữ 61 tuổi, rối loạn lipid máu, tăng huyết áp, mới mắc viêm phế quản cấp.',
  },
  {
    id: 'raas-hyperkalemia',
    title: 'Ca 03: Suy tim & Đau khớp mạn tính',
    specialty: 'Tim mạch · Giảm đau',
    description:
      'Phối hợp thuốc ức chế hệ RAAS, lợi tiểu giữ kali và thuốc kháng viêm NSAID (bộ ba nguy cơ thận).',
    drugs: ['Lisinopril', 'Spironolactone', 'Ibuprofen', 'Furosemide'],
    patientContext: 'Nam 66 tuổi, suy tim EF giảm, eGFR 48 mL/phút, tự mua thêm thuốc giảm đau khớp.',
  },
  {
    id: 'pci-ppi',
    title: 'Ca 04: Sau đặt stent mạch vành',
    specialty: 'Tim mạch can thiệp · Tiêu hóa',
    description:
      'Đánh giá ảnh hưởng của thuốc ức chế bơm proton lên hoạt hóa tiền thuốc kháng tiểu cầu.',
    drugs: ['Clopidogrel', 'Aspirin', 'Omeprazole', 'Atorvastatin'],
    patientContext: 'Nam 58 tuổi, sau đặt stent động mạch vành 1 tháng, xuất hiện ợ nóng thượng vị.',
  },
];

export const QUICK_ADD_DRUGS: string[] = [
  'Warfarin',
  'Aspirin',
  'Clopidogrel',
  'Omeprazole',
  'Amiodarone',
  'Simvastatin',
  'Clarithromycin',
  'Metformin',
  'Lisinopril',
  'Spironolactone',
  'Ibuprofen',
  'Digoxin',
];
