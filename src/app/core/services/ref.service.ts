import { Injectable, inject } from '@angular/core';
import { Observable, map, shareReplay } from 'rxjs';
import {
  CityRefDto,
  ClassLevelRefDto,
  DocumentTypeDto,
  ReferenceService,
  SpecialtyRefDto,
} from '../../api';
import { Cycle, CYCLES, EducationSystem, EducationType } from '../../shared/models/common.model';
import { unwrapData } from '../utils/openapi-helpers';

export interface RefSpecialty {
  id: string;
  code: string;
  label: string;
}

export interface RefLevel {
  id: string;
  code: string;
  label: string;
  system: EducationSystem;
  educationType: EducationType;
  /** Null for the "other" level, which fits every cycle. */
  cycle: Cycle | null;
}

export interface LevelGroup {
  /** Null for the levels that belong to no cycle ("other"). */
  cycle: Cycle | null;
  levels: RefLevel[];
}

/**
 * Groups levels by cycle in school order (nursery, primary, secondary), the
 * levels without a cycle last. Empty groups are left out; order within a
 * group is kept (the API already sorts levels).
 */
export function groupLevelsByCycle(levels: RefLevel[]): LevelGroup[] {
  const groups: LevelGroup[] = [...CYCLES, null].map((cycle) => ({
    cycle,
    levels: levels.filter((l) => l.cycle === cycle),
  }));
  return groups.filter((g) => g.levels.length > 0);
}

/** City from `/reference/cities` — used for searchable city dropdowns. */
export interface RefCity {
  id: number;
  name: string;
  adminName: string;
  lat: string;
  lng: string;
  country: string;
  iso2: string;
  population: string;
}

export interface RefDocumentType {
  id: string;
  code: string;
  label: string;
}

@Injectable({ providedIn: 'root' })
export class RefService {
  private readonly referenceApi = inject(ReferenceService);

  private readonly specialties$ = this.referenceApi.referenceSpecialtiesGet().pipe(
    map((envelope) => unwrapData(envelope).map((row) => this.mapSpecialty(row))),
    shareReplay(1),
  );

  private readonly documentTypes$ = this.referenceApi.referenceDocumentTypesGet().pipe(
    map((envelope) => unwrapData(envelope).map((row) => this.mapDocumentType(row))),
    shareReplay(1),
  );

  getSpecialties(): Observable<RefSpecialty[]> {
    return this.specialties$;
  }

  /** Global document-type catalog (`GET /reference/document-types`) — static, cached. */
  getDocumentTypes(): Observable<RefDocumentType[]> {
    return this.documentTypes$;
  }

  getLevels(system: EducationSystem, type: EducationType): Observable<RefLevel[]> {
    const educationType =
      type === 'technical' || type === 'vocational' ? type : 'general';
    return this.referenceApi
      // Every level of the system fits in one page (the API caps a page at 100).
      .referenceLevelsGet(system, educationType, undefined, 100, 0)
      .pipe(
        map((envelope) =>
          unwrapData(envelope).map((row) => this.mapLevel(row, system, type)),
        ),
      );
  }

  /** List/search cities for dropdowns (`GET /reference/cities?q=`). */
  searchCities(q = ''): Observable<RefCity[]> {
    return this.referenceApi.referenceCitiesGet(q || undefined).pipe(
      map((envelope) => unwrapData(envelope).map((row) => this.mapCity(row))),
    );
  }

  private mapSpecialty(dto: SpecialtyRefDto): RefSpecialty {
    return {
      id: String(dto.id ?? ''),
      code: String(dto.code ?? ''),
      label: String(dto.label ?? ''),
    };
  }

  private mapLevel(
    dto: ClassLevelRefDto,
    fallbackSystem: EducationSystem,
    fallbackType: EducationType,
  ): RefLevel {
    const system =
      dto.school_system === 'francophone' || dto.school_system === 'anglophone'
        ? dto.school_system
        : fallbackSystem;
    const educationType =
      dto.education_type === 'general' ||
      dto.education_type === 'technical' ||
      dto.education_type === 'vocational'
        ? dto.education_type
        : fallbackType;
    return {
      id: String(dto.id ?? ''),
      code: String(dto.code ?? ''),
      label: String(dto.label ?? ''),
      system,
      educationType,
      cycle: dto.cycle === 'nursery' || dto.cycle === 'primary' || dto.cycle === 'secondary' ? dto.cycle : null,
    };
  }

  private mapDocumentType(dto: DocumentTypeDto): RefDocumentType {
    return {
      id: String(dto.id ?? ''),
      code: String(dto.code ?? ''),
      label: String(dto.label ?? ''),
    };
  }

  private mapCity(dto: CityRefDto): RefCity {
    return {
      id: Number(dto.id ?? 0),
      name: String(dto.name ?? ''),
      adminName: String(dto.admin_name ?? ''),
      lat: '',
      lng: '',
      country: '',
      iso2: '',
      population: '',
    };
  }
}
