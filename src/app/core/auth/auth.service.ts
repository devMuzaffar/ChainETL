/*
   Auth Service

   Tracks simulated authentication state for the ChainETL demo using signals
   and session storage. Replace with a real backend flow before production use.
*/

import { Injectable, computed, inject, signal } from '@angular/core';
import { AuditLogService } from '@app/core/stores/audit-log.service';

// Types
export interface AuthSession {
  email: string;
  signedInAt: string;
}

// Constants
const SESSION_STORAGE_KEY = 'chainetl.demo.session';

@Injectable({ providedIn: 'root' })
export class AuthService {
  // State
  private readonly auditLog = inject(AuditLogService);
  private readonly _session = signal<AuthSession | null>(this.readStoredSession());

  readonly session = this._session.asReadonly();
  readonly isAuthenticated = computed(() => this._session() !== null);
  readonly userEmail = computed(() => this._session()?.email ?? null);

  // Actions
  login(email: string, _password: string): AuthSession {
    const normalizedEmail = email.trim().toLowerCase();
    const session: AuthSession = {
      email: normalizedEmail,
      signedInAt: new Date().toISOString(),
    };

    this._session.set(session);
    this.writeStoredSession(session);
    this.auditLog.log({
      eventType: 'Session',
      title: 'User Signed In',
      description: 'Authenticated into the ChainETL demo workspace.',
      actor: normalizedEmail || 'demo@chainetl.local',
      metadata: 'WEB-SESSION',
    });
    return session;
  }

  logout(): void {
    const actor = this._session()?.email ?? 'demo@chainetl.local';
    this.auditLog.log({
      eventType: 'Session',
      title: 'User Signed Out',
      description: 'Ended the ChainETL demo session.',
      actor,
      metadata: 'WEB-SESSION',
    });
    this._session.set(null);
    this.clearStoredSession();
  }

  // Storage
  private readStoredSession(): AuthSession | null {
    try {
      const raw = globalThis.sessionStorage?.getItem(SESSION_STORAGE_KEY);
      if (!raw) return null;

      const parsed: unknown = JSON.parse(raw);
      if (
        typeof parsed === 'object' &&
        parsed !== null &&
        'email' in parsed &&
        'signedInAt' in parsed &&
        typeof parsed.email === 'string' &&
        typeof parsed.signedInAt === 'string'
      ) {
        return { email: parsed.email, signedInAt: parsed.signedInAt };
      }

      return null;
    } catch {
      return null;
    }
  }

  private writeStoredSession(session: AuthSession): void {
    try {
      globalThis.sessionStorage?.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
    } catch {
      // Ignore storage errors in restricted contexts
    }
  }

  private clearStoredSession(): void {
    try {
      globalThis.sessionStorage?.removeItem(SESSION_STORAGE_KEY);
    } catch {
      // Ignore storage errors in restricted contexts
    }
  }
}
