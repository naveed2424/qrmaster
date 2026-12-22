import type { Timestamp } from 'firebase/firestore';

export type GrowthSection =
  | 'overview'
  | 'traffic'
  | 'recommendations'
  | 'seo'
  | 'keywords'
  | 'content'
  | 'landing_pages'
  | 'competitors'
  | 'social'
  | 'outreach'
  | 'conversions'
  | 'campaigns'
  | 'approvals'
  | 'reports'
  | 'settings';

export interface TrafficEventDoc {
  id: string;
  eventType:
    | 'page_view'
    | 'tool_open'
    | 'qr_downloaded'
    | 'qr_copied'
    | 'qr_printed'
    | 'batch_zip_exported'
    | 'qr_decoded'
    | 'permalink_shared'
    | 'scanner_opened';
  pagePath: string;
  toolId?: string;
  referrerHost: string;
  channel: 'organic' | 'ai_search' | 'social' | 'referral' | 'direct' | 'campaign';
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  deviceType: 'mobile' | 'tablet' | 'desktop';
  browser: string;
  os: string;
  language: string;
  timezone: string;
  regionLabel: string;
  sessionId: string;
  isNewVisitor: boolean;
  dateKey: string;
  hour: number;
  dayOfWeek: number;
  format?: string;
  createdAt?: Timestamp | null;
}

export interface GrowthTaskDoc {
  id: string;
  ownerId: string;
  taskType: string;
  title: string;
  description?: string;
  status: 'queued' | 'running' | 'awaiting_approval' | 'completed' | 'failed' | 'cancelled';
  priority: 'critical' | 'high' | 'medium' | 'low';
  source?: string;
  outputSummary?: string;
  estimatedCostUsd?: number;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface GrowthRecommendationDoc {
  id: string;
  ownerId: string;
  category: string;
  title: string;
  description?: string;
  evidence?: string;
  evidenceType: 'confirmed_finding' | 'ai_suggestion' | 'estimate' | 'unverified';
  suggestedAction?: string;
  targetUrl?: string;
  priority: 'critical' | 'high' | 'medium' | 'low';
  effort: 'low' | 'medium' | 'high';
  impact: 'low' | 'medium' | 'high';
  status: 'open' | 'pending_approval' | 'approved' | 'rejected' | 'done';
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface GrowthApprovalDoc {
  id: string;
  ownerId: string;
  actionType: string;
  title: string;
  explanation?: string;
  targetUrl?: string;
  previewText?: string;
  contentHash: string;
  evidence?: string;
  riskLevel: 'low' | 'medium' | 'high';
  estimatedCostUsd?: number;
  status: 'pending' | 'approved' | 'rejected' | 'changes_requested' | 'executed';
  notes?: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface GrowthKeywordDoc {
  id: string;
  ownerId: string;
  keyword: string;
  language?: string;
  country?: string;
  intent: 'informational' | 'commercial' | 'transactional' | 'navigational';
  topicCluster: string;
  volumeLabel?: string;
  competitionLabel?: string;
  source: string;
  targetUrl?: string;
  opportunityScore: number;
  status: 'idea' | 'targeting' | 'ranked' | 'archived';
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export type GrowthContentType =
  | 'blog_article'
  | 'landing_page'
  | 'generator_description'
  | 'faq'
  | 'social_linkedin'
  | 'social_x'
  | 'social_facebook'
  | 'social_instagram'
  | 'social_pinterest'
  | 'outreach_email'
  | 'announcement';

export type GrowthContentStatus =
  | 'idea'
  | 'research'
  | 'outline'
  | 'draft'
  | 'review'
  | 'approved'
  | 'scheduled'
  | 'published'
  | 'updated'
  | 'archived';

export interface GrowthContentDoc {
  id: string;
  ownerId: string;
  contentType: GrowthContentType;
  title: string;
  slug?: string;
  metaTitle?: string;
  metaDescription?: string;
  mainKeyword?: string;
  secondaryKeywords?: string;
  searchIntent?: string;
  outline?: string;
  body?: string;
  internalLinks?: string;
  imageBrief?: string;
  targetUrl?: string;
  status: GrowthContentStatus;
  contentHash?: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface GrowthCompetitorDoc {
  id: string;
  ownerId: string;
  name: string;
  websiteUrl: string;
  category?: string;
  notes?: string;
  isActive: boolean;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface GrowthCompetitorObsDoc {
  id: string;
  ownerId: string;
  competitorId: string;
  sourceUrl?: string;
  category?: string;
  observation: string;
  relevance: 'low' | 'medium' | 'high';
  confidence: 'confirmed' | 'likely' | 'unverified';
  createdAt?: Timestamp | null;
}

export interface GrowthOutreachDoc {
  id: string;
  ownerId: string;
  organization: string;
  contactCategory?: string;
  websiteUrl?: string;
  publicContact?: string;
  relevanceNote?: string;
  draftMessage?: string;
  status: 'identified' | 'drafted' | 'pending_approval' | 'approved' | 'sent' | 'replied' | 'suppressed';
  optedOut: boolean;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface GrowthCampaignDoc {
  id: string;
  ownerId: string;
  name: string;
  objective: string;
  targetAudience?: string;
  targetKeywords?: string;
  targetPages?: string;
  status: 'planned' | 'active' | 'paused' | 'completed';
  startDate?: string;
  endDate?: string;
  resultsNote?: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface GrowthSettingsDoc {
  ownerId: string;
  aiEnabled: boolean;
  dailyTaskLimit: number;
  monthlyBudgetUsd: number;
  defaultLanguage?: string;
  dailyChecks?: boolean;
  weeklyResearch?: boolean;
  monthlyReports?: boolean;
  requirePublishApproval: boolean;
  requireOutreachApproval: boolean;
  requireSocialApproval: boolean;
  requireProdChangeApproval: boolean;
  notifyCriticalSeo?: boolean;
  notifyApprovals?: boolean;
  notifyBudget?: boolean;
  trackingEnabled: boolean;
  updatedAt?: Timestamp | null;
}

export interface GrowthActivityLogDoc {
  id: string;
  ownerId: string;
  actorType: 'owner' | 'agent' | 'system';
  action: string;
  details: string;
  createdAt?: Timestamp | null;
}
