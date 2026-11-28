import { Semester, User, PlatformInfo, StudentResearcher } from '../types';
import { 
  initialSemesters as modularSemesters, 
  initialPlatformInfo as modularPlatformInfo,
  initialResearchers as modularResearchers,
  semester1,
  semester2,
  semester3,
  semester4
} from './modules';

export { semester1, semester2, semester3, semester4 };
export const initialResearchers: StudentResearcher[] = modularResearchers;
export const initialSemesters: Semester[] = modularSemesters;
export const initialPlatformInfo: PlatformInfo = modularPlatformInfo;

export const initialUsers: User[] = [
  {
    id: 'user-admin',
    firstName: 'المشرف',
    lastName: 'العام',
    email: 'bwebtice@gmail.com',
    gender: 'ذكر',
    role: 'مشرف',
    studentId: 'SUP-2026-001',
    createdAt: '2026-09-01T08:00:00Z'
  },
  {
    id: 'user-admin-primary',
    firstName: 'المشرف',
    lastName: 'الأكاديمي',
    email: 'classevirtuelle6@gmail.com',
    gender: 'ذكر',
    role: 'مشرف',
    studentId: 'SUP-2026-002',
    createdAt: '2026-09-01T08:00:00Z'
  },
  {
    id: 'user-assistant',
    firstName: 'د. يوسف',
    lastName: 'المرابطي',
    email: 'assistant@sharia-digital.ac.ma',
    gender: 'ذكر',
    role: 'مساعد',
    studentId: 'AST-2026-012',
    createdAt: '2026-09-05T09:30:00Z'
  },
  {
    id: 'user-student',
    firstName: 'أمينة',
    lastName: 'الوزاني',
    email: 'student@sharia-digital.ac.ma',
    gender: 'أنثى',
    role: 'طالب',
    studentId: 'M-SDI-2026-44',
    createdAt: '2026-09-10T10:00:00Z'
  }
];
