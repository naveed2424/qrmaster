import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, makeSafeDocId, OperationType } from './firebase';
import type {
  GrowthActivityLogDoc,
  GrowthApprovalDoc,
  GrowthCampaignDoc,
  GrowthCompetitorDoc,
  GrowthCompetitorObsDoc,
  GrowthContentDoc,
  GrowthKeywordDoc,
  GrowthOutreachDoc,
  GrowthRecommendationDoc,
  GrowthSettingsDoc,
  GrowthTaskDoc,
  TrafficEventDoc,
} from '../types/growth';

function requireUid(): string {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Owner authentication required.');
  return uid;
}

export async function logActivity(
  action: string,
  details: string,
  actorType: 'owner' | 'agent' | 'system' = 'owner'
): Promise<void> {
  const uid = requireUid();
  const id = makeSafeDocId('log');
  const path = 'growth_activity_logs';
  try {
    await setDoc(doc(db, path, id), {
      ownerId: uid,
      actorType,
      action: action.slice(0, 80),
      details: details.slice(0, 1200),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchTrafficEvents(maxRows = 500): Promise<TrafficEventDoc[]> {
  requireUid();
  const path = 'traffic_events';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(maxRows));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<TrafficEventDoc, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function deleteTrafficEvent(id: string): Promise<void> {
  requireUid();
  const path = 'traffic_events';
  try {
    await deleteDoc(doc(db, path, id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchOwnerCollection<T extends { id: string }>(
  colName: string,
  maxRows = 100
): Promise<T[]> {
  const uid = requireUid();
  try {
    const q = query(
      collection(db, colName),
      where('ownerId', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(maxRows)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<T, 'id'>) } as T));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, colName);
  }
}

export async function fetchAllGrowthData() {
  const [
    traffic,
    tasks,
    recommendations,
    approvals,
    keywords,
    content,
    competitors,
    competitorObs,
    outreach,
    campaigns,
    logs,
    settings,
  ] = await Promise.all([
    fetchTrafficEvents(500),
    fetchOwnerCollection<GrowthTaskDoc>('growth_tasks', 100),
    fetchOwnerCollection<GrowthRecommendationDoc>('growth_recommendations', 120),
    fetchOwnerCollection<GrowthApprovalDoc>('growth_approvals', 100),
    fetchOwnerCollection<GrowthKeywordDoc>('growth_keywords', 150),
    fetchOwnerCollection<GrowthContentDoc>('growth_content', 100),
    fetchOwnerCollection<GrowthCompetitorDoc>('growth_competitors', 50),
    fetchOwnerCollection<GrowthCompetitorObsDoc>('growth_competitor_observations', 100),
    fetchOwnerCollection<GrowthOutreachDoc>('growth_outreach', 100),
    fetchOwnerCollection<GrowthCampaignDoc>('growth_campaigns', 50),
    fetchOwnerCollection<GrowthActivityLogDoc>('growth_activity_logs', 100),
    fetchSettings(),
  ]);
  return {
    traffic,
    tasks,
    recommendations,
    approvals,
    keywords,
    content,
    competitors,
    competitorObs,
    outreach,
    campaigns,
    logs,
    settings,
  };
}

export async function fetchSettings(): Promise<GrowthSettingsDoc | null> {
  requireUid();
  const path = 'growth_settings';
  try {
    const snap = await getDoc(doc(db, path, 'main'));
    return snap.exists() ? (snap.data() as GrowthSettingsDoc) : null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveSettings(
  data: Omit<GrowthSettingsDoc, 'ownerId' | 'updatedAt'>,
  isExisting: boolean
): Promise<void> {
  const uid = requireUid();
  const path = 'growth_settings';
  try {
    if (isExisting) {
      await updateDoc(doc(db, path, 'main'), {
        ...data,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(doc(db, path, 'main'), {
        ownerId: uid,
        ...data,
        updatedAt: serverTimestamp(),
      });
    }
    await logActivity('settings_updated', 'Updated AI Growth Center settings & safety gates');
  } catch (error) {
    handleFirestoreError(error, isExisting ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function createOwnerDoc(
  colName: string,
  prefix: string,
  data: Record<string, unknown>,
  hasUpdatedAt = true
): Promise<string> {
  const uid = requireUid();
  const id = makeSafeDocId(prefix);
  const payload: Record<string, unknown> = {
    ...data,
    ownerId: uid,
    createdAt: serverTimestamp(),
  };
  if (hasUpdatedAt) payload.updatedAt = serverTimestamp();
  try {
    await setDoc(doc(db, colName, id), payload);
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, colName);
  }
}

export async function updateOwnerDoc(
  colName: string,
  id: string,
  patch: Record<string, unknown>
): Promise<void> {
  requireUid();
  try {
    await updateDoc(doc(db, colName, id), {
      ...patch,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, colName);
  }
}

export async function deleteOwnerDoc(colName: string, id: string): Promise<void> {
  requireUid();
  try {
    await deleteDoc(doc(db, colName, id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, colName);
  }
}

export async function callGrowthAi(
  action:
    | 'seo_recommendations'
    | 'keyword_ideas'
    | 'content_outline'
    | 'content_draft'
    | 'social_post'
    | 'outreach_draft'
    | 'conversion_review',
  promptContext: string
): Promise<{ result: Record<string, unknown>; model: string }> {
  const user = auth.currentUser;
  if (!user) throw new Error('Sign in as the owner first.');
  const token = await user.getIdToken();
  const res = await fetch('/api/growth/ai', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ action, context: promptContext.slice(0, 4000) }),
  });
  const text = await res.text();
  let json: Record<string, unknown> = {};
  try {
    json = JSON.parse(text);
  } catch {
    throw new Error(
      'The AI backend route (/api/growth/ai) is unavailable on this static host. Run with the Node server (server.mjs) or use manual drafting.'
    );
  }
  if (!res.ok) {
    throw new Error(String(json.error || `AI request failed (${res.status})`));
  }
  return json as { result: Record<string, unknown>; model: string };
}
