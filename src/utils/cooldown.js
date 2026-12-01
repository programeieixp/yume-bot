export class CooldownManager {
  constructor({ now = () => Date.now() } = {}) { this.now = now; this.expiresAt = new Map(); }
  check(key, cooldownMs) {
    const current = this.now(), until = this.expiresAt.get(key);
    if (until !== undefined && until > current) return { ok: false, retryAfterMs: until - current };
    this.expiresAt.set(key, current + cooldownMs);
    return { ok: true, retryAfterMs: 0 };
  }
  sweep() {
    const current = this.now();
    for (const [key, until] of this.expiresAt) if (until <= current) this.expiresAt.delete(key);
  }
}