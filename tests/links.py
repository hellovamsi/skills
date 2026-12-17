"""Check repository Markdown links and keep installed skills self-contained."""
import re
from pathlib import Path
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parents[1]
errors = []
for document in [ROOT / "README.md", *ROOT.glob("examples/*.md"),
                 *ROOT.glob("tests/*.md"), *ROOT.glob("skills/**/*.md")]:
    base = ROOT
    if document.is_relative_to(ROOT / "skills"):
        base = ROOT / "skills" / document.relative_to(ROOT / "skills").parts[0]
    for link in re.findall(r"\]\(([^)]+)\)", document.read_text()):
        url = urlsplit(link)
        if url.scheme or url.netloc:
            continue
        target = (document.parent / unquote(url.path)).resolve() if url.path else document
        if not target.is_relative_to(base) or not target.is_file():
            errors.append(f"{document.relative_to(ROOT)} links outside its package or to a missing file: {link}")
        elif url.fragment:
            headings = re.findall(r"^#+ (.+)$", target.read_text(), re.MULTILINE)
            anchors = {re.sub(r"[^\w -]", "", h.lower()).replace(" ", "-") for h in headings}
            if unquote(url.fragment) not in anchors:
                errors.append(f"{document.relative_to(ROOT)} has a missing anchor: {link}")
if errors:
    raise SystemExit("\n".join(errors))
print("Local Markdown links and anchors verified")
