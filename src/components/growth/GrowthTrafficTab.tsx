import { useMemo, useState } from 'react';
import {
  Download,
  Globe,
  Clock,
  Smartphone,
  Monitor,
  Tablet,
  Trash2,
  Search,
  BarChart3,
  ExternalLink,
  Layers,
} from 'lucide-react';
import type { TrafficEventDoc } from '../../types/growth';

interface GrowthTrafficTabProps {
  events: TrafficEventDoc[];
  onDeleteEvent: (id: string) => Promise<void>;
}

const CHANNEL_COLORS: Record<string, string> = {
  organic: 'bg-emerald-600',
  ai_search: 'bg-indigo-600',
  social: 'bg-sky-600',
  referral: 'bg-amber-600',
  campaign: 'bg-rose-600',
  direct: 'bg-stone-600',
};

const CHANNEL_LABELS: Record<string, string> = {
  organic: 'Organic Search',
  ai_search: 'AI Search (ChatGPT/Perplexity)',
  social: 'Social Media',
  referral: 'Referral Links',
  campaign: 'UTM Campaigns',
  direct: 'Direct / Typed URL',
};

const DOW_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function countMap(items: string[]): [string, number][] {
  const map = new Map<string, number>();
  for (const item of items) {
    const key = item || 'Unknown';
    map.set(key, (map.get(key) || 0) + 1);
  }
  return [...map.entries()].sort((a, b) => b[1] - a[1]);
}

export default function GrowthTrafficTab({ events, onDeleteEvent }: GrowthTrafficTabProps) {
  const [rangeDays, setRangeDays] = useState<number>(30);
  const [channelFilter, setChannelFilter] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState<string>('');

  const filtered = useMemo(() => {
    const cutoff = Date.now() - rangeDays * 86400_000;
    const term = searchTerm.trim().toLowerCase();
    return events.filter((e) => {
      if (rangeDays < 365 && e.createdAt) {
        const ms = e.createdAt.toMillis ? e.createdAt.toMillis() : 0;
        if (ms && ms < cutoff) return false;
      }
      if (channelFilter !== 'all' && e.channel !== channelFilter) return false;
      if (term) {
        const hay = `${e.pagePath} ${e.toolId || ''} ${e.referrerHost} ${e.regionLabel} ${e.eventType} ${e.browser}`.toLowerCase();
        if (!hay.includes(term)) return false;
      }
      return true;
    });
  }, [events, rangeDays, channelFilter, searchTerm]);

  const stats = useMemo(() => {
    const pageViews = filtered.filter((e) => e.eventType === 'page_view');
    const sessions = new Set(filtered.map((e) => e.sessionId));
    const newVisitors = pageViews.filter((e) => e.isNewVisitor).length;
    const qrActions = filtered.filter((e) =>
      ['qr_downloaded', 'qr_copied', 'qr_printed', 'batch_zip_exported'].includes(e.eventType)
    ).length;

    const channels = countMap(pageViews.length ? pageViews.map((e) => e.channel) : filtered.map((e) => e.channel));
    const referrers = countMap(pageViews.length ? pageViews.map((e) => e.referrerHost) : filtered.map((e) => e.referrerHost)).slice(0, 10);
    const regions = countMap(pageViews.length ? pageViews.map((e) => e.regionLabel) : filtered.map((e) => e.regionLabel)).slice(0, 8);
    const languages = countMap(pageViews.length ? pageViews.map((e) => e.language) : filtered.map((e) => e.language)).slice(0, 6);
    const pages = countMap(pageViews.map((e) => e.pagePath)).slice(0, 10);
    const tools = countMap(filtered.filter((e) => e.toolId).map((e) => e.toolId as string)).slice(0, 10);
    const devices = countMap(pageViews.length ? pageViews.map((e) => e.deviceType) : filtered.map((e) => e.deviceType));
    const browsers = countMap(pageViews.length ? pageViews.map((e) => e.browser) : filtered.map((e) => e.browser)).slice(0, 6);
    const osList = countMap(pageViews.length ? pageViews.map((e) => e.os) : filtered.map((e) => e.os)).slice(0, 6);
    const eventTypes = countMap(filtered.map((e) => e.eventType));
    const utmCampaigns = countMap(filtered.filter((e) => e.utmCampaign).map((e) => e.utmCampaign as string)).slice(0, 6);

    const byDate = new Map<string, number>();
    const byHour = Array.from({ length: 24 }, () => 0);
    const byDow = Array.from({ length: 7 }, () => 0);
    const source = pageViews.length ? pageViews : filtered;
    for (const e of source) {
      byDate.set(e.dateKey, (byDate.get(e.dateKey) || 0) + 1);
      if (e.hour >= 0 && e.hour <= 23) byHour[e.hour] += 1;
      if (e.dayOfWeek >= 0 && e.dayOfWeek <= 6) byDow[e.dayOfWeek] += 1;
    }
    const dailySeries = [...byDate.entries()].sort((a, b) => a[0].localeCompare(b[0])).slice(-14);

    return {
      totalEvents: filtered.length,
      pageViews: pageViews.length,
      uniqueSessions: sessions.size,
      newVisitors,
      qrActions,
      channels,
      referrers,
      regions,
      languages,
      pages,
      tools,
      devices,
      browsers,
      osList,
      eventTypes,
      utmCampaigns,
      dailySeries,
      byHour,
      byDow,
    };
  }, [filtered]);

  const exportCsv = () => {
    const header = [
      'Date (UTC)',
      'Hour (UTC)',
      'Event',
      'Channel',
      'Referrer',
      'Page Path',
      'Tool ID',
      'Region (TZ)',
      'Device',
      'Browser',
      'OS',
      'Language',
      'Session ID',
    ];
    const rows = filtered.map((e) => [
      e.dateKey,
      String(e.hour),
      e.eventType,
      e.channel,
      e.referrerHost,
      e.pagePath,
      e.toolId || '',
      e.regionLabel,
      e.deviceType,
      e.browser,
      e.os,
      e.language,
      e.sessionId,
    ]);
    const csv = [header, ...rows]
      .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `2qrcode-traffic-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const maxDaily = Math.max(1, ...stats.dailySeries.map(([, c]) => c));
  const maxHour = Math.max(1, ...stats.byHour);
  const maxDow = Math.max(1, ...stats.byDow);

  return (
    <div className="space-y-6">
      {/* Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#FFFDF9] border border-[#DFC7A0] rounded-2xl p-4">
        <div className="flex flex-wrap items-center gap-2">
          {[
            { label: '7 Days', value: 7 },
            { label: '14 Days', value: 14 },
            { label: '30 Days', value: 30 },
            { label: 'All Time', value: 3650 },
          ].map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setRangeDays(opt.value)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer border transition-colors ${
                rangeDays === opt.value
                  ? 'bg-amber-400 text-stone-950 border-amber-700/40'
                  : 'bg-[#FBF2E3] text-stone-800 border-[#DFC7A0] hover:bg-amber-100'
              }`}
            >
              {opt.label}
            </button>
          ))}
          <select
            value={channelFilter}
            onChange={(e) => setChannelFilter(e.target.value)}
            className="px-3 py-1.5 rounded-lg text-xs font-bold bg-[#FBF2E3] border border-[#DFC7A0] text-stone-900"
          >
            <option value="all">All Channels</option>
            <option value="organic">Organic Search</option>
            <option value="ai_search">AI Search</option>
            <option value="social">Social</option>
            <option value="referral">Referral</option>
            <option value="campaign">UTM Campaign</option>
            <option value="direct">Direct</option>
          </select>
        </div>

        <button
          type="button"
          onClick={exportCsv}
          disabled={filtered.length === 0}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-stone-900 hover:bg-stone-800 disabled:opacity-40 text-amber-50 text-xs font-bold cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Export CSV ({filtered.length})</span>
        </button>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        {[
          { label: 'Page Views', val: stats.pageViews, sub: 'Real tracked loads' },
          { label: 'Unique Sessions', val: stats.uniqueSessions, sub: 'Per-tab anonymous ID' },
          { label: 'New Visitors', val: stats.newVisitors, sub: 'First-seen browsers' },
          { label: 'QR Exports / Actions', val: stats.qrActions, sub: 'Download, copy, print, batch' },
          { label: 'Total Tracked Events', val: stats.totalEvents, sub: 'Loaded from Firestore (up to 500)' },
        ].map((k) => (
          <div key={k.label} className="bg-[#FFFDF9] border border-[#DFC7A0] rounded-2xl p-4 space-y-1">
            <div className="text-[11px] font-bold uppercase tracking-wider text-stone-600">{k.label}</div>
            <div className="text-2xl sm:text-3xl font-black text-stone-900">{k.val.toLocaleString()}</div>
            <div className="text-[10px] text-stone-600">{k.sub}</div>
          </div>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="bg-[#FFFDF9] border border-[#DFC7A0] rounded-2xl p-8 text-center space-y-2">
          <BarChart3 className="w-8 h-8 text-amber-800 mx-auto" />
          <p className="text-sm font-extrabold text-stone-900">No tracked visits match this filter yet</p>
          <p className="text-xs text-stone-600 max-w-lg mx-auto">
            This dashboard only shows real, verified visitor events — never fake or demo numbers. As soon as visitors open pages or generate QR codes on your live site, every visit appears here automatically with source, time, page, tool, and device.
          </p>
        </div>
      ) : (
        <>
          {/* WHEN — Daily + Hourly + Day-of-Week */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-6 bg-[#FFFDF9] border border-[#DFC7A0] rounded-2xl p-5 space-y-4">
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-amber-900">
                <Clock className="w-4 h-4" />
                <span>When — Visits by Day (Last 14 Active Days, UTC)</span>
              </div>
              <div className="flex items-end gap-2 h-36 pt-2">
                {stats.dailySeries.map(([day, count]) => (
                  <div key={day} className="flex-1 flex flex-col items-center justify-end gap-1 h-full min-w-0">
                    <span className="text-[10px] font-bold text-stone-700">{count}</span>
                    <div
                      className="w-full max-w-8 rounded-t-md bg-gradient-to-t from-amber-600 to-amber-400"
                      style={{ height: `${Math.max(8, (count / maxDaily) * 100)}%` }}
                      title={`${day}: ${count}`}
                    />
                    <span className="text-[9px] font-mono text-stone-600 truncate w-full text-center">
                      {day.slice(5)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-6 bg-[#FFFDF9] border border-[#DFC7A0] rounded-2xl p-5 space-y-4">
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-amber-900">
                <Clock className="w-4 h-4" />
                <span>When — Peak Hours (0–23 UTC) &amp; Weekdays</span>
              </div>
              <div className="flex items-end gap-0.5 h-20">
                {stats.byHour.map((count, hr) => (
                  <div key={hr} className="flex-1 flex flex-col items-center justify-end h-full">
                    <div
                      className={`w-full rounded-t-xs ${count > 0 ? 'bg-emerald-600' : 'bg-stone-200'}`}
                      style={{ height: `${count > 0 ? Math.max(10, (count / maxHour) * 100) : 6}%` }}
                      title={`${hr}:00 UTC — ${count} visits`}
                    />
                  </div>
                ))}
              </div>
              <div className="flex justify-between text-[9px] font-mono text-stone-500">
                <span>00h</span>
                <span>06h</span>
                <span>12h</span>
                <span>18h</span>
                <span>23h</span>
              </div>
              <div className="grid grid-cols-7 gap-1.5 pt-2 border-t border-[#E6D0AC]">
                {stats.byDow.map((count, idx) => (
                  <div key={idx} className="text-center space-y-1">
                    <div className="h-2 rounded-full bg-stone-200 overflow-hidden">
                      <div
                        className="h-full bg-amber-600"
                        style={{ width: `${(count / maxDow) * 100}%` }}
                      />
                    </div>
                    <div className="text-[10px] font-bold text-stone-700">{DOW_LABELS[idx]}</div>
                    <div className="text-[9px] text-stone-500">{count}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* FROM WHERE */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="bg-[#FFFDF9] border border-[#DFC7A0] rounded-2xl p-5 space-y-3">
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-amber-900">
                <Globe className="w-4 h-4" />
                <span>From Where — Channels</span>
              </div>
              <div className="space-y-2.5">
                {stats.channels.map(([ch, cnt]) => {
                  const total = Math.max(1, stats.channels.reduce((a, [, b]) => a + b, 0));
                  const pct = Math.round((cnt / total) * 100);
                  return (
                    <div key={ch} className="space-y-1 text-xs">
                      <div className="flex justify-between font-bold text-stone-800">
                        <span>{CHANNEL_LABELS[ch] || ch}</span>
                        <span>{cnt} ({pct}%)</span>
                      </div>
                      <div className="h-2 rounded-full bg-[#EFE0C4] overflow-hidden">
                        <div className={`h-full ${CHANNEL_COLORS[ch] || 'bg-stone-600'}`} style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="bg-[#FFFDF9] border border-[#DFC7A0] rounded-2xl p-5 space-y-3">
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-amber-900">
                <ExternalLink className="w-4 h-4" />
                <span>From Where — Top Referrers</span>
              </div>
              <div className="space-y-1.5 text-xs">
                {stats.referrers.map(([ref, cnt]) => (
                  <div key={ref} className="flex items-center justify-between py-1 border-b border-[#EFE0C4] last:border-0">
                    <span className="font-mono text-stone-800 truncate pr-2">{ref}</span>
                    <span className="font-extrabold text-amber-900 shrink-0">{cnt}</span>
                  </div>
                ))}
                {stats.utmCampaigns.length > 0 && (
                  <div className="pt-2 border-t border-[#DFC7A0]">
                    <div className="text-[10px] font-bold uppercase text-stone-500 mb-1">UTM Campaigns</div>
                    {stats.utmCampaigns.map(([c, cnt]) => (
                      <div key={c} className="flex justify-between text-[11px]">
                        <span className="truncate">{c}</span>
                        <span className="font-bold">{cnt}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="bg-[#FFFDF9] border border-[#DFC7A0] rounded-2xl p-5 space-y-3">
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-amber-900">
                <Globe className="w-4 h-4" />
                <span>From Where — Est. Region (Timezone)</span>
              </div>
              <p className="text-[10px] text-stone-500">
                Privacy-friendly estimate from browser timezone &amp; language (no IP tracking).
              </p>
              <div className="space-y-1.5 text-xs">
                {stats.regions.map(([reg, cnt]) => (
                  <div key={reg} className="flex items-center justify-between py-1 border-b border-[#EFE0C4] last:border-0">
                    <span className="text-stone-800 truncate pr-2">{reg}</span>
                    <span className="font-extrabold text-stone-900">{cnt}</span>
                  </div>
                ))}
              </div>
              <div className="pt-2 border-t border-[#E6D0AC] flex flex-wrap gap-1.5">
                {stats.languages.map(([lang, cnt]) => (
                  <span key={lang} className="px-2 py-0.5 rounded bg-[#FBF2E3] border border-[#DFC7A0] text-[10px] font-mono font-bold text-stone-800">
                    {lang}: {cnt}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* HOW */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="bg-[#FFFDF9] border border-[#DFC7A0] rounded-2xl p-5 space-y-3">
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-amber-900">
                <Layers className="w-4 h-4" />
                <span>How — Top Landing Pages</span>
              </div>
              <div className="space-y-1.5 text-xs">
                {stats.pages.map(([p, cnt]) => (
                  <div key={p} className="flex items-center justify-between py-1 border-b border-[#EFE0C4] last:border-0">
                    <span className="font-mono text-[11px] text-stone-800 truncate pr-2">{p}</span>
                    <span className="font-extrabold text-amber-900 shrink-0">{cnt}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-[#FFFDF9] border border-[#DFC7A0] rounded-2xl p-5 space-y-3">
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-amber-900">
                <BarChart3 className="w-4 h-4" />
                <span>How — Top QR Tools &amp; Actions</span>
              </div>
              <div className="space-y-1.5 text-xs">
                {stats.tools.length === 0 ? (
                  <p className="text-stone-500">No tool-specific interactions in this range yet.</p>
                ) : (
                  stats.tools.map(([tool, cnt]) => (
                    <div key={tool} className="flex items-center justify-between py-1 border-b border-[#EFE0C4] last:border-0">
                      <span className="font-mono font-bold text-stone-800">{tool}</span>
                      <span className="font-extrabold text-emerald-800">{cnt}</span>
                    </div>
                  ))
                )}
              </div>
              <div className="pt-2 border-t border-[#E6D0AC] flex flex-wrap gap-1.5">
                {stats.eventTypes.map(([ev, cnt]) => (
                  <span key={ev} className="px-2 py-0.5 rounded bg-amber-50 border border-amber-700/20 text-[10px] font-bold text-amber-950">
                    {ev}: {cnt}
                  </span>
                ))}
              </div>
            </div>

            <div className="bg-[#FFFDF9] border border-[#DFC7A0] rounded-2xl p-5 space-y-3">
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-amber-900">
                <Smartphone className="w-4 h-4" />
                <span>How — Devices, Browsers &amp; OS</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {stats.devices.map(([dev, cnt]) => (
                  <div key={dev} className="p-2.5 rounded-xl bg-[#FBF2E3] border border-[#E2CAA4] text-center">
                    <div className="flex justify-center text-amber-800 mb-1">
                      {dev === 'mobile' ? (
                        <Smartphone className="w-4 h-4" />
                      ) : dev === 'tablet' ? (
                        <Tablet className="w-4 h-4" />
                      ) : (
                        <Monitor className="w-4 h-4" />
                      )}
                    </div>
                    <div className="text-sm font-black text-stone-900">{cnt}</div>
                    <div className="text-[10px] capitalize text-stone-600">{dev}</div>
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#E6D0AC] text-[11px]">
                <div>
                  <div className="font-bold text-stone-500 uppercase text-[10px] mb-1">Browsers</div>
                  {stats.browsers.map(([b, c]) => (
                    <div key={b} className="flex justify-between">
                      <span>{b}</span>
                      <span className="font-bold">{c}</span>
                    </div>
                  ))}
                </div>
                <div>
                  <div className="font-bold text-stone-500 uppercase text-[10px] mb-1">OS</div>
                  {stats.osList.map(([o, c]) => (
                    <div key={o} className="flex justify-between">
                      <span>{o}</span>
                      <span className="font-bold">{c}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Recent Visit Log */}
      <div className="bg-[#FFFDF9] border border-[#DFC7A0] rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-sm font-extrabold text-stone-900">Recent Visitor Activity Log</h3>
          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-stone-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Filter page, tool, referrer, region..."
              className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-[#D4B483] bg-white text-stone-900"
            />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-[#DFC7A0] text-[10px] uppercase tracking-wider text-stone-600">
                <th className="py-2 pr-3">When (UTC)</th>
                <th className="py-2 pr-3">Event</th>
                <th className="py-2 pr-3">From Where</th>
                <th className="py-2 pr-3">Page / Tool</th>
                <th className="py-2 pr-3">Region (TZ)</th>
                <th className="py-2 pr-3">Device / Browser</th>
                <th className="py-2 text-right">Del</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFE0C4]">
              {filtered.slice(0, 80).map((e) => (
                <tr key={e.id} className="hover:bg-[#FBF2E3]/60">
                  <td className="py-2 pr-3 font-mono text-[11px] whitespace-nowrap">
                    {e.dateKey} {String(e.hour).padStart(2, '0')}h
                  </td>
                  <td className="py-2 pr-3 font-bold text-stone-900 whitespace-nowrap">{e.eventType}</td>
                  <td className="py-2 pr-3 whitespace-nowrap">
                    <span className={`inline-block w-2 h-2 rounded-full mr-1.5 ${CHANNEL_COLORS[e.channel] || 'bg-stone-500'}`} />
                    <span className="font-mono text-[11px]">{e.referrerHost}</span>
                  </td>
                  <td className="py-2 pr-3 font-mono text-[11px] max-w-[200px] truncate">{e.pagePath}</td>
                  <td className="py-2 pr-3 text-[11px] whitespace-nowrap">{e.regionLabel}</td>
                  <td className="py-2 pr-3 text-[11px] whitespace-nowrap">
                    {e.deviceType} · {e.browser} · {e.os}
                  </td>
                  <td className="py-2 text-right">
                    <button
                      type="button"
                      onClick={() => void onDeleteEvent(e.id)}
                      aria-label="Delete event"
                      className="p-1 text-stone-400 hover:text-rose-700 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
