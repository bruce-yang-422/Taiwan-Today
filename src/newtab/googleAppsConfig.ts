import { googleServices } from './googleServices';

export interface GoogleAppSetting {
  id: string;
  enabled: boolean;
}

export function normalizeGoogleApps(
  value: unknown,
  services: readonly { id: string }[] = googleServices,
): GoogleAppSetting[] {
  const result: GoogleAppSetting[] = [];
  const seen = new Set<string>();
  const validIds = new Set(services.map(service => service.id));
  if (Array.isArray(value)) {
    for (const entry of value) {
      if (!entry || typeof entry !== 'object' || typeof (entry as GoogleAppSetting).id !== 'string') continue;
      const { id, enabled } = entry as Partial<GoogleAppSetting>;
      if (!id || !validIds.has(id) || seen.has(id)) continue;
      seen.add(id);
      result.push({ id, enabled: typeof enabled === 'boolean' ? enabled : true });
    }
  }
  for (const service of services) {
    if (!seen.has(service.id)) {
      result.push({ id: service.id, enabled: true });
    }
  }
  return result;
}
