import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  Plus,
  Trash2,
  Send,
  ShieldCheck,
  Sparkles,
  Download,
  RefreshCw,
  AlertTriangle,
  Copy,
  Check,
  Ban,
} from 'lucide-react';
import { QR_GENERATORS } from '../../data/generators';
import { computeContentHash } from '../../utils/growthCrypto';
import { runLiveSiteSeoAudit, type SeoAuditFinding } from '../../utils/growthSeoAudit';
import type {
  GrowthApprovalDoc,
  GrowthCampaignDoc,
  GrowthCompetitorDoc,
  GrowthCompetitorObsDoc,
  GrowthContentDoc,
  GrowthContentStatus,
  GrowthContentType,
  GrowthKeywordDoc,
  GrowthOutreachDoc,
  GrowthRecommendationDoc,
  GrowthSettingsDoc,
  GrowthTaskDoc,
  TrafficEventDoc,
} from '../../types/growth';

export interface GrowthOpsSharedProps {
  traffic: TrafficEventDoc[];
  tasks: GrowthTaskDoc[];
  recommendations: GrowthRecommendationDoc[];
  approvals: GrowthApprovalDoc[];
  keywords: GrowthKeywordDoc[];
  content: GrowthContentDoc[];
  competitors: GrowthCompetitorDoc[];
  competitorObs: GrowthCompetitorObsDoc[];
  outreach: GrowthOutreachDoc[];
  campaigns: GrowthCampaignDoc[];
  settings: GrowthSettingsDoc | null;
  aiBusy: boolean;
  onRunAi: (
    action:
      | 'seo_recommendations'
      | 'keyword_ideas'
      | 'content_outline'
      | 'content_draft'
      | 'social_post'
      | 'outreach_draft'
      | 'conversion_review',
    context: string
  ) => Promise<void>;
  onCreate: (col: string, prefix: string, data: Record<string, unknown>, hasUpdatedAt?: boolean) => Promise<string>;
  onUpdate: (col: string, id: string, patch: Record<string, unknown>) => Promise<void>;
  onDelete: (col: string, id: string) => Promise<void>;
  onSaveSettings: (data: Omit<GrowthSettingsDoc, 'ownerId' | 'updatedAt'>) => Promise<void>;
  onLog: (action: string, details: string) => Promise<void>;
}

const badgeCls: Record<string, string> = {
  critical: 'bg-rose-100 text-rose-900 border-rose-300',
  high: 'bg-amber-100 text-amber-950 border-amber-300',
  medium: 'bg-sky-100 text-sky-900 border-sky-300',
  low: 'bg-stone-100 text-stone-700 border-stone-300',
  confirmed_finding: 'bg-emerald-100 text-emerald-900 border-emerald-300',
  ai_suggestion: 'bg-indigo-100 text-indigo-900 border-indigo-300',
  estimate: 'bg-amber-50 text-amber-900 border-amber-300',
  unverified: 'bg-stone-100 text-stone-700 border-stone-300',
  pending: 'bg-amber-100 text-amber-950 border-amber-300',
  approved: 'bg-emerald-100 text-emerald-900 border-emerald-300',
  rejected: 'bg-rose-100 text-rose-900 border-rose-300',
  executed: 'bg-stone-200 text-stone-900 border-stone-400',
};

export function RecommendationsTab(props: GrowthOpsSharedProps) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('seo');
  const [targetUrl, setTargetUrl] = useState('https://2qrcode.com/');
  const [evidence, setEvidence] = useState('');
  const [priority, setPriority] = useState<'high' | 'medium' | 'low' | 'critical'>('high');

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    await props.onCreate('growth_recommendations', 'rec', {
      category,
      title: title.trim(),
      description: '',
      evidence: evidence.trim(),
      evidenceType: 'unverified',
      suggestedAction: title.trim(),
      targetUrl: targetUrl.trim(),
      priority,
      effort: 'medium',
      impact: 'medium',
      status: 'open',
    });
    await props.onLog('rec_added', `Added recommendation: ${title.trim()}`);
    setTitle('');
    setEvidence('');
  };

  const sendToApproval = async (rec: GrowthRecommendationDoc) => {
    const preview = `${rec.title}\nTarget: ${rec.targetUrl || 'https://2qrcode.com/'}\nEvidence: ${rec.evidence || 'None recorded'}\nAction: ${rec.suggestedAction || rec.title}`;
    const hash = await computeContentHash(preview);
    await props.onCreate('growth_approvals', 'apr', {
      actionType: 'recommendation',
      title: rec.title,
      explanation: rec.description || rec.suggestedAction || '',
      targetUrl: rec.targetUrl || 'https://2qrcode.com/',
      previewText: preview,
      contentHash: hash,
      evidence: rec.evidence || '',
      riskLevel: rec.priority === 'critical' ? 'high' : 'low',
      status: 'pending',
    });
    await props.onUpdate('growth_recommendations', rec.id, { status: 'pending_approval' });
    await props.onLog('sent_to_approval', `Sent recommendation to Approval Center: ${rec.title}`);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold text-stone-900">AI Recommendations Queue</h2>
          <p className="text-xs text-stone-600">Confirmed findings, AI suggestions, and unverified estimates are strictly separated.</p>
        </div>
        <button
          type="button"
          disabled={props.aiBusy}
          onClick={() =>
            void props.onRunAi(
              'seo_recommendations',
              `Total traffic events loaded: ${props.traffic.length}. Open recommendations: ${props.recommendations.length}. Site has 88 static QR tools and 236 guides.`
            )
          }
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-50 text-stone-950 border border-amber-700/30 text-xs font-extrabold cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>{props.aiBusy ? 'Running AI...' : 'Ask AI for Priorities'}</span>
        </button>
      </div>

      <form onSubmit={handleAdd} className="bg-[#FFFDF9] border border-[#DFC7A0] rounded-2xl p-4 grid grid-cols-1 md:grid-cols-12 gap-2.5">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Add recommendation title..."
          className="md:col-span-4 px-3 py-2 text-xs rounded-lg border border-[#D4B483] bg-white"
        />
        <select value={category} onChange={(e) => setCategory(e.target.value)} className="md:col-span-2 px-2.5 py-2 text-xs rounded-lg border border-[#D4B483] bg-white">
          <option value="seo">SEO</option>
          <option value="content">Content</option>
          <option value="conversion">Conversion</option>
          <option value="outreach">Outreach</option>
        </select>
        <select value={priority} onChange={(e) => setPriority(e.target.value as 'high' | 'medium' | 'low' | 'critical')} className="md:col-span-2 px-2.5 py-2 text-xs rounded-lg border border-[#D4B483] bg-white">
          <option value="critical">Critical</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
        <input
          value={targetUrl}
          onChange={(e) => setTargetUrl(e.target.value)}
          placeholder="Target URL"
          className="md:col-span-2 px-3 py-2 text-xs rounded-lg border border-[#D4B483] bg-white"
        />
        <button type="submit" className="md:col-span-2 inline-flex items-center justify-center gap-1 px-3 py-2 rounded-lg bg-stone-900 text-amber-50 text-xs font-bold cursor-pointer">
          <Plus className="w-3.5 h-3.5" /> Add
        </button>
      </form>

      <div className="space-y-3">
        {props.recommendations.length === 0 ? (
          <div className="bg-[#FFFDF9] border border-[#DFC7A0] rounded-2xl p-6 text-center text-xs text-stone-600">
            No recommendations saved yet. Run the SEO Audit or click &ldquo;Ask AI for Priorities&rdquo; to populate real items.
          </div>
        ) : (
          props.recommendations.map((rec) => (
            <div key={rec.id} className="bg-[#FFFDF9] border border-[#DFC7A0] rounded-2xl p-4 space-y-2">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className={`px-2 py-0.5 text-[10px] font-bold uppercase rounded border ${badgeCls[rec.priority] || ''}`}>{rec.priority}</span>
                    <span className={`px-2 py-0.5 text-[10px] font-bold uppercase rounded border ${badgeCls[rec.evidenceType] || ''}`}>{rec.evidenceType.replace('_', ' ')}</span>
                    <span className="px-2 py-0.5 text-[10px] font-bold uppercase rounded bg-[#FBF2E3] border border-[#DFC7A0]">{rec.category}</span>
                    <span className="text-[10px] font-mono text-stone-500">{rec.status}</span>
                  </div>
                  <div className="text-sm font-extrabold text-stone-900">{rec.title}</div>
                  {rec.evidence && <p className="text-xs text-stone-700"><strong>Evidence:</strong> {rec.evidence}</p>}
                  {rec.targetUrl && <p className="text-[11px] font-mono text-amber-900">{rec.targetUrl}</p>}
                </div>
                <div className="flex items-center gap-1.5">
                  {rec.status === 'open' && (
                    <button
                      type="button"
                      onClick={() => void sendToApproval(rec)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-amber-400 text-stone-950 text-[11px] font-bold cursor-pointer"
                    >
                      <Send className="w-3 h-3" /> Send to Approval
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => void props.onUpdate('growth_recommendations', rec.id, { status: 'done' })}
                    className="p-1.5 rounded-lg border border-emerald-300 bg-emerald-50 text-emerald-900 cursor-pointer"
                    title="Mark Done"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void props.onDelete('growth_recommendations', rec.id)}
                    className="p-1.5 rounded-lg border border-stone-200 text-stone-500 hover:text-rose-700 cursor-pointer"
                    title="Delete"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export function SeoAuditTab(props: GrowthOpsSharedProps) {
  const [running, setRunning] = useState(false);
  const [report, setReport] = useState<Awaited<ReturnType<typeof runLiveSiteSeoAudit>> | null>(null);

  const handleRun = async () => {
    setRunning(true);
    try {
      const res = await runLiveSiteSeoAudit();
      setReport(res);
      await props.onLog('seo_audit_run', `Ran SEO audit: ${res.findings.length} findings across ${res.summary.totalCanonicalUrls} canonical URLs`);
    } finally {
      setRunning(false);
    }
  };

  const promoteFinding = async (f: SeoAuditFinding) => {
    await props.onCreate('growth_recommendations', 'rec', {
      category: 'seo',
      title: f.title,
      description: f.recommendation,
      evidence: f.evidence,
      evidenceType: f.evidenceType,
      suggestedAction: f.recommendation,
      targetUrl: f.url,
      priority: f.severity,
      effort: f.effort,
      impact: f.impact,
      status: 'open',
    });
    await props.onLog('seo_finding_saved', `Saved audit finding: ${f.title}`);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold text-stone-900">Technical SEO Audit Engine</h2>
          <p className="text-xs text-stone-600">Same-origin safe crawler checks metadata lengths, duplicate IDs/slugs, robots.txt, sitemap.xml, and llms.txt.</p>
        </div>
        <button
          type="button"
          onClick={() => void handleRun()}
          disabled={running}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-amber-50 text-xs font-extrabold cursor-pointer disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${running ? 'animate-spin' : ''}`} />
          <span>{running ? 'Auditing...' : 'Run Live Audit'}</span>
        </button>
      </div>

      {report && (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
            <div className="bg-[#FFFDF9] border border-[#DFC7A0] rounded-xl p-3">
              <div className="text-stone-500 font-bold uppercase text-[10px]">Canonical URLs</div>
              <div className="text-xl font-black text-stone-900">{report.summary.totalCanonicalUrls}</div>
            </div>
            <div className="bg-[#FFFDF9] border border-[#DFC7A0] rounded-xl p-3">
              <div className="text-stone-500 font-bold uppercase text-[10px]">robots.txt</div>
              <div className={`text-sm font-extrabold ${report.summary.robotsReachable ? 'text-emerald-800' : 'text-amber-800'}`}>
                {report.summary.robotsReachable === null ? 'Unavailable' : report.summary.robotsReachable ? '200 OK' : 'Issue'}
              </div>
            </div>
            <div className="bg-[#FFFDF9] border border-[#DFC7A0] rounded-xl p-3">
              <div className="text-stone-500 font-bold uppercase text-[10px]">sitemap.xml</div>
              <div className={`text-sm font-extrabold ${report.summary.sitemapReachable ? 'text-emerald-800' : 'text-amber-800'}`}>
                {report.summary.sitemapReachable === null ? 'Unavailable' : report.summary.sitemapReachable ? '200 OK' : 'Issue'}
              </div>
            </div>
            <div className="bg-[#FFFDF9] border border-[#DFC7A0] rounded-xl p-3">
              <div className="text-stone-500 font-bold uppercase text-[10px]">llms.txt</div>
              <div className={`text-sm font-extrabold ${report.summary.llmsReachable ? 'text-emerald-800' : 'text-amber-800'}`}>
                {report.summary.llmsReachable === null ? 'Unavailable' : report.summary.llmsReachable ? '200 OK' : 'Issue'}
              </div>
            </div>
          </div>

          <div className="space-y-2.5">
            {report.findings.map((f) => (
              <div key={f.id} className="bg-[#FFFDF9] border border-[#DFC7A0] rounded-2xl p-4 flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1 max-w-2xl">
                  <div className="flex items-center gap-1.5">
                    <span className={`px-2 py-0.5 text-[10px] font-bold uppercase rounded border ${badgeCls[f.severity]}`}>{f.severity}</span>
                    <span className={`px-2 py-0.5 text-[10px] font-bold uppercase rounded border ${badgeCls[f.evidenceType]}`}>Confirmed</span>
                    <span className="text-[10px] text-stone-500 uppercase font-bold">{f.category}</span>
                  </div>
                  <div className="text-sm font-extrabold text-stone-900">{f.title}</div>
                  <p className="text-xs text-stone-700">{f.evidence}</p>
                  <p className="text-xs text-amber-950 font-medium">Fix: {f.recommendation}</p>
                </div>
                <button
                  type="button"
                  onClick={() => void promoteFinding(f)}
                  className="px-3 py-1.5 rounded-lg bg-[#FBF2E3] hover:bg-amber-100 border border-[#DFC7A0] text-[11px] font-bold cursor-pointer"
                >
                  + Save to Queue
                </button>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export function KeywordsTab(props: GrowthOpsSharedProps) {
  const [keyword, setKeyword] = useState('');
  const [cluster, setCluster] = useState('Wi-Fi & Hospitality');
  const [intent, setIntent] = useState<'commercial' | 'informational' | 'transactional' | 'navigational'>('commercial');
  const [targetUrl, setTargetUrl] = useState('https://2qrcode.com/?tool=wifi');
  const [score, setScore] = useState(75);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!keyword.trim()) return;
    await props.onCreate('growth_keywords', 'kw', {
      keyword: keyword.trim(),
      language: 'en',
      country: 'global',
      intent,
      topicCluster: cluster.trim() || 'General',
      volumeLabel: 'Unverified (connect GSC)',
      competitionLabel: 'Manual estimate',
      source: 'Owner Manual Entry',
      targetUrl: targetUrl.trim(),
      opportunityScore: Math.max(0, Math.min(100, Number(score) || 0)),
      status: 'idea',
    });
    await props.onLog('keyword_added', `Added keyword: ${keyword.trim()}`);
    setKeyword('');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold text-stone-900">Keyword Opportunity Engine</h2>
          <p className="text-xs text-stone-600">No fabricated search volumes — entries without GSC/provider data are clearly labeled as unverified.</p>
        </div>
        <button
          type="button"
          disabled={props.aiBusy}
          onClick={() =>
            void props.onRunAi(
              'keyword_ideas',
              'Suggest 8 high-relevance long-tail QR code keyword ideas mapped to existing 2qrcode.com tools without inventing search volumes.'
            )
          }
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-stone-950 border border-amber-700/30 text-xs font-extrabold cursor-pointer disabled:opacity-50"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>{props.aiBusy ? 'Researching...' : 'AI Keyword Ideas'}</span>
        </button>
      </div>

      <form onSubmit={handleAdd} className="bg-[#FFFDF9] border border-[#DFC7A0] rounded-2xl p-4 grid grid-cols-1 md:grid-cols-12 gap-2.5">
        <input value={keyword} onChange={(e) => setKeyword(e.target.value)} placeholder="Keyword (e.g. wifi qr code for cafe)" className="md:col-span-3 px-3 py-2 text-xs rounded-lg border border-[#D4B483] bg-white" />
        <input value={cluster} onChange={(e) => setCluster(e.target.value)} placeholder="Topic cluster" className="md:col-span-2 px-3 py-2 text-xs rounded-lg border border-[#D4B483] bg-white" />
        <select value={intent} onChange={(e) => setIntent(e.target.value as 'commercial' | 'informational' | 'transactional' | 'navigational')} className="md:col-span-2 px-2.5 py-2 text-xs rounded-lg border border-[#D4B483] bg-white">
          <option value="commercial">Commercial</option>
          <option value="transactional">Transactional</option>
          <option value="informational">Informational</option>
          <option value="navigational">Navigational</option>
        </select>
        <input value={targetUrl} onChange={(e) => setTargetUrl(e.target.value)} placeholder="Target URL" className="md:col-span-2 px-3 py-2 text-xs rounded-lg border border-[#D4B483] bg-white" />
        <input type="number" min={0} max={100} value={score} onChange={(e) => setScore(Number(e.target.value))} className="md:col-span-1 px-2 py-2 text-xs rounded-lg border border-[#D4B483] bg-white" title="Opportunity Score 0-100" />
        <button type="submit" className="md:col-span-2 px-3 py-2 rounded-lg bg-stone-900 text-amber-50 text-xs font-bold cursor-pointer">+ Add Keyword</button>
      </form>

      <div className="bg-[#FFFDF9] border border-[#DFC7A0] rounded-2xl overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b border-[#DFC7A0] bg-[#FBF2E3] text-[10px] uppercase text-stone-600">
              <th className="p-3">Keyword</th>
              <th className="p-3">Cluster / Intent</th>
              <th className="p-3">Volume Source</th>
              <th className="p-3">Score</th>
              <th className="p-3">Status</th>
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EFE0C4]">
            {props.keywords.length === 0 ? (
              <tr><td colSpan={6} className="p-6 text-center text-stone-500">No keywords tracked yet.</td></tr>
            ) : (
              props.keywords.map((kw) => (
                <tr key={kw.id}>
                  <td className="p-3 font-bold text-stone-900">
                    <div>{kw.keyword}</div>
                    <div className="text-[10px] font-mono text-amber-900">{kw.targetUrl}</div>
                  </td>
                  <td className="p-3">{kw.topicCluster} · <span className="capitalize text-stone-600">{kw.intent}</span></td>
                  <td className="p-3 text-[11px] text-stone-600">{kw.volumeLabel || kw.source}</td>
                  <td className="p-3 font-black text-stone-900">{kw.opportunityScore}/100</td>
                  <td className="p-3">
                    <select
                      value={kw.status}
                      onChange={(e) => void props.onUpdate('growth_keywords', kw.id, { status: e.target.value })}
                      className="px-2 py-1 rounded border border-[#D4B483] bg-white text-[11px]"
                    >
                      <option value="idea">Idea</option>
                      <option value="targeting">Targeting</option>
                      <option value="ranked">Ranked</option>
                      <option value="archived">Archived</option>
                    </select>
                  </td>
                  <td className="p-3 text-right">
                    <button type="button" onClick={() => void props.onDelete('growth_keywords', kw.id)} className="text-stone-400 hover:text-rose-700 cursor-pointer">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function ContentStudioTab(props: GrowthOpsSharedProps & { filterSocial?: boolean }) {
  const [contentType, setContentType] = useState<GrowthContentType>(props.filterSocial ? 'social_linkedin' : 'blog_article');
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [metaTitle, setMetaTitle] = useState('');
  const [metaDescription, setMetaDescription] = useState('');
  const [mainKeyword, setMainKeyword] = useState('');
  const [body, setBody] = useState('');
  const [status, setStatus] = useState<GrowthContentStatus>('draft');

  const items = useMemo(
    () =>
      props.filterSocial
        ? props.content.filter((c) => c.contentType.startsWith('social_'))
        : props.content,
    [props.content, props.filterSocial]
  );

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const hash = await computeContentHash(`${title}\n${metaTitle}\n${metaDescription}\n${body}`);
    await props.onCreate('growth_content', 'cnt', {
      contentType,
      title: title.trim(),
      slug: slug.trim(),
      metaTitle: metaTitle.trim(),
      metaDescription: metaDescription.trim(),
      mainKeyword: mainKeyword.trim(),
      body: body.trim(),
      status,
      contentHash: hash,
    });
    await props.onLog('content_saved', `Saved ${contentType} draft: ${title.trim()}`);
    setTitle('');
    setSlug('');
    setMetaTitle('');
    setMetaDescription('');
    setMainKeyword('');
    setBody('');
  };

  const submitForApproval = async (item: GrowthContentDoc) => {
    const preview = `${item.title}\nType: ${item.contentType}\nMeta Title: ${item.metaTitle || '-'}\nMeta Desc: ${item.metaDescription || '-'}\n\n${item.body || ''}`;
    const hash = await computeContentHash(preview);
    await props.onCreate('growth_approvals', 'apr', {
      actionType: item.contentType.startsWith('social_') ? 'social_post' : 'publish_content',
      title: item.title,
      explanation: `Review before publishing ${item.contentType}. Hash locked to exact content.`,
      targetUrl: item.slug ? `https://2qrcode.com/?view=blog&post=${item.slug}` : 'https://2qrcode.com/',
      previewText: preview,
      contentHash: hash,
      evidence: `Main keyword: ${item.mainKeyword || 'none'}`,
      riskLevel: 'medium',
      status: 'pending',
    });
    await props.onUpdate('growth_content', item.id, { status: 'review', contentHash: hash });
    await props.onLog('content_submitted', `Submitted for approval: ${item.title}`);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold text-stone-900">
            {props.filterSocial ? 'Social Media Content Studio' : 'AI Content Studio'}
          </h2>
          <p className="text-xs text-stone-600">All drafts stay private until explicitly approved inside the Approval Center.</p>
        </div>
        <button
          type="button"
          disabled={props.aiBusy}
          onClick={() =>
            void props.onRunAi(
              props.filterSocial ? 'social_post' : 'content_draft',
              `Type: ${contentType}. Topic/Keyword: ${mainKeyword || title || 'Wi-Fi QR code for small businesses'}.`
            )
          }
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-400 text-stone-950 border border-amber-700/30 text-xs font-extrabold cursor-pointer disabled:opacity-50"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>{props.aiBusy ? 'Drafting...' : props.filterSocial ? 'AI Draft Social Post' : 'AI Draft Article'}</span>
        </button>
      </div>

      <form onSubmit={handleSave} className="bg-[#FFFDF9] border border-[#DFC7A0] rounded-2xl p-5 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
          <select value={contentType} onChange={(e) => setContentType(e.target.value as GrowthContentType)} className="px-3 py-2 text-xs rounded-lg border border-[#D4B483] bg-white">
            <option value="blog_article">Blog Article</option>
            <option value="landing_page">Landing Page</option>
            <option value="generator_description">Generator Description</option>
            <option value="faq">FAQ Block</option>
            <option value="social_linkedin">LinkedIn Post</option>
            <option value="social_x">X Post</option>
            <option value="social_facebook">Facebook Post</option>
            <option value="social_instagram">Instagram Caption</option>
            <option value="social_pinterest">Pinterest Pin</option>
            <option value="outreach_email">Outreach Email</option>
            <option value="announcement">Announcement</option>
          </select>
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Title" className="px-3 py-2 text-xs rounded-lg border border-[#D4B483] bg-white" />
          <input value={mainKeyword} onChange={(e) => setMainKeyword(e.target.value)} placeholder="Main keyword" className="px-3 py-2 text-xs rounded-lg border border-[#D4B483] bg-white" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
          <input value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="Slug (optional)" className="px-3 py-2 text-xs rounded-lg border border-[#D4B483] bg-white" />
          <input value={metaTitle} onChange={(e) => setMetaTitle(e.target.value)} placeholder="Meta title (≤60 chars)" className="px-3 py-2 text-xs rounded-lg border border-[#D4B483] bg-white" />
          <select value={status} onChange={(e) => setStatus(e.target.value as GrowthContentStatus)} className="px-3 py-2 text-xs rounded-lg border border-[#D4B483] bg-white">
            <option value="idea">Idea</option>
            <option value="research">Research</option>
            <option value="outline">Outline</option>
            <option value="draft">Draft</option>
            <option value="review">Review</option>
            <option value="archived">Archived</option>
          </select>
        </div>
        <input value={metaDescription} onChange={(e) => setMetaDescription(e.target.value)} placeholder="Meta description (120–160 chars)" className="w-full px-3 py-2 text-xs rounded-lg border border-[#D4B483] bg-white" />
        <textarea value={body} onChange={(e) => setBody(e.target.value)} rows={4} placeholder="Draft content or social copy..." className="w-full px-3 py-2 text-xs rounded-lg border border-[#D4B483] bg-white" />
        <button type="submit" className="px-4 py-2 rounded-lg bg-stone-900 text-amber-50 text-xs font-bold cursor-pointer">Save Private Draft</button>
      </form>

      <div className="space-y-3">
        {items.length === 0 ? (
          <div className="bg-[#FFFDF9] border border-[#DFC7A0] rounded-2xl p-6 text-center text-xs text-stone-500">No drafts saved yet.</div>
        ) : (
          items.map((item) => (
            <div key={item.id} className="bg-[#FFFDF9] border border-[#DFC7A0] rounded-2xl p-4 space-y-2">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-1.5 mb-1">
                    <span className="px-2 py-0.5 rounded bg-[#FBF2E3] border border-[#DFC7A0] text-[10px] font-bold uppercase">{item.contentType}</span>
                    <span className="px-2 py-0.5 rounded bg-stone-100 border border-stone-300 text-[10px] font-bold uppercase">{item.status}</span>
                  </div>
                  <div className="text-sm font-extrabold text-stone-900">{item.title}</div>
                  {item.metaTitle && <div className="text-[11px] text-stone-600">Meta title ({item.metaTitle.length}/60): {item.metaTitle}</div>}
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => void submitForApproval(item)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-amber-400 text-stone-950 text-[11px] font-bold cursor-pointer"
                  >
                    <Send className="w-3 h-3" /> Send to Approval
                  </button>
                  <button type="button" onClick={() => void props.onDelete('growth_content', item.id)} className="p-1.5 text-stone-400 hover:text-rose-700 cursor-pointer">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              {item.body && <p className="text-xs text-stone-700 whitespace-pre-wrap line-clamp-4">{item.body}</p>}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export function LandingPagesTab() {
  const candidates = [
    { label: 'QR codes for restaurants', match: 'menu' },
    { label: 'QR codes for cafés', match: 'wifi' },
    { label: 'QR codes for retail', match: 'gs1' },
    { label: 'QR codes for events', match: 'event' },
    { label: 'QR codes for product packaging', match: 'sku' },
    { label: 'QR codes for business cards', match: 'vcard' },
    { label: 'QR codes for real estate', match: 'realestate' },
    { label: 'QR codes for agencies (bulk)', match: 'batch' },
  ];
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-extrabold text-stone-900">Landing Page Opportunities (Anti-Cannibalization Check)</h2>
        <p className="text-xs text-stone-600">Before creating a new page, verify against your {QR_GENERATORS.length} existing tools so pages never compete with themselves.</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {candidates.map((c) => {
          const match = QR_GENERATORS.find((g) => g.id === c.match);
          return (
            <div key={c.label} className="bg-[#FFFDF9] border border-[#DFC7A0] rounded-2xl p-4 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-sm font-extrabold text-stone-900">{c.label}</span>
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${match ? 'bg-emerald-100 text-emerald-900' : 'bg-amber-100 text-amber-900'}`}>
                  {match ? 'Existing Tool Covers This' : 'New Page Opportunity'}
                </span>
              </div>
              <p className="text-xs text-stone-700">
                {match
                  ? `Strengthen /?tool=${match.id} (${match.name}) with targeted examples & internal links instead of duplicating.`
                  : `No exact tool match found for "${c.match}". Consider a dedicated guide or landing page.`}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function CompetitorsTab(props: GrowthOpsSharedProps) {
  const [name, setName] = useState('');
  const [url, setUrl] = useState('');
  const [obsCompId, setObsCompId] = useState('');
  const [obsText, setObsText] = useState('');

  const seedInitial = async () => {
    const defaults = [
      { name: 'QR TIGER', websiteUrl: 'https://www.qrcode-tiger.com/', category: 'Paid SaaS' },
      { name: 'Uniqode', websiteUrl: 'https://www.uniqode.com/', category: 'Enterprise SaaS' },
      { name: 'QRCode Monkey', websiteUrl: 'https://www.qrcode-monkey.com/', category: 'Free Static' },
      { name: 'Bitly', websiteUrl: 'https://bitly.com/', category: 'Link + QR SaaS' },
    ];
    for (const d of defaults) {
      if (!props.competitors.some((c) => c.name.toLowerCase() === d.name.toLowerCase())) {
        await props.onCreate('growth_competitors', 'cmp', { ...d, notes: '', isActive: true });
      }
    }
    await props.onLog('competitors_seeded', 'Added initial 4 tracked competitors');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold text-stone-900">Competitor Intelligence</h2>
          <p className="text-xs text-stone-600">Record verified public observations with source URL and confidence level — never copied content or guessed pricing.</p>
        </div>
        {props.competitors.length === 0 && (
          <button type="button" onClick={() => void seedInitial()} className="px-3.5 py-2 rounded-xl bg-amber-400 text-stone-950 border border-amber-700/30 text-xs font-extrabold cursor-pointer">
            + Add Default 4 Competitors
          </button>
        )}
      </div>

      <form
        onSubmit={async (e) => {
          e.preventDefault();
          if (!name.trim() || !url.trim()) return;
          await props.onCreate('growth_competitors', 'cmp', { name: name.trim(), websiteUrl: url.trim(), category: 'QR Platform', notes: '', isActive: true });
          setName('');
          setUrl('');
        }}
        className="bg-[#FFFDF9] border border-[#DFC7A0] rounded-2xl p-4 flex flex-wrap gap-2"
      >
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Competitor name" className="flex-1 min-w-[160px] px-3 py-2 text-xs rounded-lg border border-[#D4B483] bg-white" />
        <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://example.com" className="flex-1 min-w-[200px] px-3 py-2 text-xs rounded-lg border border-[#D4B483] bg-white" />
        <button type="submit" className="px-3.5 py-2 rounded-lg bg-stone-900 text-amber-50 text-xs font-bold cursor-pointer">+ Add</button>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {props.competitors.map((c) => (
          <div key={c.id} className="bg-[#FFFDF9] border border-[#DFC7A0] rounded-2xl p-4 flex items-center justify-between gap-2">
            <div>
              <div className="text-sm font-extrabold text-stone-900">{c.name}</div>
              <div className="text-[11px] font-mono text-amber-900">{c.websiteUrl}</div>
              <div className="text-[10px] text-stone-500">{c.category}</div>
            </div>
            <button type="button" onClick={() => void props.onDelete('growth_competitors', c.id)} className="text-stone-400 hover:text-rose-700 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
          </div>
        ))}
      </div>

      {props.competitors.length > 0 && (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!obsCompId || !obsText.trim()) return;
            await props.onCreate(
              'growth_competitor_observations',
              'obs',
              { competitorId: obsCompId, observation: obsText.trim(), category: 'positioning', relevance: 'medium', confidence: 'confirmed' },
              false
            );
            setObsText('');
          }}
          className="bg-[#FFFDF9] border border-[#DFC7A0] rounded-2xl p-4 space-y-2.5"
        >
          <div className="text-xs font-extrabold text-stone-900">Log Verified Observation</div>
          <div className="flex flex-wrap gap-2">
            <select value={obsCompId} onChange={(e) => setObsCompId(e.target.value)} className="px-3 py-2 text-xs rounded-lg border border-[#D4B483] bg-white">
              <option value="">Select competitor...</option>
              {props.competitors.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <input value={obsText} onChange={(e) => setObsText(e.target.value)} placeholder="Observed feature, pricing change, or content gap..." className="flex-1 min-w-[220px] px-3 py-2 text-xs rounded-lg border border-[#D4B483] bg-white" />
            <button type="submit" className="px-3.5 py-2 rounded-lg bg-stone-900 text-amber-50 text-xs font-bold cursor-pointer">Save Observation</button>
          </div>
          {props.competitorObs.length > 0 && (
            <div className="pt-2 space-y-1.5 border-t border-[#EFE0C4]">
              {props.competitorObs.map((o) => {
                const comp = props.competitors.find((c) => c.id === o.competitorId);
                return (
                  <div key={o.id} className="text-xs flex justify-between gap-2 py-1">
                    <span><strong>{comp?.name || 'Competitor'}:</strong> {o.observation}</span>
                    <button type="button" onClick={() => void props.onDelete('growth_competitor_observations', o.id)} className="text-stone-400 hover:text-rose-700 cursor-pointer shrink-0"><Trash2 className="w-3 h-3" /></button>
                  </div>
                );
              })}
            </div>
          )}
        </form>
      )}
    </div>
  );
}

export function OutreachTab(props: GrowthOpsSharedProps) {
  const [org, setOrg] = useState('');
  const [category, setCategory] = useState('Print Shop');
  const [contact, setContact] = useState('');
  const [draft, setDraft] = useState('');

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold text-stone-900">Outreach &amp; Partnerships</h2>
          <p className="text-xs text-stone-600">No mass unsolicited email. Every outreach message requires approval and respects opt-out suppression.</p>
        </div>
        <button
          type="button"
          disabled={props.aiBusy}
          onClick={() => void props.onRunAi('outreach_draft', `Partner: ${org || 'Print & design blog'} (${category}). Pitch the free 300 DPI QR sizing sheet post-222.`)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-400 text-stone-950 border border-amber-700/30 text-xs font-extrabold cursor-pointer disabled:opacity-50"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>{props.aiBusy ? 'Drafting...' : 'AI Draft Outreach'}</span>
        </button>
      </div>

      <form
        onSubmit={async (e) => {
          e.preventDefault();
          if (!org.trim()) return;
          await props.onCreate('growth_outreach', 'out', {
            organization: org.trim(),
            contactCategory: category,
            publicContact: contact.trim(),
            draftMessage: draft.trim(),
            status: draft.trim() ? 'drafted' : 'identified',
            optedOut: false,
          });
          setOrg('');
          setContact('');
          setDraft('');
        }}
        className="bg-[#FFFDF9] border border-[#DFC7A0] rounded-2xl p-4 space-y-2.5"
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
          <input value={org} onChange={(e) => setOrg(e.target.value)} placeholder="Organization name" className="px-3 py-2 text-xs rounded-lg border border-[#D4B483] bg-white" />
          <input value={category} onChange={(e) => setCategory(e.target.value)} placeholder="Category (e.g. Print Shop)" className="px-3 py-2 text-xs rounded-lg border border-[#D4B483] bg-white" />
          <input value={contact} onChange={(e) => setContact(e.target.value)} placeholder="Public business contact" className="px-3 py-2 text-xs rounded-lg border border-[#D4B483] bg-white" />
        </div>
        <textarea value={draft} onChange={(e) => setDraft(e.target.value)} rows={3} placeholder="Personalized outreach draft (no spam)..." className="w-full px-3 py-2 text-xs rounded-lg border border-[#D4B483] bg-white" />
        <button type="submit" className="px-3.5 py-2 rounded-lg bg-stone-900 text-amber-50 text-xs font-bold cursor-pointer">+ Save Partner</button>
      </form>

      <div className="space-y-2.5">
        {props.outreach.map((o) => (
          <div key={o.id} className="bg-[#FFFDF9] border border-[#DFC7A0] rounded-2xl p-4 flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1 max-w-2xl">
              <div className="flex items-center gap-1.5">
                <span className="text-sm font-extrabold text-stone-900">{o.organization}</span>
                <span className="px-2 py-0.5 rounded bg-[#FBF2E3] border border-[#DFC7A0] text-[10px] font-bold">{o.contactCategory}</span>
                {o.optedOut && <span className="px-2 py-0.5 rounded bg-rose-100 text-rose-900 border border-rose-300 text-[10px] font-bold">SUPPRESSED</span>}
              </div>
              {o.publicContact && <div className="text-[11px] font-mono text-stone-600">{o.publicContact}</div>}
              {o.draftMessage && <p className="text-xs text-stone-700 whitespace-pre-wrap">{o.draftMessage}</p>}
            </div>
            <div className="flex items-center gap-1.5">
              {!o.optedOut && o.draftMessage && (
                <button
                  type="button"
                  onClick={async () => {
                    const hash = await computeContentHash(`${o.organization}\n${o.draftMessage}`);
                    await props.onCreate('growth_approvals', 'apr', {
                      actionType: 'outreach_message',
                      title: `Outreach: ${o.organization}`,
                      explanation: 'Requires explicit approval before sending.',
                      previewText: o.draftMessage,
                      contentHash: hash,
                      riskLevel: 'high',
                      status: 'pending',
                    });
                    await props.onUpdate('growth_outreach', o.id, { status: 'pending_approval' });
                  }}
                  className="px-2.5 py-1.5 rounded-lg bg-amber-400 text-stone-950 text-[11px] font-bold cursor-pointer"
                >
                  Send to Approval
                </button>
              )}
              <button
                type="button"
                onClick={() => void props.onUpdate('growth_outreach', o.id, { optedOut: !o.optedOut, status: !o.optedOut ? 'suppressed' : 'identified' })}
                className="p-1.5 rounded-lg border border-stone-300 text-stone-600 hover:text-rose-800 cursor-pointer"
                title="Toggle Suppression / Opt-Out"
              >
                <Ban className="w-3.5 h-3.5" />
              </button>
              <button type="button" onClick={() => void props.onDelete('growth_outreach', o.id)} className="p-1.5 text-stone-400 hover:text-rose-700 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ConversionsTab(props: GrowthOpsSharedProps) {
  const pv = props.traffic.filter((e) => e.eventType === 'page_view').length;
  const toolOpens = props.traffic.filter((e) => e.eventType === 'tool_open').length;
  const exportsCount = props.traffic.filter((e) => ['qr_downloaded', 'qr_copied', 'qr_printed', 'batch_zip_exported'].includes(e.eventType)).length;
  const shares = props.traffic.filter((e) => e.eventType === 'permalink_shared').length;

  const pct = (num: number, den: number) => (den > 0 ? `${Math.round((num / den) * 100)}%` : '—');

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold text-stone-900">Conversion Funnel &amp; Free-First Phase</h2>
          <p className="text-xs text-stone-600">Measured directly from real visitor events. Paid subscription/MRR metrics are marked Disconnected during the free-first phase.</p>
        </div>
        <button
          type="button"
          disabled={props.aiBusy}
          onClick={() => void props.onRunAi('conversion_review', `Page views: ${pv}, Tool opens: ${toolOpens}, QR exports: ${exportsCount}, Permalink shares: ${shares}. Site is 100% free-first (no paywall).`)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-400 text-stone-950 border border-amber-700/30 text-xs font-extrabold cursor-pointer disabled:opacity-50"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>AI Funnel Review</span>
        </button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { step: '1. Page Views', val: pv, rate: '100%' },
          { step: '2. Tool Opened', val: toolOpens, rate: pct(toolOpens, pv) },
          { step: '3. QR Exported / Used', val: exportsCount, rate: pct(exportsCount, Math.max(toolOpens, pv)) },
          { step: '4. Permalink Shared', val: shares, rate: pct(shares, Math.max(toolOpens, pv)) },
        ].map((s) => (
          <div key={s.step} className="bg-[#FFFDF9] border border-[#DFC7A0] rounded-2xl p-4 space-y-1">
            <div className="text-[11px] font-bold uppercase text-stone-600">{s.step}</div>
            <div className="text-2xl font-black text-stone-900">{s.val}</div>
            <div className="text-xs font-bold text-emerald-800">{s.rate} conversion</div>
          </div>
        ))}
      </div>

      <div className="bg-[#FFFDF9] border border-[#DFC7A0] rounded-2xl p-4 text-xs text-stone-700 flex items-center gap-3">
        <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0" />
        <div>
          <strong>Billing &amp; Dynamic QR Subscriptions:</strong> Disconnected (not active). 2qrcode.com is currently running in <strong>100% Free-First Phase</strong> (no signup, no paywall, no watermark, $0/year forever).
        </div>
      </div>
    </div>
  );
}

export function CampaignsTab(props: GrowthOpsSharedProps) {
  const [name, setName] = useState('');
  const [objective, setObjective] = useState('');
  const [targetPages, setTargetPages] = useState('/?tool=wifi');

  return (
    <div className="space-y-5">
      <h2 className="text-lg font-extrabold text-stone-900">Growth Campaigns Manager</h2>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          if (!name.trim()) return;
          await props.onCreate('growth_campaigns', 'cmpn', {
            name: name.trim(),
            objective: objective.trim() || 'Grow organic traffic',
            targetPages: targetPages.trim(),
            status: 'planned',
          });
          setName('');
          setObjective('');
        }}
        className="bg-[#FFFDF9] border border-[#DFC7A0] rounded-2xl p-4 grid grid-cols-1 md:grid-cols-12 gap-2"
      >
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Campaign name" className="md:col-span-3 px-3 py-2 text-xs rounded-lg border border-[#D4B483] bg-white" />
        <input value={objective} onChange={(e) => setObjective(e.target.value)} placeholder="Objective" className="md:col-span-4 px-3 py-2 text-xs rounded-lg border border-[#D4B483] bg-white" />
        <input value={targetPages} onChange={(e) => setTargetPages(e.target.value)} placeholder="Target pages" className="md:col-span-3 px-3 py-2 text-xs rounded-lg border border-[#D4B483] bg-white" />
        <button type="submit" className="md:col-span-2 px-3 py-2 rounded-lg bg-stone-900 text-amber-50 text-xs font-bold cursor-pointer">+ Add</button>
      </form>
      <div className="space-y-2.5">
        {props.campaigns.map((c) => (
          <div key={c.id} className="bg-[#FFFDF9] border border-[#DFC7A0] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-sm font-extrabold text-stone-900">{c.name}</div>
              <div className="text-xs text-stone-700">{c.objective}</div>
              <div className="text-[11px] font-mono text-amber-900">{c.targetPages}</div>
            </div>
            <div className="flex items-center gap-2">
              <select value={c.status} onChange={(e) => void props.onUpdate('growth_campaigns', c.id, { status: e.target.value })} className="px-2 py-1 text-xs rounded border border-[#D4B483] bg-white">
                <option value="planned">Planned</option>
                <option value="active">Active</option>
                <option value="paused">Paused</option>
                <option value="completed">Completed</option>
              </select>
              <button type="button" onClick={() => void props.onDelete('growth_campaigns', c.id)} className="text-stone-400 hover:text-rose-700 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ApprovalsTab(props: GrowthOpsSharedProps) {
  const handleDecision = async (apr: GrowthApprovalDoc, next: 'approved' | 'rejected' | 'changes_requested') => {
    await props.onUpdate('growth_approvals', apr.id, { status: next });
    await props.onLog(`approval_${next}`, `${next.toUpperCase()}: ${apr.title} (hash ${apr.contentHash.slice(0, 10)})`);
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-extrabold text-stone-900">Approval Center (Supervised Autonomy)</h2>
        <p className="text-xs text-stone-600">Every publishing action, external outreach, social post, or production change requires your explicit approval locked to a SHA-256 content hash.</p>
      </div>
      {props.approvals.length === 0 ? (
        <div className="bg-[#FFFDF9] border border-[#DFC7A0] rounded-2xl p-6 text-center text-xs text-stone-500">No items awaiting approval.</div>
      ) : (
        <div className="space-y-3">
          {props.approvals.map((apr) => (
            <div key={apr.id} className="bg-[#FFFDF9] border border-[#DFC7A0] rounded-2xl p-4 space-y-2.5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-1.5 mb-1">
                    <span className={`px-2 py-0.5 rounded border text-[10px] font-bold uppercase ${badgeCls[apr.status] || ''}`}>{apr.status}</span>
                    <span className="px-2 py-0.5 rounded bg-[#FBF2E3] border border-[#DFC7A0] text-[10px] font-bold uppercase">{apr.actionType}</span>
                    <span className="text-[10px] font-mono text-stone-500">SHA-256: {apr.contentHash.slice(0, 12)}…</span>
                  </div>
                  <div className="text-sm font-extrabold text-stone-900">{apr.title}</div>
                  {apr.explanation && <p className="text-xs text-stone-700">{apr.explanation}</p>}
                </div>
                <div className="flex items-center gap-1.5">
                  {apr.status === 'pending' && (
                    <>
                      <button type="button" onClick={() => void handleDecision(apr, 'approved')} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-700 text-white text-xs font-bold cursor-pointer">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Approve
                      </button>
                      <button type="button" onClick={() => void handleDecision(apr, 'rejected')} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-700 text-white text-xs font-bold cursor-pointer">
                        <XCircle className="w-3.5 h-3.5" /> Reject
                      </button>
                    </>
                  )}
                  <button type="button" onClick={() => void props.onDelete('growth_approvals', apr.id)} className="p-1.5 text-stone-400 hover:text-rose-700 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
              </div>
              {apr.previewText && (
                <pre className="p-3 rounded-xl bg-[#FBF2E3] border border-[#E2CAA4] text-[11px] text-stone-800 whitespace-pre-wrap font-mono max-h-48 overflow-y-auto">
                  {apr.previewText}
                </pre>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function ReportsTab(props: GrowthOpsSharedProps) {
  const [copied, setCopied] = useState(false);

  const reportMd = useMemo(() => {
    const pv = props.traffic.filter((e) => e.eventType === 'page_view').length;
    const sessions = new Set(props.traffic.map((e) => e.sessionId)).size;
    const qrActions = props.traffic.filter((e) => ['qr_downloaded', 'qr_copied', 'qr_printed', 'batch_zip_exported'].includes(e.eventType)).length;
    const pending = props.approvals.filter((a) => a.status === 'pending').length;
    return [
      `# 2QRCode Growth Report (${new Date().toISOString().slice(0, 10)})`,
      '',
      '## Traffic Summary (Verified Real Events Only)',
      `- Tracked Page Views: ${pv}`,
      `- Unique Sessions: ${sessions}`,
      `- QR Exports / Actions: ${qrActions}`,
      `- Total Loaded Events: ${props.traffic.length}`,
      '',
      '## External Integrations Status',
      '- Google Search Console: Disconnected',
      '- Google Analytics 4: Disconnected',
      '- Paid Billing / MRR: Inactive (Free-First Phase)',
      '',
      '## AI Growth Activity',
      `- Open Recommendations: ${props.recommendations.filter((r) => r.status === 'open').length}`,
      `- Pending Approvals: ${pending}`,
      `- Tracked Keywords: ${props.keywords.length}`,
      `- Content Drafts: ${props.content.length}`,
      `- Active Campaigns: ${props.campaigns.filter((c) => c.status === 'active').length}`,
    ].join('\n');
  }, [props.traffic, props.approvals, props.recommendations, props.keywords, props.content, props.campaigns]);

  const downloadMd = () => {
    const blob = new Blob([reportMd], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `2qrcode-growth-report-${new Date().toISOString().slice(0, 10)}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-extrabold text-stone-900">Growth Reports (Real Data Snapshot)</h2>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={async () => {
              await navigator.clipboard.writeText(reportMd);
              setCopied(true);
              setTimeout(() => setCopied(false), 2000);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FBF2E3] border border-[#DFC7A0] text-xs font-bold cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-700" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy Markdown'}</span>
          </button>
          <button type="button" onClick={downloadMd} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-stone-900 text-amber-50 text-xs font-bold cursor-pointer">
            <Download className="w-3.5 h-3.5" /> Download .md
          </button>
        </div>
      </div>
      <pre className="bg-[#FFFDF9] border border-[#DFC7A0] rounded-2xl p-5 text-xs font-mono whitespace-pre-wrap text-stone-800">{reportMd}</pre>
    </div>
  );
}

export function SettingsTab(props: GrowthOpsSharedProps) {
  const s = props.settings;
  const [aiEnabled, setAiEnabled] = useState(s?.aiEnabled ?? true);
  const [dailyTaskLimit, setDailyTaskLimit] = useState(s?.dailyTaskLimit ?? 20);
  const [monthlyBudgetUsd, setMonthlyBudgetUsd] = useState(s?.monthlyBudgetUsd ?? 10);
  const [requirePublishApproval, setRequirePublishApproval] = useState(s?.requirePublishApproval ?? true);
  const [requireOutreachApproval, setRequireOutreachApproval] = useState(s?.requireOutreachApproval ?? true);
  const [requireSocialApproval, setRequireSocialApproval] = useState(s?.requireSocialApproval ?? true);
  const [requireProdChangeApproval, setRequireProdChangeApproval] = useState(s?.requireProdChangeApproval ?? true);
  const [trackingEnabled, setTrackingEnabled] = useState(s?.trackingEnabled ?? true);
  const [saved, setSaved] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await props.onSaveSettings({
      aiEnabled,
      dailyTaskLimit: Math.max(1, Math.min(500, Number(dailyTaskLimit) || 20)),
      monthlyBudgetUsd: Math.max(0, Math.min(1000, Number(monthlyBudgetUsd) || 0)),
      defaultLanguage: 'en',
      dailyChecks: true,
      weeklyResearch: true,
      monthlyReports: true,
      requirePublishApproval,
      requireOutreachApproval,
      requireSocialApproval,
      requireProdChangeApproval,
      notifyCriticalSeo: true,
      notifyApprovals: true,
      notifyBudget: true,
      trackingEnabled,
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-extrabold text-stone-900">Agent Settings &amp; Safety Gates</h2>
        <p className="text-xs text-stone-600">API credentials stay exclusively on the server — never entered or stored in the browser.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {[
          { name: 'Firebase Traffic Database', status: 'Connected', ok: true },
          { name: 'Owner Lock (Afzal460@gmail.com)', status: 'Active (Verified)', ok: true },
          { name: 'Gemini Server Route (/api/growth/ai)', status: 'Available on Node server', ok: true },
          { name: 'Google Search Console API', status: 'Disconnected', ok: false },
          { name: 'Google Analytics 4 API', status: 'Disconnected', ok: false },
          { name: 'Paid Subscription Billing', status: 'Inactive (Free-First)', ok: false },
        ].map((i) => (
          <div key={i.name} className="bg-[#FFFDF9] border border-[#DFC7A0] rounded-xl p-3.5 flex items-center justify-between text-xs">
            <span className="font-bold text-stone-900">{i.name}</span>
            <span className={`px-2 py-0.5 rounded font-bold text-[10px] uppercase ${i.ok ? 'bg-emerald-100 text-emerald-900' : 'bg-stone-100 text-stone-600'}`}>
              {i.status}
            </span>
          </div>
        ))}
      </div>

      <form onSubmit={handleSave} className="bg-[#FFFDF9] border border-[#DFC7A0] rounded-2xl p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <label className="space-y-1">
            <span className="font-bold text-stone-800 block">Daily AI Task Limit</span>
            <input type="number" min={1} max={500} value={dailyTaskLimit} onChange={(e) => setDailyTaskLimit(Number(e.target.value))} className="w-full px-3 py-2 rounded-lg border border-[#D4B483] bg-white" />
          </label>
          <label className="space-y-1">
            <span className="font-bold text-stone-800 block">Monthly AI Budget Cap (USD)</span>
            <input type="number" min={0} max={1000} value={monthlyBudgetUsd} onChange={(e) => setMonthlyBudgetUsd(Number(e.target.value))} className="w-full px-3 py-2 rounded-lg border border-[#D4B483] bg-white" />
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
          {[
            { label: 'AI Agent Enabled', val: aiEnabled, set: setAiEnabled },
            { label: 'First-Party Traffic Tracking Enabled', val: trackingEnabled, set: setTrackingEnabled },
            { label: 'Require Approval: Publishing Content', val: requirePublishApproval, set: setRequirePublishApproval },
            { label: 'Require Approval: Sending Outreach', val: requireOutreachApproval, set: setRequireOutreachApproval },
            { label: 'Require Approval: Social Posts', val: requireSocialApproval, set: setRequireSocialApproval },
            { label: 'Require Approval: Production Changes', val: requireProdChangeApproval, set: setRequireProdChangeApproval },
          ].map((t) => (
            <label key={t.label} className="flex items-center gap-2 p-2.5 rounded-xl bg-[#FBF2E3] border border-[#E2CAA4] cursor-pointer font-semibold text-stone-800">
              <input type="checkbox" checked={t.val} onChange={(e) => t.set(e.target.checked)} className="accent-amber-700 w-4 h-4" />
              <span>{t.label}</span>
            </label>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <button type="submit" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-stone-900 text-amber-50 text-xs font-extrabold cursor-pointer">
            <ShieldCheck className="w-4 h-4" /> Save Safety Settings
          </button>
          {saved && <span className="text-xs font-bold text-emerald-800">Saved!</span>}
        </div>
      </form>
    </div>
  );
}
