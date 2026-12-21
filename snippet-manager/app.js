/* Snippet Manager: add / edit / delete, search, tag filter, copy, Prism highlighting.
   Snippets are kept in localStorage; all user text is inserted with textContent
   (never innerHTML), so snippet content cannot inject markup. */
(function () {
  'use strict';

  var STORAGE_KEY = 'snippet-manager.v1';

  // label shown to the user -> Prism grammar id
  var LANGUAGES = [
    ['JavaScript', 'javascript'], ['TypeScript', 'typescript'], ['Python', 'python'],
    ['C#', 'csharp'], ['Java', 'java'], ['C++', 'cpp'], ['Go', 'go'], ['Rust', 'rust'],
    ['PHP', 'php'], ['Ruby', 'ruby'], ['SQL', 'sql'], ['HTML', 'markup'], ['CSS', 'css'],
    ['JSON', 'json'], ['YAML', 'yaml'], ['Bash', 'bash'], ['Plain text', 'none']
  ];

  var SEED = [
    {
      title: 'Debounce',
      language: 'javascript',
      tags: ['javascript', 'utility', 'performance'],
      description: 'Delay a function until calls stop for a while.',
      code: 'function debounce(fn, wait = 200) {\n  let timer;\n  return (...args) => {\n    clearTimeout(timer);\n    timer = setTimeout(() => fn(...args), wait);\n  };\n}'
    },
    {
      title: 'Read a file safely',
      language: 'python',
      tags: ['python', 'files'],
      description: 'Context manager closes the file even on errors.',
      code: 'from pathlib import Path\n\ndef read_lines(path):\n    with Path(path).open(encoding="utf-8") as f:\n        return [line.rstrip("\\n") for line in f]'
    },
    {
      title: 'Top customers by revenue',
      language: 'sql',
      tags: ['sql', 'reporting'],
      description: '',
      code: 'SELECT c.name, SUM(o.total) AS revenue\nFROM customers c\nJOIN orders o ON o.customer_id = c.id\nGROUP BY c.name\nORDER BY revenue DESC\nLIMIT 10;'
    },
    {
      title: 'Group items with LINQ',
      language: 'csharp',
      tags: ['csharp', 'linq', 'utility'],
      description: 'Count items per key.',
      code: 'var counts = items\n    .GroupBy(i => i.Category)\n    .ToDictionary(g => g.Key, g => g.Count());'
    }
  ];

  var els = {
    search: document.getElementById('search'),
    newBtn: document.getElementById('new-btn'),
    tagList: document.getElementById('tag-list'),
    clearTags: document.getElementById('clear-tags'),
    status: document.getElementById('status'),
    grid: document.getElementById('snippets'),
    dialog: document.getElementById('editor'),
    form: document.getElementById('editor-form'),
    formTitle: document.getElementById('editor-title'),
    formError: document.getElementById('form-error'),
    cancel: document.getElementById('cancel-btn'),
    fTitle: document.getElementById('f-title'),
    fLanguage: document.getElementById('f-language'),
    fTags: document.getElementById('f-tags'),
    fDescription: document.getElementById('f-description'),
    fCode: document.getElementById('f-code')
  };

  var snippets = load();
  var activeTags = [];   // tags currently filtering (a snippet must have all of them)
  var query = '';
  var editingId = null;  // null while adding a new snippet

  /* ---------- storage ---------- */

  function load() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw !== null) {
        var parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) { /* corrupt or unavailable storage: fall back to the samples */ }
    return SEED.map(function (s) { return withId(s); });
  }

  function save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(snippets)); } catch (e) { /* e.g. private mode */ }
  }

  function withId(s) {
    s.id = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    return s;
  }

  /* ---------- helpers ---------- */

  function languageLabel(id) {
    for (var i = 0; i < LANGUAGES.length; i++) if (LANGUAGES[i][1] === id) return LANGUAGES[i][0];
    return id;
  }

  function parseTags(text) {
    var seen = {};
    return text.split(',')
      .map(function (t) { return t.trim().toLowerCase(); })
      .filter(function (t) { return t && !seen[t] && (seen[t] = true); });
  }

  // Tiny element builder; text is always set through textContent.
  function el(tag, props, children) {
    var node = document.createElement(tag);
    Object.keys(props || {}).forEach(function (k) {
      if (k === 'text') node.textContent = props[k];
      else if (k === 'className') node.className = props[k];
      else node.setAttribute(k, props[k]);
    });
    (children || []).forEach(function (c) { node.appendChild(c); });
    return node;
  }

  function matches(s) {
    if (activeTags.some(function (t) { return s.tags.indexOf(t) === -1; })) return false;
    if (!query) return true;
    var haystack = [s.title, s.description, s.code, s.tags.join(' '), languageLabel(s.language)]
      .join('\n').toLowerCase();
    // every word typed must appear somewhere
    return query.split(/\s+/).every(function (w) { return haystack.indexOf(w) !== -1; });
  }

  /* ---------- rendering ---------- */

  function render() {
    renderTags();
    renderCards();
  }

  function renderTags() {
    var counts = {};
    snippets.forEach(function (s) { s.tags.forEach(function (t) { counts[t] = (counts[t] || 0) + 1; }); });
    // drop selected tags that no snippet uses any more (e.g. after a delete or edit)
    activeTags = activeTags.filter(function (t) { return counts[t]; });

    els.tagList.textContent = '';
    var names = Object.keys(counts).sort();
    if (!names.length) {
      els.tagList.appendChild(el('li', { className: 'empty-tags', text: 'No tags yet' }));
    }
    names.forEach(function (t) {
      var pressed = activeTags.indexOf(t) !== -1;
      var btn = el('button', { type: 'button', className: 'tag-btn', 'aria-pressed': String(pressed), 'data-tag': t }, [
        el('span', { text: '#' + t }),
        el('span', { className: 'tag-count', text: String(counts[t]) })
      ]);
      els.tagList.appendChild(el('li', {}, [btn]));
    });
    els.clearTags.hidden = activeTags.length === 0;
  }

  function renderCards() {
    var shown = snippets.filter(matches);
    els.grid.textContent = '';

    if (!shown.length) {
      els.grid.appendChild(el('div', {
        className: 'empty',
        text: snippets.length ? 'No snippets match your search or tag filter.' : 'No snippets yet. Click “New snippet” to add one.'
      }));
    }
    shown.forEach(function (s) { els.grid.appendChild(card(s)); });

    els.status.textContent = 'Showing ' + shown.length + ' of ' + snippets.length + ' snippet' + (snippets.length === 1 ? '' : 's');

    // Highlight after the nodes are in the DOM
    Prism.highlightAllUnder(els.grid);
  }

  function card(s) {
    var meta = [el('span', { className: 'badge', text: languageLabel(s.language) })];
    s.tags.forEach(function (t) {
      meta.push(el('button', {
        type: 'button',
        className: 'chip' + (activeTags.indexOf(t) !== -1 ? ' active' : ''),
        'data-tag': t,
        'aria-label': 'Filter by tag ' + t,
        text: '#' + t
      }));
    });

    var head = el('div', { className: 'card-head' }, [el('h3', { className: 'card-title', text: s.title })]);
    if (s.description) head.appendChild(el('p', { className: 'card-desc', text: s.description }));
    head.appendChild(el('div', { className: 'card-meta' }, meta));

    var codeEl = el('code', { className: 'language-' + s.language, text: s.code });
    var pre = el('pre', { className: 'language-' + s.language, tabindex: '0' }, [codeEl]);
    var copy = el('button', {
      type: 'button', className: 'copy-btn', 'data-action': 'copy',
      'aria-label': 'Copy code of ' + s.title, text: 'Copy'
    });

    var actions = el('div', { className: 'card-actions' }, [
      el('button', { type: 'button', className: 'btn btn-small', 'data-action': 'edit', text: 'Edit' }),
      el('button', { type: 'button', className: 'btn btn-small btn-danger', 'data-action': 'delete', text: 'Delete' })
    ]);

    return el('article', { className: 'card', 'data-id': s.id }, [head, el('div', { className: 'code-wrap' }, [copy, pre]), actions]);
  }

  /* ---------- clipboard ---------- */

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      // If the Clipboard API is refused (permissions), try the legacy route
      return navigator.clipboard.writeText(text).catch(function () { return legacyCopy(text); });
    }
    return legacyCopy(text);
  }

  // Works in non-secure contexts too (e.g. plain http)
  function legacyCopy(text) {
    return new Promise(function (resolve, reject) {
      var ta = el('textarea', { 'aria-hidden': 'true' });
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { /* handled below */ }
      document.body.removeChild(ta);
      ok ? resolve() : reject(new Error('copy failed'));
    });
  }

  function flash(btn, label, ok) {
    btn.textContent = label;
    btn.classList.toggle('copied', ok);
    clearTimeout(btn._timer);
    btn._timer = setTimeout(function () { btn.textContent = 'Copy'; btn.classList.remove('copied'); }, 1500);
  }

  /* ---------- editor dialog ---------- */

  function openEditor(snippet) {
    editingId = snippet ? snippet.id : null;
    els.formTitle.textContent = snippet ? 'Edit snippet' : 'New snippet';
    els.fTitle.value = snippet ? snippet.title : '';
    els.fLanguage.value = snippet ? snippet.language : 'javascript';
    els.fTags.value = snippet ? snippet.tags.join(', ') : '';
    els.fDescription.value = snippet ? snippet.description : '';
    els.fCode.value = snippet ? snippet.code : '';
    els.formError.hidden = true;
    els.dialog.showModal();
    els.fTitle.focus();
  }

  function showError(msg, field) {
    els.formError.textContent = msg;
    els.formError.hidden = false;
    field.focus();
  }

  function submitEditor(e) {
    e.preventDefault();
    var title = els.fTitle.value.trim();
    var code = els.fCode.value;
    if (!title) return showError('Please enter a title.', els.fTitle);
    if (!code.trim()) return showError('Please enter some code.', els.fCode);

    var data = {
      title: title,
      language: els.fLanguage.value,
      tags: parseTags(els.fTags.value),
      description: els.fDescription.value.trim(),
      code: code
    };

    if (editingId) {
      snippets = snippets.map(function (s) { return s.id === editingId ? Object.assign({}, s, data) : s; });
    } else {
      snippets.unshift(withId(data));
    }
    save();
    els.dialog.close();
    render();
  }

  /* ---------- events ---------- */

  function toggleTag(tag) {
    var i = activeTags.indexOf(tag);
    if (i === -1) activeTags.push(tag); else activeTags.splice(i, 1);
    render();
  }

  els.search.addEventListener('input', function () {
    query = els.search.value.trim().toLowerCase();
    renderCards();
  });

  els.newBtn.addEventListener('click', function () { openEditor(null); });
  els.cancel.addEventListener('click', function () { els.dialog.close(); });
  els.form.addEventListener('submit', submitEditor);

  els.clearTags.addEventListener('click', function () { activeTags = []; render(); });

  // Tag buttons in the sidebar and the chips on cards
  document.addEventListener('click', function (e) {
    var tagBtn = e.target.closest('[data-tag]');
    if (tagBtn) toggleTag(tagBtn.getAttribute('data-tag'));
  });

  // Copy / edit / delete buttons on cards (one delegated listener)
  els.grid.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-action]');
    if (!btn) return;
    var cardEl = btn.closest('.card');
    var snippet = snippets.filter(function (s) { return s.id === cardEl.getAttribute('data-id'); })[0];
    if (!snippet) return;

    var action = btn.getAttribute('data-action');
    if (action === 'copy') {
      copyText(snippet.code).then(
        function () { flash(btn, 'Copied!', true); },
        function () { flash(btn, 'Failed', false); }
      );
    } else if (action === 'edit') {
      openEditor(snippet);
    } else if (action === 'delete') {
      if (window.confirm('Delete “' + snippet.title + '”? This cannot be undone.')) {
        snippets = snippets.filter(function (s) { return s.id !== snippet.id; });
        save();
        render();
      }
    }
  });

  /* ---------- start ---------- */

  LANGUAGES.forEach(function (l) {
    els.fLanguage.appendChild(el('option', { value: l[1], text: l[0] }));
  });
  render();
})();
