/* ==========================================================================
   i18n.js - Selector de idioma del portfolio (ES por defecto | EN | FR)
   El HTML se sirve siempre en espanol: los diccionarios solo se cargan
   cuando el visitante elige ingles o frances, y traducen el DOM al vuelo.
   Para anadir/cambiar un texto: edita lang/en.js y lang/fr.js usando como
   clave el texto espanol EXACTO que aparece en el HTML.
   ========================================================================== */
(function () {
    'use strict';

    var LANGS = ['es', 'en', 'fr'];
    var LABELS = { es: 'ES', en: 'EN', fr: 'FR' };
    var TITLES = {
        es: 'Ver en espanol / View in Spanish / Voir en espagnol',
        en: 'View in English / Ver en ingles',
        fr: 'Voir en francais / Ver en frances'
    };
    var LOCALES = { es: 'es_ES', en: 'en_US', fr: 'fr_FR' };
    var DEFAULT = 'es';
    var STORE_KEY = 'portfolio-idioma';

    var META_KEYS = {
        description: 1, 'og:title': 1, 'og:description': 1, 'og:image:alt': 1,
        'og:site_name': 1, 'twitter:title': 1, 'twitter:description': 1
    };
    var ATTRS = ['alt', 'title', 'aria-label', 'placeholder'];
    var SKIP_TAGS = /^(SCRIPT|STYLE|NOSCRIPT|CODE|PRE|TEXTAREA|SVG)$/;

    function norm(s) {
        return String(s).replace(/\s+/g, ' ').trim();
    }

    function pick(value) {
        if (!value) return null;
        value = String(value).toLowerCase().slice(0, 2);
        return LANGS.indexOf(value) >= 0 ? value : null;
    }

    function fromUrl() {
        try {
            return pick(new URLSearchParams(location.search).get('lang'));
        } catch (e) { return null; }
    }

    function fromStore() {
        try { return pick(localStorage.getItem(STORE_KEY)); } catch (e) { return null; }
    }

    var lang = fromUrl() || fromStore() || DEFAULT;
    var root = document.documentElement;

    root.setAttribute('lang', lang);
    if (lang !== DEFAULT) {
        root.className = (root.className ? root.className + ' ' : '') + 'i18n-pending';
    }

    function unsuspend() {
        root.className = norm(root.className.replace(/i18n-pending/g, ' '));
    }

    /* ------------------------------ selector ------------------------------ */
    function buildSwitch() {
        var wrap = document.createElement('div');
        wrap.className = 'lang-switch';
        wrap.setAttribute('role', 'group');
        wrap.setAttribute('aria-label', 'Idioma / Language');

        LANGS.forEach(function (code) {
            var a = document.createElement('a');
            a.href = '?lang=' + code + (location.hash || '');
            a.textContent = LABELS[code];
            a.setAttribute('hreflang', code);
            a.setAttribute('lang', code);
            a.title = TITLES[code];
            if (code === lang) {
                a.setAttribute('aria-current', 'true');
                a.addEventListener('click', function (e) { e.preventDefault(); });
            } else {
                a.addEventListener('click', function () {
                    try { localStorage.setItem(STORE_KEY, code); } catch (e) {}
                });
            }
            wrap.appendChild(a);
        });

        var nav = document.querySelector('.navbar nav');
        if (nav) {
            nav.appendChild(wrap);
        } else {
            wrap.className += ' floating';
            document.body.appendChild(wrap);
        }
    }

    /* ----------------------------- traduccion ----------------------------- */
    function translateTexts(dict) {
        var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null, false);
        var nodes = [];
        var node;
        while ((node = walker.nextNode())) {
            var parent = node.parentNode;
            if (!parent || SKIP_TAGS.test(parent.nodeName)) continue;
            if (parent.closest && parent.closest('.lang-switch')) continue;
            nodes.push(node);
        }
        nodes.forEach(function (n) {
            var raw = n.nodeValue;
            if (!raw || !raw.trim()) return;
            var key = norm(raw);
            if (!Object.prototype.hasOwnProperty.call(dict, key)) return;
            var lead = raw.match(/^\s*/)[0];
            var trail = raw.match(/\s*$/)[0];
            n.nodeValue = lead + dict[key] + trail;
        });
    }

    function translateAttrs(dict) {
        var els = document.querySelectorAll('[alt],[title],[aria-label],[placeholder]');
        Array.prototype.forEach.call(els, function (el) {
            ATTRS.forEach(function (attr) {
                var value = el.getAttribute(attr);
                if (!value) return;
                var key = norm(value);
                if (Object.prototype.hasOwnProperty.call(dict, key)) {
                    el.setAttribute(attr, dict[key]);
                }
            });
        });
    }

    function translateMeta(dict) {
        var title = document.querySelector('title');
        if (title) {
            var key = norm(title.textContent);
            if (Object.prototype.hasOwnProperty.call(dict, key)) title.textContent = dict[key];
        }

        Array.prototype.forEach.call(document.querySelectorAll('meta'), function (m) {
            var name = m.getAttribute('name') || m.getAttribute('property');
            if (!name || !META_KEYS[name]) return;
            var content = m.getAttribute('content');
            if (!content) return;
            var k = norm(content);
            if (Object.prototype.hasOwnProperty.call(dict, k)) {
                var val = dict[k];
                if (name === 'og:site_name') return; /* nombre propio, no se traduce */
                m.setAttribute('content', val);
            }
        });

        var locale = document.querySelector('meta[property="og:locale"]');
        if (locale) locale.setAttribute('content', LOCALES[lang] || LOCALES[DEFAULT]);
    }

    function apply(dict) {
        if (!dict) return;
        translateTexts(dict);
        translateAttrs(dict);
        translateMeta(dict);
    }

    /* ------------------------------- arranque ------------------------------ */
    function run() {
        buildSwitch();
        if (lang === DEFAULT) return;

        var s = document.createElement('script');
        s.src = 'lang/' + lang + '.js?v=3';
        s.onload = function () {
            try { apply(window.I18N_DICT || {}); } catch (e) {}
            unsuspend();
        };
        s.onerror = unsuspend;
        document.head.appendChild(s);

        /* Red de seguridad: si el diccionario tarda o falla, se muestra el espanol */
        setTimeout(unsuspend, 2500);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', run);
    } else {
        run();
    }
})();
