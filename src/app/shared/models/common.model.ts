/**
 * Every role the API can issue. `parent` is included even though this back-office
 * has no parent-facing screens: leaving it out meant a parent login produced a
 * role outside the union, which no guard could reason about.
 */
export type UserRole = 'admin' | 'school_admin' | 'school_editor' | 'parent';

/** Roles that may use this back-office at all. */
export const BACK_OFFICE_ROLES: UserRole[] = ['admin', 'school_admin', 'school_editor'];

/** Francophone (6ème, 5ème…) vs Anglo-Saxon / Anglophone (Form 1, Form 2…). */
export type EducationSystem = 'francophone' | 'anglophone';

/** Stage of schooling. A school's cycles come from the levels of its classes. */
export type Cycle = 'nursery' | 'primary' | 'secondary';
export const CYCLES: readonly Cycle[] = ['nursery', 'primary', 'secondary'];

export function isCycle(value: unknown): value is Cycle {
  return value === 'nursery' || value === 'primary' || value === 'secondary';
}

/**
 * Whether a school with these cycles has secondary classes: technical and
 * vocational streams, specialties and the matricule check only exist there.
 */
export function teachesSecondary(cycles: readonly Cycle[]): boolean {
  return cycles.includes('secondary');
}

/**
 * Translation key suffix for what the school is called: an "école" for
 * nursery and primary only, an "établissement" as soon as it has secondary
 * classes (or before its cycles are known).
 */
export function schoolKind(cycles: readonly Cycle[]): 'SCHOOL' | 'ESTABLISHMENT' {
  return cycles.length > 0 && !teachesSecondary(cycles) ? 'SCHOOL' : 'ESTABLISHMENT';
}
export type SchoolSystem = EducationSystem | 'bilingual';
export type EducationType = 'general' | 'technical' | 'vocational';

/** All roles that belong to a school (not the platform admin). */
export const SCHOOL_ROLES: UserRole[] = ['school_admin', 'school_editor'];

/** `pending`: signed itself up, waiting for a platform admin to validate it. */
export type SchoolStatus = 'active' | 'inactive' | 'pending';

export type EnrollmentStatus =
  | 'pending_documents'
  | 'pending'
  | 'active'
  | 'rejected'
  | 'cancelled';

/** Statuses that can still receive an accept/reject action from school staff. */
export const ACTIONABLE_ENROLLMENT_STATUSES: EnrollmentStatus[] = [
  'pending_documents',
  'pending',
];

export type PaymentStatus =
  | 'declared'
  | 'validated'
  | 'rejected'
  | 'refund_pending'
  | 'refunded';

export type PaymentType = 'enrollment_fee' | 'tuition_installment';

export type InvoiceStatus = 'issued' | 'void';

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  page_size: number;
}

export interface ApiError {
  message: string;
  code?: string;
}
