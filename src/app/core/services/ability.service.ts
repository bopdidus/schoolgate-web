import { inject, Injectable, Signal, signal } from '@angular/core';
import { subject } from '@casl/ability';
import { Store } from '@ngrx/store';
import { selectUser } from '../store/auth.reducer';
import { AppAbility, AppAction, AppSubjectName, defineAbilityFor, SchoolScoped } from '../auth/app-ability';

/**
 * Holds the ability derived from the signed-in user and exposes the checks the
 * templates and guards use. Rebuilt on every auth change so a role or school
 * switch takes effect without a reload.
 */
@Injectable({ providedIn: 'root' })
export class AbilityService {
  private readonly store = inject(Store);
  private readonly current = signal<AppAbility>(defineAbilityFor(null));

  readonly ability: Signal<AppAbility> = this.current.asReadonly();

  constructor() {
    this.store.select(selectUser).subscribe((user) => {
      this.current.set(defineAbilityFor(user));
    });
  }

  /**
   * Checks an action against a school-scoped subject. Pass the owning school id
   * so ownership is part of the answer. Without a scope the question is "on at
   * least one": it also passes for school staff, whose rule is limited to their
   * own school. Use `canOnAll` for what only a platform admin may do.
   */
  can<N extends AppSubjectName>(action: AppAction, subjectType: N, scope?: SchoolScoped): boolean {
    if (!scope) {
      return this.current().can(action, subjectType);
    }
    // CASL types subjects as a union of per-name tuples, and TypeScript cannot
    // prove a generic `N` matches exactly one branch. Narrowing happens once
    // here instead of at every call site; the rules themselves (app-ability.ts)
    // stay fully typed, and runtime behaviour is unchanged.
    const tagged = subject(subjectType, { ...scope }) as Parameters<AppAbility['can']>[1];
    return this.current().can(action, tagged);
  }

  /**
   * True only when the action is allowed on every subject of the type, with no
   * school condition: the unconditional rule a platform admin holds.
   */
  canOnAll(action: AppAction, subjectType: AppSubjectName): boolean {
    const rule = this.current().relevantRuleFor(action, subjectType);
    return !!rule && !rule.inverted && !rule.conditions;
  }

  cannot<N extends AppSubjectName>(action: AppAction, subjectType: N, scope?: SchoolScoped): boolean {
    return !this.can(action, subjectType, scope);
  }
}
