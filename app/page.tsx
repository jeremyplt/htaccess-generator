"use client";
import { useState } from "react";

export default function Home() {
  const [opts, setOpts] = useState({
    forceHttps: true, wwwRedirect: "www-to-non" as "none" | "www-to-non" | "non-to-www",
    gzip: true, caching: true, hotlinkProtection: false,
    customErrors: true, error404: "/404.html", error500: "/500.html",
    blockIps: "", redirects: [{ from: "/old-page", to: "/new-page" }],
  });

  const generate = () => {
    const lines: string[] = [];

    if (opts.forceHttps) {
      lines.push("# Force HTTPS");
      lines.push("RewriteEngine On");
      lines.push("RewriteCond %{HTTPS} off");
      lines.push("RewriteRule ^(.*)$ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]");
      lines.push("");
    }

    if (opts.wwwRedirect === "www-to-non") {
      lines.push("# Remove www");
      lines.push("RewriteCond %{HTTP_HOST} ^www\\.(.*)$ [NC]");
      lines.push("RewriteRule ^(.*)$ https://%1/$1 [R=301,L]");
      lines.push("");
    } else if (opts.wwwRedirect === "non-to-www") {
      lines.push("# Add www");
      lines.push("RewriteCond %{HTTP_HOST} !^www\\. [NC]");
      lines.push("RewriteRule ^(.*)$ https://www.%{HTTP_HOST}/$1 [R=301,L]");
      lines.push("");
    }

    if (opts.gzip) {
      lines.push("# Gzip Compression");
      lines.push("<IfModule mod_deflate.c>");
      lines.push("  AddOutputFilterByType DEFLATE text/html text/css text/javascript application/javascript application/json");
      lines.push("</IfModule>");
      lines.push("");
    }

    if (opts.caching) {
      lines.push("# Browser Caching");
      lines.push("<IfModule mod_expires.c>");
      lines.push("  ExpiresActive On");
      lines.push('  ExpiresByType image/jpg "access plus 1 year"');
      lines.push('  ExpiresByType image/png "access plus 1 year"');
      lines.push('  ExpiresByType image/svg+xml "access plus 1 year"');
      lines.push('  ExpiresByType text/css "access plus 1 month"');
      lines.push('  ExpiresByType application/javascript "access plus 1 month"');
      lines.push("</IfModule>");
      lines.push("");
    }

    if (opts.customErrors) {
      lines.push("# Custom Error Pages");
      lines.push(`ErrorDocument 404 ${opts.error404}`);
      lines.push(`ErrorDocument 500 ${opts.error500}`);
      lines.push("");
    }

    if (opts.redirects.length > 0) {
      lines.push("# Redirects");
      opts.redirects.filter((r) => r.from && r.to).forEach((r) => {
        lines.push(`Redirect 301 ${r.from} ${r.to}`);
      });
      lines.push("");
    }

    if (opts.blockIps) {
      lines.push("# Block IPs");
      lines.push("<RequireAll>");
      lines.push("  Require all granted");
      opts.blockIps.split("\n").filter(Boolean).forEach((ip) => {
        lines.push(`  Require not ip ${ip.trim()}`);
      });
      lines.push("</RequireAll>");
    }

    return lines.join("\n");
  };

  const output = generate();

  return (
    <main className="max-w-5xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">⚙️ .htaccess Generator</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div className="bg-gray-900 rounded-xl p-4 border border-gray-800 space-y-3">
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={opts.forceHttps} onChange={(e) => setOpts({ ...opts, forceHttps: e.target.checked })} /> Force HTTPS</label>
            <div>
              <label className="text-xs text-gray-400">WWW Redirect</label>
              <select value={opts.wwwRedirect} onChange={(e) => setOpts({ ...opts, wwwRedirect: e.target.value as any })} className="w-full bg-gray-800 rounded px-3 py-2 text-sm mt-1">
                <option value="none">None</option>
                <option value="www-to-non">www to non-www</option>
                <option value="non-to-www">non-www to www</option>
              </select>
            </div>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={opts.gzip} onChange={(e) => setOpts({ ...opts, gzip: e.target.checked })} /> Gzip Compression</label>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={opts.caching} onChange={(e) => setOpts({ ...opts, caching: e.target.checked })} /> Browser Caching</label>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={opts.customErrors} onChange={(e) => setOpts({ ...opts, customErrors: e.target.checked })} /> Custom Error Pages</label>
          </div>

          <div className="bg-gray-900 rounded-xl p-4 border border-gray-800">
            <label className="text-xs text-gray-400">Block IPs (one per line)</label>
            <textarea value={opts.blockIps} onChange={(e) => setOpts({ ...opts, blockIps: e.target.value })} className="w-full bg-gray-800 rounded px-2 py-1.5 text-sm font-mono min-h-[60px] mt-1" placeholder="192.168.1.1" />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-400">.htaccess</span>
            <button onClick={() => { navigator.clipboard.writeText(output); alert("Copied!"); }} className="bg-blue-600 hover:bg-blue-500 px-3 py-1.5 rounded-lg text-sm">📋 Copy</button>
          </div>
          <pre className="bg-gray-900 rounded-xl p-5 border border-gray-800 text-xs font-mono text-green-400 whitespace-pre-wrap overflow-auto max-h-[500px]">{output}</pre>
        </div>
      </div>
    </main>
  );
}
