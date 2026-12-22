#!/usr/bin/env python3
"""Export live local WordPress site into a static bundle for GitHub Pages."""

from __future__ import annotations

import argparse
import os
import posixpath
import re
import shutil
import urllib.request
from pathlib import Path
from urllib.parse import urljoin, urlparse

PAGES = ["/", "/licenses/", "/privacy-policy/"]

STATIC_FORM_SCRIPT = """<script>
(function () {
  var form = document.querySelector('#wpforms-form-57, .wpforms-form');
  if (!form) return;
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var phone = form.querySelector('input[type="tel"], input[name*="fields][3]"]');
    var name = form.querySelector('input[type="text"]');
    var consent = form.querySelector('input[type="checkbox"]');
    if (name && !name.value.trim()) { name.focus(); return; }
    if (phone && !phone.value.trim()) { phone.focus(); return; }
    if (consent && !consent.checked) { consent.focus(); return; }
    var note = form.querySelector('.dc-static-confirm');
    if (!note) {
      note = document.createElement('div');
      note.className = 'dc-static-confirm';
      note.style.cssText = 'margin-top:14px;padding:12px 14px;border-radius:10px;background:#e6f4f1;color:#0b5d50;font-size:14px;line-height:1.45;';
      form.appendChild(note);
    }
    note.textContent = 'Заявка принята (демо-версия на GitHub Pages). Для реальной записи позвоните +7 843 207 27 52 или напишите в MAX.';
    form.reset();
  }, true);
})();
</script>"""


def fetch_bytes(url: str) -> bytes:
    req = urllib.request.Request(url, headers={"User-Agent": "dent-centre-static-export/1.0"})
    with urllib.request.urlopen(req, timeout=15) as resp:
        return resp.read()


def collect_asset_paths(html: str, origin: str) -> set[str]:
    found: set[str] = set()
    # Attributes (single or double quotes)
    for m in re.findall(r"""(?:href|src|data-full)\s*=\s*(?:"([^"]+)"|'([^']+)')""", html):
        raw = m[0] or m[1]
        if raw.startswith(origin):
            raw = raw[len(origin):]
        path = raw.split("?", 1)[0].split("#", 1)[0]
        if path.startswith("/wp-content/") or path.startswith("/wp-includes/"):
            found.add(path)
    # Importmap JSON entries
    for m in re.findall(r'"(https?://[^"]+/(?:wp-content|wp-includes)/[^"]+)"', html):
        parsed = urlparse(m)
        if f"{parsed.scheme}://{parsed.netloc}" == origin:
            found.add(parsed.path)
    return found


def collect_css_urls(css_text: str, css_path: str) -> set[str]:
    found: set[str] = set()
    css_dir = posixpath.dirname(css_path)
    for raw in re.findall(r"""url\(\s*['"]?([^)'"\s]+)['"]?\s*\)""", css_text):
        if raw.startswith(("data:", "http://", "https://", "#")):
            continue
        clean = raw.split("?", 1)[0].split("#", 1)[0]
        resolved = posixpath.normpath(posixpath.join(css_dir, clean))
        if resolved.startswith("/wp-content/") or resolved.startswith("/wp-includes/"):
            found.add(resolved)
    return found


def rewrite_html(html: str, origin: str, base_path: str, is_home: bool) -> str:
    prefix = base_path.rstrip("/")
    # Strip WP API / oEmbed / feed / xmlrpc meta links
    html = re.sub(r'<link[^>]+(?:wp-json|xmlrpc\.php|/feed/|/comments/feed/|shortlink)[^>]*>\s*', '', html)
    # Rewrite full origin URLs (plain and JSON-escaped) to base_path
    html = html.replace(origin + "/", prefix + "/")
    html = html.replace(origin + '"', prefix + '/"')
    html = html.replace(origin + "'", prefix + "/'")
    escaped_origin = origin.replace("/", r"\/")
    escaped_prefix = prefix.replace("/", r"\/")
    html = html.replace(escaped_origin + r"\/", escaped_prefix + r"\/")
    # Rewrite root-relative asset & internal page paths
    for attr in ("href", "src", "data-full", "action"):
        html = re.sub(
            rf'({attr}\s*=\s*["\'])/(wp-content/|wp-includes/|licenses/|privacy-policy/|#)',
            rf'\1{prefix}/\2',
            html,
        )
        html = re.sub(
            rf'({attr}\s*=\s*["\'])/(["\'])',
            rf'\1{prefix}/\2',
            html,
        )
    if is_home:
        html = html.replace("</body>", STATIC_FORM_SCRIPT + "\n</body>")
    return html


def export_site(origin: str, base_path: str, out_dir: Path) -> None:
    if out_dir.exists():
        shutil.rmtree(out_dir)
    out_dir.mkdir(parents=True)
    (out_dir / ".nojekyll").write_text("", encoding="utf-8")

    origin = origin.rstrip("/")
    all_assets: set[str] = set()
    rendered: dict[str, str] = {}

    for page in PAGES:
        html = fetch_bytes(origin + page).decode("utf-8")
        all_assets.update(collect_asset_paths(html, origin))
        rendered[page] = rewrite_html(html, origin, base_path, is_home=(page == "/"))

    # Download assets & discover nested CSS url(...) dependencies (fonts, etc.)
    queue = sorted(all_assets)
    seen: set[str] = set()
    while queue:
        asset_path = queue.pop(0)
        if asset_path in seen:
            continue
        seen.add(asset_path)
        data = fetch_bytes(origin + asset_path)
        dest = out_dir / asset_path.lstrip("/")
        dest.parent.mkdir(parents=True, exist_ok=True)
        dest.write_bytes(data)
        if asset_path.endswith(".css"):
            for nested in collect_css_urls(data.decode("utf-8", "replace"), asset_path):
                if nested not in seen:
                    queue.append(nested)

    # Write HTML pages
    for page, html in rendered.items():
        if page == "/":
            target = out_dir / "index.html"
        else:
            target = out_dir / page.strip("/") / "index.html"
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(html, encoding="utf-8")

    # Add root favicon.ico copy from favicon.png to avoid 404 noise
    fav_png = out_dir / "wp-content/themes/freelance-kit/assets/images/dental-centre/favicon.png"
    if fav_png.exists():
        shutil.copyfile(fav_png, out_dir / "favicon.ico")

    print(f"Exported {len(rendered)} pages and {len(seen)} assets to {out_dir}")


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--origin", default="http://localhost:8083")
    parser.add_argument("--base-path", default="/centr-stomatologii")
    parser.add_argument("--out", default="dist/gh-pages")
    args = parser.parse_args()
    export_site(args.origin, args.base_path, Path(args.out))


if __name__ == "__main__":
    main()
