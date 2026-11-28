import { Semester } from '../../types';
import { semester1 } from './semester1';
import { semester2 } from './semester2';
import { semester3 } from './semester3';
import { semester4 } from './semester4';
import { initialResearchers } from './researchers';
import { initialPlatformInfo } from './platformInfo';

export { semester1 } from './semester1';
export { semester2 } from './semester2';
export { semester3 } from './semester3';
export { semester4 } from './semester4';
export { initialResearchers } from './researchers';
export { initialPlatformInfo } from './platformInfo';

export const initialSemesters: Semester[] = [
  semester1,
  semester2,
  semester3,
  semester4
];
