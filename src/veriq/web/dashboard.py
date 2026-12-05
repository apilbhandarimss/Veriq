"""
Modern single-file Web Dashboard for Veriq.
Renders an interactive UI with live metrics, cohort visualization,
severity filtering, and code diff fix viewers.
Served via Python's standard http.server (zero third-party web framework bloat).
"""
import json
from typing import Dict, Any


def render_html_dashboard(report_data: Dict[str, Any]) -> str:
    report_json_str = json.dumps(report_data)
    html = f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Veriq - AI Code Review Dashboard</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
  <style>
    @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;700&family=Inter:wght@400;500;600;700&display=swap');
    body {{ font-family: 'Inter', sans-serif; background-color: #0b0f17; color: #e2e8f0; }}
    code, pre {{ font-family: 'JetBrains Mono', monospace; }}
    .badge-critical {{ background: rgba(239, 68, 68, 0.2); color: #f87171; border: 1px solid rgba(239, 68, 68, 0.4); }}
    .badge-high {{ background: rgba(249, 115, 22, 0.2); color: #fb923c; border: 1px solid rgba(249, 115, 22, 0.4); }}
    .badge-medium {{ background: rgba(234, 179, 8, 0.2); color: #facc15; border: 1px solid rgba(234, 179, 8, 0.4); }}
    .badge-low {{ background: rgba(59, 130, 246, 0.2); color: #60a5fa; border: 1px solid rgba(59, 130, 246, 0.4); }}
  </style>
</head>
<body class="min-h-screen">
  <!-- Top Navigation -->
  <nav class="border-b border-gray-800 bg-gray-900/50 backdrop-blur px-6 py-4 flex items-center justify-between sticky top-0 z-50">
    <div class="flex items-center space-x-3">
      <div class="w-9 h-9 rounded-lg bg-gradient-to-tr from-cyan-500 to-indigo-600 flex items-center justify-center font-bold text-white text-lg shadow-lg shadow-cyan-500/20">V</div>
      <div>
        <span class="text-xl font-bold tracking-tight bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">VERIQ</span>
        <span class="text-xs ml-2 text-cyan-400 font-medium px-2 py-0.5 rounded-full bg-cyan-950/60 border border-cyan-800">Trust Layer for AI Code</span>
      </div>
    </div>
    <div class="flex items-center space-x-4 text-sm text-gray-400">
      <div><i class="fa-solid fa-folder text-cyan-400 mr-1.5"></i> <span id="repo-target" class="font-mono text-gray-300"></span></div>
      <div class="h-4 w-px bg-gray-800"></div>
      <div><i class="fa-solid fa-stopwatch text-indigo-400 mr-1.5"></i> <span id="scan-time"></span></div>
    </div>
  </nav>

  <main class="max-w-7xl mx-auto px-6 py-8 space-y-8">
    <!-- Overview Metrics Cards -->
    <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
      <div class="bg-gray-900/60 border border-gray-800 rounded-xl p-5 backdrop-blur">
        <div class="text-gray-400 text-xs font-semibold uppercase tracking-wider">Overall Risk</div>
        <div id="risk-badge" class="mt-2 text-2xl font-bold flex items-center space-x-2"></div>
        <div id="risk-reason" class="text-xs text-gray-400 mt-2 truncate"></div>
      </div>
      <div class="bg-gray-900/60 border border-gray-800 rounded-xl p-5 backdrop-blur">
        <div class="text-gray-400 text-xs font-semibold uppercase tracking-wider">Total Findings</div>
        <div id="total-findings" class="mt-2 text-3xl font-bold text-white">0</div>
        <div class="text-xs text-gray-400 mt-2 flex space-x-2" id="severity-pill-counts"></div>
      </div>
      <div class="bg-gray-900/60 border border-gray-800 rounded-xl p-5 backdrop-blur">
        <div class="text-gray-400 text-xs font-semibold uppercase tracking-wider">Codebase Scope</div>
        <div id="scanned-files" class="mt-2 text-3xl font-bold text-white">0</div>
        <div class="text-xs text-gray-400 mt-2"><span id="skipped-files">0</span> skipped by filter</div>
      </div>
      <div class="bg-gray-900/60 border border-gray-800 rounded-xl p-5 backdrop-blur">
        <div class="text-gray-400 text-xs font-semibold uppercase tracking-wider">Est. LLM Tokens</div>
        <div id="est-tokens" class="mt-2 text-3xl font-bold text-cyan-400">0</div>
        <div class="text-xs text-gray-400 mt-2">Whole-codebase context preserved</div>
      </div>
    </div>

    <!-- Triage & Explain Cohorts Section -->
    <div class="bg-gradient-to-r from-gray-900 via-gray-900/80 to-indigo-950/30 border border-gray-800 rounded-xl p-6 shadow-xl">
      <div class="flex items-center space-x-2 mb-3">
        <i class="fa-solid fa-brain text-cyan-400 text-lg"></i>
        <h2 class="text-lg font-bold text-white">Veriq Explain & Architectural Cohorts</h2>
      </div>
      <p id="explain-summary" class="text-gray-300 leading-relaxed text-sm mb-4"></p>
      <div id="cohorts-list" class="grid grid-cols-1 md:grid-cols-2 gap-3"></div>
    </div>

    <!-- Filter Bar & Findings List -->
    <div class="space-y-4">
      <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 class="text-xl font-bold text-white flex items-center space-x-2">
          <span>Review Findings</span>
          <span id="filtered-count" class="text-xs bg-gray-800 text-gray-300 px-2.5 py-0.5 rounded-full font-normal"></span>
        </h2>
        <div class="flex items-center space-x-2">
          <button onclick="setFilter('all')" class="filter-btn px-3 py-1.5 rounded-lg text-xs font-semibold bg-cyan-600 text-white" data-cat="all">All</button>
          <button onclick="setFilter('security')" class="filter-btn px-3 py-1.5 rounded-lg text-xs font-semibold bg-gray-800 text-gray-400 hover:text-white" data-cat="security"><i class="fa-solid fa-shield-halved mr-1"></i> Security</button>
          <button onclick="setFilter('memory_leak')" class="filter-btn px-3 py-1.5 rounded-lg text-xs font-semibold bg-gray-800 text-gray-400 hover:text-white" data-cat="memory_leak"><i class="fa-solid fa-memory mr-1"></i> Memory</button>
          <button onclick="setFilter('quality')" class="filter-btn px-3 py-1.5 rounded-lg text-xs font-semibold bg-gray-800 text-gray-400 hover:text-white" data-cat="quality"><i class="fa-solid fa-code mr-1"></i> Quality</button>
        </div>
      </div>

      <div id="findings-container" class="space-y-4"></div>
    </div>
  </main>

  <script>
    const report = {report_json_str};

    document.getElementById('repo-target').innerText = report.repo_path || 'Repository';
    document.getElementById('scan-time').innerText = (report.duration_seconds || 0) + 's';
    document.getElementById('total-findings').innerText = (report.findings || []).length;
    document.getElementById('scanned-files').innerText = report.scanned_files_count || 0;
    document.getElementById('skipped-files').innerText = report.skipped_files_count || 0;
    document.getElementById('est-tokens').innerText = '~' + (report.total_estimated_tokens || 0).toLocaleString();

    // Risk badge
    const triage = report.triage || {{}};
    const risk = (triage.risk_level || 'low').toLowerCase();
    const riskEl = document.getElementById('risk-badge');
    const colors = {{
      critical: 'text-red-400',
      high: 'text-red-400',
      medium: 'text-yellow-400',
      low: 'text-emerald-400'
    }};
    riskEl.innerHTML = `<span class="${{colors[risk] || 'text-emerald-400'}} capitalize">${{risk}}</span>`;
    document.getElementById('risk-reason').innerText = triage.reason || 'Calculated based on detected vulnerabilities';
    document.getElementById('explain-summary').innerText = triage.plain_english_summary || 'Review completed across codebase.';

    // Cohorts
    const cohortsContainer = document.getElementById('cohorts-list');
    (triage.cohorts || []).forEach(c => {{
      const card = document.createElement('div');
      card.className = "bg-gray-800/40 border border-gray-700/60 rounded-lg p-3 text-xs";
      card.innerHTML = `<div class="font-bold text-cyan-300 mb-1">${{c.name}}</div>
                        <div class="text-gray-300 mb-2">${{c.description}}</div>
                        <div class="text-gray-500 font-mono text-[11px] truncate">${{(c.files || []).join(', ')}}</div>`;
      cohortsContainer.appendChild(card);
    }});

    // Render findings
    let activeFilter = 'all';

    function setFilter(cat) {{
      activeFilter = cat;
      document.querySelectorAll('.filter-btn').forEach(btn => {{
        if (btn.getAttribute('data-cat') === cat) {{
          btn.className = "filter-btn px-3 py-1.5 rounded-lg text-xs font-semibold bg-cyan-600 text-white";
        }} else {{
          btn.className = "filter-btn px-3 py-1.5 rounded-lg text-xs font-semibold bg-gray-800 text-gray-400 hover:text-white";
        }}
      }});
      renderFindings();
    }}

    function renderFindings() {{
      const container = document.getElementById('findings-container');
      container.innerHTML = '';
      const list = (report.findings || []).filter(f => activeFilter === 'all' || f.category.toLowerCase() === activeFilter.toLowerCase());
      document.getElementById('filtered-count').innerText = `${{list.length}} issues`;

      if (list.length === 0) {{
        container.innerHTML = `<div class="p-8 text-center bg-gray-900/40 border border-gray-800 rounded-xl text-gray-400">
                                <i class="fa-solid fa-check-circle text-3xl text-emerald-500 mb-2"></i>
                                <p>No issues found for this filter!</p>
                              </div>`;
        return;
      }}

      list.forEach((f, idx) => {{
        const card = document.createElement('div');
        const badgeClass = `badge-${{f.severity.toLowerCase()}}`;
        card.className = "bg-gray-900/60 border border-gray-800 rounded-xl p-5 hover:border-gray-700 transition shadow-sm";
        card.innerHTML = `
          <div class="flex items-start justify-between gap-4">
            <div class="space-y-1">
              <div class="flex items-center space-x-2">
                <span class="px-2 py-0.5 rounded text-[11px] font-bold uppercase ${{badgeClass}}">${{f.severity}}</span>
                <span class="text-xs text-gray-400 font-semibold uppercase px-2 py-0.5 bg-gray-800 rounded">${{f.category}}</span>
                <span class="text-xs text-gray-500 font-mono">${{f.file}}:${{f.line_start}}-${{f.line_end}}</span>
              </div>
              <h3 class="text-base font-bold text-white pt-1">${{f.title}}</h3>
            </div>
            <span class="text-xs text-gray-500 font-mono">${{f.scanner || 'llm'}}</span>
          </div>
          <p class="text-sm text-gray-300 mt-3 leading-relaxed">${{f.explanation}}</p>
          ${{f.suggested_fix ? `
            <div class="mt-4 pt-3 border-t border-gray-800">
              <div class="text-xs font-semibold text-emerald-400 uppercase mb-2 flex items-center">
                <i class="fa-solid fa-wand-magic-sparkles mr-1.5"></i> Suggested Remediation
              </div>
              <pre class="bg-gray-950 p-3 rounded-lg text-xs text-emerald-300 overflow-x-auto border border-gray-800"><code>${{escapeHtml(f.suggested_fix)}}</code></pre>
            </div>
          ` : ''}}
        `;
        container.appendChild(card);
      }});
    }}

    function escapeHtml(text) {{
      return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    }}

    renderFindings();
  </script>
</body>
</html>
"""
    return html
