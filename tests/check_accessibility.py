"""Verificações estruturais e de contraste; execute com python3 tests/check_accessibility.py.

Não substituem uma avaliação no navegador com zoom, teclado e leitor de tela.
"""
from html.parser import HTMLParser
from pathlib import Path
import re
import unittest

ROOT = Path(__file__).resolve().parents[1]


class Document(HTMLParser):
    def __init__(self, text):
        super().__init__()
        self.tags = []
        self.title = ""
        self.in_title = False
        self.feed(text)

    def handle_starttag(self, tag, attrs):
        self.tags.append((tag, dict(attrs)))
        if tag == "title":
            self.in_title = True

    def handle_endtag(self, tag):
        if tag == "title":
            self.in_title = False

    def handle_data(self, data):
        if self.in_title:
            self.title += data


def contrast(foreground, background):
    def luminance(color):
        rgb = [int(color[i:i + 2], 16) / 255 for i in (1, 3, 5)]
        rgb = [value / 12.92 if value <= .04045 else ((value + .055) / 1.055) ** 2.4 for value in rgb]
        return sum(value * weight for value, weight in zip(rgb, (.2126, .7152, .0722)))
    light, dark = sorted((luminance(foreground), luminance(background)), reverse=True)
    return (light + .05) / (dark + .05)


class AccessibilityChecks(unittest.TestCase):
    def test_pages(self):
        titles = set()
        # design.html é a referência original, não uma página da aplicação.
        for filename in ("index.html", "eventos.html", "criar-evento.html", "evento.html", "sobre.html"):
            path = ROOT / filename
            with self.subTest(page=path.name):
                doc = Document(path.read_text())
                self.assertEqual(next(attrs for tag, attrs in doc.tags if tag == "html")["lang"], "pt-BR")
                self.assertTrue(doc.title.strip())
                self.assertNotIn(doc.title, titles)
                titles.add(doc.title)
                ids = [attrs["id"] for _, attrs in doc.tags if "id" in attrs]
                self.assertEqual(len(ids), len(set(ids)))
                headings = [int(tag[1]) for tag, _ in doc.tags if re.fullmatch(r"h[1-6]", tag)]
                self.assertEqual(headings.count(1), 1)
                self.assertEqual(headings[0], 1)
                for previous, current in zip(headings, headings[1:]):
                    self.assertLessEqual(current, previous + 1)
                for landmark in ("header", "nav", "main", "footer"):
                    self.assertTrue(any(tag == landmark for tag, _ in doc.tags))
                for tag, attrs in doc.tags:
                    if tag in ("input", "select", "textarea"):
                        self.assertTrue(any(name == "label" and label.get("for") == attrs.get("id") for name, label in doc.tags))
                    if tag == "img":
                        self.assertIn("alt", attrs)
                    if tag == "svg":
                        self.assertEqual(attrs.get("aria-hidden"), "true")
                        self.assertEqual(attrs.get("focusable"), "false")
                    for reference in ("aria-labelledby", "aria-describedby"):
                        for target in attrs.get(reference, "").split():
                            self.assertIn(target, ids)
                    self.assertNotIn("onclick", attrs)
                    self.assertNotEqual((tag, attrs.get("role")), ("div", "button"))
                    if "tabindex" in attrs:
                        self.assertLessEqual(int(attrs["tabindex"]), 0)
                main = next(attrs for tag, attrs in doc.tags if tag == "main")
                self.assertEqual(main.get("tabindex"), "-1")
                self.assertTrue(any(attrs.get("href") == "#main" for _, attrs in doc.tags))

    def test_text_contrast(self):
        # Pares de cores da interface própria (não inclui cartografia ou controles externos).
        css = (ROOT / "styles.css").read_text()
        tokens = dict(re.findall(r"--([\w-]+):\s*(#[0-9a-fA-F]{6})", css))
        pairs = {
            "texto principal": (tokens["ink"], tokens["surface"]),
            "texto secundário": (tokens["ink-soft"], tokens["surface"]),
            "texto nos cartões escuros": (tokens["ink-soft"], tokens["surface-card"]),
            "destaque rosa": (tokens["rose"], tokens["surface"]),
            "destaque menta": (tokens["mint"], tokens["surface"]),
            "destaque dourado": (tokens["gold"], tokens["surface"]),
            "botão e cartão rosa": ("#1d0910", tokens["rose"]),
            "cartão menta": ("#081c15", tokens["mint"]),
            "cartão dourado": ("#1f1704", tokens["gold"]),
            "polaroid": (tokens["paper-ink"], tokens["paper"]),
            "legenda da polaroid": ("#554246", tokens["paper"]),
            "link na polaroid": ("#a2385c", tokens["paper"]),
            "categoria": ("#5d213b", "#ead7df"),
            "erro no formulário": (tokens["error"], tokens["surface-card"]),
            "erro no cadastro de interesse": (tokens["error"], tokens["surface"]),
            "sucesso no formulário": (tokens["mint"], tokens["surface-card"]),
        }
        for name, colors in pairs.items():
            with self.subTest(component=name):
                self.assertGreaterEqual(contrast(*colors), 4.5)

    def test_focus_indicator_contrast(self):
        css = (ROOT / "styles.css").read_text()
        tokens = dict(re.findall(r"--([\w-]+):\s*(#[0-9a-fA-F]{6})", css))
        self.assertGreaterEqual(contrast(tokens["ink"], tokens["surface"]), 3)
        for background in (tokens["rose"], tokens["mint"], tokens["gold"], tokens["paper"]):
            self.assertGreaterEqual(contrast("#151314", background), 3)

    def test_form_announcements(self):
        for filename, prefix in (("index.html", "subscribe"), ("criar-evento.html", "form")):
            with self.subTest(page=filename):
                doc = Document((ROOT / filename).read_text())
                by_id = {attrs["id"]: attrs for _, attrs in doc.tags if "id" in attrs}
                self.assertEqual(by_id[prefix + "-status"].get("aria-live"), "polite")
                self.assertEqual(by_id[prefix + "-error"].get("role"), "alert")
                self.assertEqual(by_id[prefix + "-error"].get("aria-live"), "assertive")
                # O resultado persistente já é anunciado; o toast não deve repeti-lo.
                self.assertEqual(by_id["toast"].get("aria-hidden"), "true")

    def test_relative_units_and_focus(self):
        css = (ROOT / "styles.css").read_text()
        self.assertIsNone(re.search(r"\dpx\b", css))
        self.assertNotIn("outline:none", css.replace(" ", ""))
        self.assertIn(":focus-visible", css)
        self.assertIn("prefers-reduced-motion", css)
        self.assertIn("forced-colors", css)


if __name__ == "__main__":
    unittest.main()
