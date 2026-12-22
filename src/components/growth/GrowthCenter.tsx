import { Component, type ReactNode, useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  LayoutDashboard,
  BarChart3,
  Lightbulb,
  SearchCheck,
  KeyRound,
  FileEdit,
  Layers,
  Radar,
  Share2,
  Mail,
  TrendingUp,
  Flag,
  ShieldCheck,
  FileText,
  Settings,
  Lock,
  LogOut,
  RefreshCw,
  Menu,
  X,
  AlertCircle,
  Sparkles,
} from 'lucide-react';
import { auth, googleProvider, isVerifiedOwner, OWNER_EMAIL, testFirestoreConnection } from '../../lib/firebase';
import {
  callGrowthAi,
  createOwnerDoc,
  deleteOwnerDoc,
  deleteTrafficEvent,
  fetchAllGrowthData,
  logActivity,
  saveSettings,
  updateOwnerDoc,
} from '../../lib/growthService';
import { computeContentHash } from '../../utils/growthCrypto';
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
  GrowthSection,
  GrowthSettingsDoc,
  GrowthTaskDoc,
  TrafficEventDoc,
} from '../../types/growth';
import GrowthTrafficTab from './GrowthTrafficTab';
import {
  ApprovalsTab,
  CampaignsTab,
  CompetitorsTab,
  ContentStudioTab,
  ConversionsTab,
  KeywordsTab,
  LandingPagesTab,
  OutreachTab,
  RecommendationsTab,
  ReportsTab,
  SettingsTab,
  SeoAuditTab,
  type GrowthOpsSharedProps,
} from './GrowthOpsTabs';

class GrowthErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean; message: string }> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error.message };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="max-w-xl mx-auto my-16 p-6 bg-[#FFFDF9] border border-rose-300 rounded-2xl space-y-3 text-center">
          <AlertCircle className="w-8 h-8 text-rose-700 mx-auto" />
          <h2 className="text-base font-extrabold text-stone-900">Growth Center encountered an error</h2>
          <p className="text-xs text-stone-700 break-words">{this.state.message}</p>
          <button
            type="button"
            onClick={() => this.setState({ hasError: false, message: '' })}
            className="px-4 py-2 rounded-lg bg-stone-900 text-amber-50 text-xs font-bold cursor-pointer"
          >
            Try Again
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

const NAV_ITEMS: { id: GrowthSection; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'traffic', label: 'Traffic Analytics', icon: BarChart3 },
  { id: 'approvals', label: 'Approval Center', icon: ShieldCheck },
  { id: 'recommendations', label: 'AI Recommendations', icon: Lightbulb },
  { id: 'seo', label: 'SEO Audit', icon: SearchCheck },
  { id: 'keywords', label: 'Keyword Research', icon: KeyRound },
  { id: 'content', label: 'Content Studio', icon: FileEdit },
  { id: 'landing_pages', label: 'Landing Pages', icon: Layers },
  { id: 'competitors', label: 'Competitors', icon: Radar },
  { id: 'social', label: 'Social Media', icon: Share2 },
  { id: 'outreach', label: 'Outreach', icon: Mail },
  { id: 'conversions', label: 'Conversions', icon: TrendingUp },
  { id: 'campaigns', label: 'Campaigns', icon: Flag },
  { id: 'reports', label: 'Reports', icon: FileText },
  { id: 'settings', label: 'Agent Settings', icon: Settings },
];

export default function GrowthCenter() {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [authError, setAuthError] = useState('');
  const [activeTab, setActiveTab] = useState<GrowthSection>('overview');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [loading, setLoading] = useState(false);
  const [aiBusy, setAiBusy] = useState(false);
  const [banner, setBanner] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const [traffic, setTraffic] = useState<TrafficEventDoc[]>([]);
  const [tasks, setTasks] = useState<GrowthTaskDoc[]>([]);
  const [recommendations, setRecommendations] = useState<GrowthRecommendationDoc[]>([]);
  const [approvals, setApprovals] = useState<GrowthApprovalDoc[]>([]);
  const [keywords, setKeywords] = useState<GrowthKeywordDoc[]>([]);
  const [content, setContent] = useState<GrowthContentDoc[]>([]);
  const [competitors, setCompetitors] = useState<GrowthCompetitorDoc[]>([]);
  const [competitorObs, setCompetitorObs] = useState<GrowthCompetitorObsDoc[]>([]);
  const [outreach, setOutreach] = useState<GrowthOutreachDoc[]>([]);
  const [campaigns, setCampaigns] = useState<GrowthCampaignDoc[]>([]);
  const [logs, setLogs] = useState<GrowthActivityLogDoc[]>([]);
  const [settings, setSettings] = useState<GrowthSettingsDoc | null>(null);

  useEffect(() => {
    void testFirestoreConnection();
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  const loadData = useCallback(async () => {
    if (!isVerifiedOwner(auth.currentUser)) return;
    setLoading(true);
    setBanner(null);
    try {
      const data = await fetchAllGrowthData();
      setTraffic(data.traffic);
      setTasks(data.tasks);
      setRecommendations(data.recommendations);
      setApprovals(data.approvals);
      setKeywords(data.keywords);
      setContent(data.content);
      setCompetitors(data.competitors);
      setCompetitorObs(data.competitorObs);
      setOutreach(data.outreach);
      setCampaigns(data.campaigns);
      setLogs(data.logs);
      setSettings(data.settings);
    } catch (err) {
      setBanner({ type: 'err', text: err instanceof Error ? err.message : 'Failed to load dashboard data.' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authReady && isVerifiedOwner(user)) {
      void loadData();
    }
  }, [authReady, user, loadData]);

  const handleSignIn = async () => {
    setAuthError('');
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Sign-in cancelled or failed.');
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
  };

  const handleRunAi: GrowthOpsSharedProps['onRunAi'] = async (action, context) => {
    setAiBusy(true);
    setBanner(null);
    try {
      const { result, model } = await callGrowthAi(action, context);
      const title = String(result.title || `AI ${action}`);
      const summary = String(result.summary || '');
      const evidenceType = (result.evidenceType as 'ai_suggestion' | 'estimate' | 'unverified') || 'ai_suggestion';
      await createOwnerDoc('growth_tasks', 'tsk', {
        taskType: action,
        title,
        description: context.slice(0, 500),
        status: 'awaiting_approval',
        priority: 'medium',
        source: model,
        outputSummary: summary.slice(0, 3500),
      });

      const items = Array.isArray(result.items) ? result.items : [];
      if (action === 'seo_recommendations' || action === 'conversion_review') {
        for (const it of items.slice(0, 6)) {
          const item = it as { heading?: string; detail?: string; targetUrl?: string; priority?: string };
          await createOwnerDoc('growth_recommendations', 'rec', {
            category: action === 'seo_recommendations' ? 'seo' : 'conversion',
            title: String(item.heading || title).slice(0, 180),
            description: String(item.detail || '').slice(0, 1800),
            evidence: summary.slice(0, 1000),
            evidenceType,
            suggestedAction: String(item.detail || '').slice(0, 1000),
            targetUrl: String(item.targetUrl || 'https://2qrcode.com/').slice(0, 240),
            priority: ['high', 'medium', 'low'].includes(String(item.priority)) ? String(item.priority) : 'medium',
            effort: 'medium',
            impact: 'medium',
            status: 'open',
          });
        }
      } else if (action === 'keyword_ideas') {
        for (const it of items.slice(0, 8)) {
          const item = it as { heading?: string; detail?: string; targetUrl?: string };
          await createOwnerDoc('growth_keywords', 'kw', {
            keyword: String(item.heading || '').slice(0, 140),
            intent: 'commercial',
            topicCluster: 'AI Suggested',
            volumeLabel: 'Unverified (AI suggestion)',
            source: model,
            targetUrl: String(item.targetUrl || 'https://2qrcode.com/').slice(0, 240),
            opportunityScore: 65,
            status: 'idea',
          });
        }
      } else if (result.draftText) {
        const draftBody = String(result.draftText).slice(0, 19000);
        const hash = await computeContentHash(draftBody);
        const cType =
          action === 'social_post'
            ? 'social_linkedin'
            : action === 'outreach_draft'
            ? 'outreach_email'
            : 'blog_article';
        await createOwnerDoc('growth_content', 'cnt', {
          contentType: cType,
          title: title.slice(0, 180),
          metaTitle: String(result.metaTitle || '').slice(0, 120),
          metaDescription: String(result.metaDescription || '').slice(0, 220),
          body: draftBody,
          status: 'draft',
          contentHash: hash,
        });
      }

      await logActivity('ai_task_completed', `${action} completed via ${model}: ${title}`, 'agent');
      await loadData();
      setBanner({ type: 'ok', text: `AI completed: ${title} (saved for your review — nothing published automatically).` });
    } catch (err) {
      setBanner({ type: 'err', text: err instanceof Error ? err.message : 'AI request failed.' });
    } finally {
      setAiBusy(false);
    }
  };

  if (!authReady) {
    return (
      <div className="max-w-md mx-auto py-24 px-4 text-center text-sm text-stone-700 font-semibold">
        Checking owner session...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-md mx-auto py-20 px-4">
        <div className="bg-[#FFFDF9] border-2 border-[#DFC7A0] rounded-3xl p-8 text-center space-y-5 shadow-[0_14px_40px_rgba(120,82,25,0.16)]">
          <div className="w-12 h-12 rounded-2xl bg-amber-100 border border-amber-700/30 text-amber-900 flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6" />
          </div>
          <div className="space-y-1.5">
            <h1 className="text-xl font-extrabold text-stone-900">Private Owner Access</h1>
            <p className="text-xs text-stone-600 leading-relaxed">
              The 2QRCode AI Growth Center &amp; live traffic analytics are restricted exclusively to the verified site owner account.
            </p>
          </div>
          {authError && (
            <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800">
              {authError}
            </div>
          )}
          <button
            type="button"
            onClick={() => void handleSignIn()}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 text-stone-950 border border-amber-700/30 font-extrabold text-sm cursor-pointer shadow-sm hover:brightness-105 transition"
          >
            Sign in with Owner Google Account
          </button>
          <p className="text-[10px] text-stone-500">
            Protected by verified Google identity &amp; database security rules ({OWNER_EMAIL}).
          </p>
        </div>
      </div>
    );
  }

  if (!isVerifiedOwner(user)) {
    return (
      <div className="max-w-md mx-auto py-20 px-4">
        <div className="bg-[#FFFDF9] border-2 border-rose-300 rounded-3xl p-8 text-center space-y-4 shadow-md">
          <Lock className="w-10 h-10 text-rose-700 mx-auto" />
          <h1 className="text-lg font-extrabold text-stone-900">Access Denied</h1>
          <p className="text-xs text-stone-700">
            Signed in as <strong>{user.email}</strong>. This private admin center belongs exclusively to the verified owner of 2qrcode.com.
          </p>
          <button
            type="button"
            onClick={() => void handleSignOut()}
            className="px-4 py-2 rounded-xl bg-stone-900 text-amber-50 text-xs font-bold cursor-pointer"
          >
            Sign Out
          </button>
        </div>
      </div>
    );
  }

  const sharedProps: GrowthOpsSharedProps = {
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
    settings,
    aiBusy,
    onRunAi: handleRunAi,
    onCreate: async (col, prefix, data, hasUpdatedAt = true) => {
      const id = await createOwnerDoc(col, prefix, data, hasUpdatedAt);
      await loadData();
      return id;
    },
    onUpdate: async (col, id, patch) => {
      await updateOwnerDoc(col, id, patch);
      await loadData();
    },
    onDelete: async (col, id) => {
      await deleteOwnerDoc(col, id);
      await loadData();
    },
    onSaveSettings: async (data) => {
      await saveSettings(data, Boolean(settings));
      await loadData();
    },
    onLog: async (action, details) => {
      await logActivity(action, details);
      await loadData();
    },
  };

  const pageViews = traffic.filter((e) => e.eventType === 'page_view').length;
  const uniqueSessions = new Set(traffic.map((e) => e.sessionId)).size;
  const qrExports = traffic.filter((e) => ['qr_downloaded', 'qr_copied', 'qr_printed', 'batch_zip_exported'].includes(e.eventType)).length;
  const pendingApprovals = approvals.filter((a) => a.status === 'pending').length;

  return (
    <GrowthErrorBoundary>
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-6 sm:py-8">
        {/* Top Bar */}
        <div className="bg-[#FFFDF9] border border-[#DFC7A0] rounded-2xl px-4 py-3 mb-5 flex flex-wrap items-center justify-between gap-3 shadow-xs">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileNavOpen((p) => !p)}
              className="lg:hidden p-2 rounded-lg border border-[#DFC7A0] bg-[#FBF2E3]"
              aria-label="Toggle Growth Center menu"
            >
              {mobileNavOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-lg font-black text-stone-900">AI Growth Center</h1>
                <span className="px-2 py-0.5 rounded bg-emerald-100 border border-emerald-300 text-emerald-900 text-[10px] font-bold uppercase">
                  Owner Only
                </span>
              </div>
              <p className="text-[11px] text-stone-600">Supervised Autonomy · Signed in as {user.email}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void loadData()}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FBF2E3] hover:bg-amber-100 border border-[#DFC7A0] text-xs font-bold cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
            <button
              type="button"
              onClick={() => void handleSignOut()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-stone-900 text-amber-50 text-xs font-bold cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Lock &amp; Sign Out</span>
            </button>
          </div>
        </div>

        {banner && (
          <div
            className={`mb-4 px-4 py-3 rounded-xl border text-xs font-semibold flex items-center justify-between gap-2 ${
              banner.type === 'ok'
                ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                : 'bg-rose-50 border-rose-300 text-rose-900'
            }`}
          >
            <span>{banner.text}</span>
            <button type="button" onClick={() => setBanner(null)} className="cursor-pointer"><X className="w-3.5 h-3.5" /></button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Sidebar */}
          <aside
            className={`lg:col-span-3 xl:col-span-2 bg-[#FFFDF9] border border-[#DFC7A0] rounded-2xl p-2 space-y-0.5 ${
              mobileNavOpen ? 'block' : 'hidden lg:block'
            }`}
          >
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.id);
                    setMobileNavOpen(false);
                  }}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs font-bold text-left transition-colors cursor-pointer ${
                    active
                      ? 'bg-amber-400 text-stone-950 border border-amber-700/30'
                      : 'text-stone-700 hover:bg-[#FBF2E3]'
                  }`}
                >
                  <span className="flex items-center gap-2 truncate">
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.id === 'approvals' && pendingApprovals > 0 && (
                    <span className="px-1.5 py-0.5 rounded-full bg-rose-700 text-white text-[9px] font-black">
                      {pendingApprovals}
                    </span>
                  )}
                </button>
              );
            })}
          </aside>

          {/* Content */}
          <section className="lg:col-span-9 xl:col-span-10 min-w-0">
            {activeTab === 'overview' && (
              <div className="space-y-5">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                  <div className="bg-[#FFFDF9] border border-[#DFC7A0] rounded-2xl p-4 space-y-1">
                    <div className="text-[10px] uppercase font-bold text-stone-500">Page Views (Real)</div>
                    <div className="text-2xl font-black text-stone-900">{pageViews}</div>
                    <button type="button" onClick={() => setActiveTab('traffic')} className="text-[11px] font-bold text-amber-800 hover:underline cursor-pointer">Open Traffic &rarr;</button>
                  </div>
                  <div className="bg-[#FFFDF9] border border-[#DFC7A0] rounded-2xl p-4 space-y-1">
                    <div className="text-[10px] uppercase font-bold text-stone-500">Unique Sessions</div>
                    <div className="text-2xl font-black text-stone-900">{uniqueSessions}</div>
                    <div className="text-[10px] text-stone-500">Anonymous per-tab ID</div>
                  </div>
                  <div className="bg-[#FFFDF9] border border-[#DFC7A0] rounded-2xl p-4 space-y-1">
                    <div className="text-[10px] uppercase font-bold text-stone-500">QR Exports / Actions</div>
                    <div className="text-2xl font-black text-stone-900">{qrExports}</div>
                    <div className="text-[10px] text-stone-500">Download, copy, print, ZIP</div>
                  </div>
                  <div className="bg-[#FFFDF9] border border-[#DFC7A0] rounded-2xl p-4 space-y-1">
                    <div className="text-[10px] uppercase font-bold text-stone-500">Awaiting Approval</div>
                    <div className="text-2xl font-black text-amber-900">{pendingApprovals}</div>
                    <button type="button" onClick={() => setActiveTab('approvals')} className="text-[11px] font-bold text-amber-800 hover:underline cursor-pointer">Review Queue &rarr;</button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-[#FFFDF9] border border-[#DFC7A0] rounded-2xl p-5 space-y-2.5">
                    <div className="text-xs font-extrabold uppercase tracking-wider text-amber-900">External Integrations Status</div>
                    <div className="space-y-1.5 text-xs">
                      <div className="flex justify-between py-1 border-b border-[#EFE0C4]"><span>Live First-Party Traffic</span><span className="font-bold text-emerald-800">Connected</span></div>
                      <div className="flex justify-between py-1 border-b border-[#EFE0C4]"><span>Google Search Console</span><span className="font-bold text-stone-500">Disconnected</span></div>
                      <div className="flex justify-between py-1 border-b border-[#EFE0C4]"><span>Google Analytics 4</span><span className="font-bold text-stone-500">Disconnected</span></div>
                      <div className="flex justify-between py-1"><span>Paid Subscriptions / MRR</span><span className="font-bold text-stone-500">Inactive (Free-First)</span></div>
                    </div>
                  </div>

                  <div className="bg-[#FFFDF9] border border-[#DFC7A0] rounded-2xl p-5 space-y-2.5">
                    <div className="text-xs font-extrabold uppercase tracking-wider text-amber-900">AI Activity Summary</div>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="p-2.5 rounded-xl bg-[#FBF2E3]"><strong>{tasks.length}</strong> AI Tasks</div>
                      <div className="p-2.5 rounded-xl bg-[#FBF2E3]"><strong>{recommendations.length}</strong> Recommendations</div>
                      <div className="p-2.5 rounded-xl bg-[#FBF2E3]"><strong>{keywords.length}</strong> Keywords</div>
                      <div className="p-2.5 rounded-xl bg-[#FBF2E3]"><strong>{content.length}</strong> Content Drafts</div>
                    </div>
                    <button
                      type="button"
                      disabled={aiBusy}
                      onClick={() => void handleRunAi('seo_recommendations', `Current traffic events: ${traffic.length}, page views: ${pageViews}, QR exports: ${qrExports}.`)}
                      className="w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-amber-400 text-stone-950 border border-amber-700/30 text-xs font-extrabold cursor-pointer disabled:opacity-50"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>{aiBusy ? 'Analyzing...' : 'Run AI Growth Check'}</span>
                    </button>
                  </div>
                </div>

                <div className="bg-[#FFFDF9] border border-[#DFC7A0] rounded-2xl p-5 space-y-3">
                  <div className="text-xs font-extrabold uppercase tracking-wider text-amber-900">Latest Activity Log</div>
                  {logs.length === 0 ? (
                    <p className="text-xs text-stone-500">No owner/agent activity logged yet.</p>
                  ) : (
                    <div className="space-y-1.5 text-xs">
                      {logs.slice(0, 10).map((l) => (
                        <div key={l.id} className="flex flex-wrap justify-between gap-2 py-1.5 border-b border-[#EFE0C4] last:border-0">
                          <span><strong className="uppercase text-[10px] text-amber-900 mr-1.5">[{l.actorType}]</strong>{l.details}</span>
                          <span className="font-mono text-[10px] text-stone-500">{l.action}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'traffic' && (
              <GrowthTrafficTab
                events={traffic}
                onDeleteEvent={async (id) => {
                  await deleteTrafficEvent(id);
                  await loadData();
                }}
              />
            )}
            {activeTab === 'recommendations' && <RecommendationsTab {...sharedProps} />}
            {activeTab === 'seo' && <SeoAuditTab {...sharedProps} />}
            {activeTab === 'keywords' && <KeywordsTab {...sharedProps} />}
            {activeTab === 'content' && <ContentStudioTab {...sharedProps} />}
            {activeTab === 'landing_pages' && <LandingPagesTab />}
            {activeTab === 'competitors' && <CompetitorsTab {...sharedProps} />}
            {activeTab === 'social' && <ContentStudioTab {...sharedProps} filterSocial />}
            {activeTab === 'outreach' && <OutreachTab {...sharedProps} />}
            {activeTab === 'conversions' && <ConversionsTab {...sharedProps} />}
            {activeTab === 'campaigns' && <CampaignsTab {...sharedProps} />}
            {activeTab === 'approvals' && <ApprovalsTab {...sharedProps} />}
            {activeTab === 'reports' && <ReportsTab {...sharedProps} />}
            {activeTab === 'settings' && <SettingsTab {...sharedProps} />}
          </section>
        </div>
      </div>
    </GrowthErrorBoundary>
  );
}
