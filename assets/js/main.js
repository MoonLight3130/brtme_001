// Image assets are stored as base64 JavaScript modules so this exact exported
// build can be versioned and pushed as text files. They are applied before
// the site's interaction script runs.
(function () {
  var images = window.__BR_TECHNOLOGY_IMAGES__ || {};
  document.querySelectorAll('img[data-image]').forEach(function (img) {
    var src = images[img.getAttribute('data-image')];
    if (src) img.src = src;
  });
})();

(function(){
  "use strict";
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  requestAnimationFrame(function(){
    requestAnimationFrame(function(){ document.body.classList.add('loaded'); });
  });

  /* ---------- Split headlines into rising words ---------- */
  document.querySelectorAll('[data-split]').forEach(function(el){
    var index = 0;
    function wrapWords(node){
      Array.prototype.slice.call(node.childNodes).forEach(function(child){
        if (child.nodeType === 3) {
          var frag = document.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach(function(part){
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
            var w = document.createElement('span'); w.className = 'w';
            var inner = document.createElement('span');
            inner.style.setProperty('--i', index++);
            inner.textContent = part;
            w.appendChild(inner); frag.appendChild(w);
          });
          node.replaceChild(frag, child);
        } else if (child.nodeType === 1) {
          wrapWords(child);
        }
      });
    }
    wrapWords(el);
    el.classList.add('split');
  });

  /* ---------- Header morph + hero parallax ---------- */
  var header = document.getElementById('site-header');
  var heroImg = document.getElementById('hero-img');
  var ticking = false;
  function onScroll(){
    header.classList.toggle('scrolled', window.scrollY > 40);
    if (!reduced && heroImg && window.scrollY < window.innerHeight * 1.2) {
      heroImg.style.transform = 'scale(1.06) translateY(' + (window.scrollY * 0.05) + 'px)';
    }
    ticking = false;
  }
  window.addEventListener('scroll', function(){
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, {passive:true});
  onScroll();

  /* ---------- Full-screen menu ---------- */
  var menuBtn = document.getElementById('menu-btn');
  var overlay = document.getElementById('menu-overlay');
  var menuOpen = false;
  function setMenu(open){
    menuOpen = open;
    if (open) {
      overlay.hidden = false;
      requestAnimationFrame(function(){ overlay.classList.add('open'); });
      document.body.classList.add('menu-open');
      var first = overlay.querySelector('a');
      if (first) first.focus({preventScroll:true});
    } else {
      overlay.classList.remove('open');
      document.body.classList.remove('menu-open');
      window.setTimeout(function(){ if (!menuOpen) overlay.hidden = true; }, reduced ? 0 : 760);
      menuBtn.focus({preventScroll:true});
    }
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  menuBtn.addEventListener('click', function(){ setMenu(!menuOpen); });
  overlay.addEventListener('click', function(e){
    if (e.target.closest('a')) setMenu(false);
  });
  document.addEventListener('keydown', function(e){
    if (!menuOpen) return;
    if (e.key === 'Escape') { setMenu(false); return; }
    if (e.key === 'Tab') {
      var focusables = [menuBtn].concat(Array.prototype.slice.call(overlay.querySelectorAll('a')));
      var first = focusables[0], last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  /* ---------- Scroll reveals ---------- */
  var revealEls = document.querySelectorAll('.rv, .split');
  if ('IntersectionObserver' in window && !reduced) {
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(entry){
        if (entry.isIntersecting) { entry.target.classList.add('in'); io.unobserve(entry.target); }
      });
    }, {threshold: 0.05, rootMargin: '0px 0px 12% 0px'});
    revealEls.forEach(function(el){ io.observe(el); });
  } else {
    revealEls.forEach(function(el){ el.classList.add('in'); });
  }

  /* ---------- Active nav link ---------- */
  var navLinks = document.querySelectorAll('[data-nav]');
  var sections = ['services','projects','about','sectors','partners'].map(function(id){
    return document.getElementById(id);
  }).filter(Boolean);
  if ('IntersectionObserver' in window && sections.length) {
    var navIO = new IntersectionObserver(function(entries){
      entries.forEach(function(entry){
        if (entry.isIntersecting) {
          navLinks.forEach(function(link){
            link.classList.toggle('active', link.getAttribute('data-nav') === entry.target.id);
          });
        }
      });
    }, {rootMargin: '-38% 0px -52% 0px'});
    sections.forEach(function(s){ navIO.observe(s); });
  }

  /* ---------- Expanding service panels ---------- */
  var panels = Array.prototype.slice.call(document.querySelectorAll('.panel'));
  function activatePanel(panel){
    panels.forEach(function(p){
      var isActive = p === panel;
      p.classList.toggle('active', isActive);
      var toggle = p.querySelector('.panel-toggle');
      if (toggle) toggle.setAttribute('aria-expanded', isActive ? 'true' : 'false');
    });
  }
  panels.forEach(function(panel){
    var toggle = panel.querySelector('.panel-toggle');
    if (finePointer) {
      panel.addEventListener('mouseenter', function(){ activatePanel(panel); });
    }
    toggle.addEventListener('focus', function(){ activatePanel(panel); });
    toggle.addEventListener('click', function(){ activatePanel(panel); });
  });
  document.querySelectorAll('[data-activate]').forEach(function(link){
    link.addEventListener('click', function(){
      var target = document.getElementById(link.getAttribute('data-activate'));
      if (target) activatePanel(target);
    });
  });

  /* ---------- Count-up stats ---------- */
  function countUp(el){
    var target = parseInt(el.getAttribute('data-count'), 10);
    var pad = parseInt(el.getAttribute('data-pad') || '0', 10);
    function render(v){
      var s = String(v);
      while (s.length < pad) s = '0' + s;
      el.textContent = s;
    }
    if (reduced) { render(target); return; }
    var start = null, duration = 1600;
    function step(ts){
      if (!start) start = ts;
      var t = Math.min((ts - start) / duration, 1);
      var eased = 1 - Math.pow(1 - t, 4);
      render(Math.round(target * eased));
      if (t < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var counters = document.querySelectorAll('[data-count]');
  if ('IntersectionObserver' in window) {
    var countIO = new IntersectionObserver(function(entries){
      entries.forEach(function(entry){
        if (entry.isIntersecting) { countUp(entry.target); countIO.unobserve(entry.target); }
      });
    }, {threshold: 0.5});
    counters.forEach(function(el){ countIO.observe(el); });
  } else {
    counters.forEach(countUp);
  }

  /* ---------- Subtle 3D tilt on service visuals ---------- */
  if (finePointer && !reduced) {
    document.querySelectorAll('[data-tilt]').forEach(function(el){
      var parent = el.closest('.panel');
      parent.addEventListener('mousemove', function(e){
        if (!parent.classList.contains('active')) return;
        var r = parent.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5;
        var y = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = 'perspective(900px) rotateY(' + (x * 12) + 'deg) rotateX(' + (-y * 10) + 'deg) translateZ(14px)';
      });
      parent.addEventListener('mouseleave', function(){ el.style.transform = ''; });
    });
  }

  /* ---------- Preselect service in the form ---------- */
  var serviceSelect = document.getElementById('f-service');
  document.querySelectorAll('[data-service-link]').forEach(function(link){
    link.addEventListener('click', function(){
      var service = link.getAttribute('data-service-link');
      if (serviceSelect && service) {
        serviceSelect.value = service;
        clearError('service');
      }
    });
  });

  /* ---------- Enquiry form: compose a mailto, never fake a send ---------- */
  var form = document.getElementById('consult-form');
  var success = document.getElementById('form-success');
  var summary = document.getElementById('success-summary');
  var successTitle = document.getElementById('success-title');
  var copyStatus = document.getElementById('copy-status');
  var mailtoAgain = document.getElementById('mailto-again');
  var lastEnquiry = '';

  var validators = {
    name:    function(v){ return v.trim().length >= 2; },
    email:   function(v){ return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()); },
    company: function(){ return true; },
    service: function(v){ return v.trim().length > 0; },
    message: function(v){ var t = v.trim(); return t.length === 0 || t.length >= 10; }
  };
  var inputs = {
    name: document.getElementById('f-name'),
    email: document.getElementById('f-email'),
    company: document.getElementById('f-company'),
    service: serviceSelect,
    message: document.getElementById('f-message')
  };

  function fieldWrap(key){ return form.querySelector('[data-field="' + key + '"]'); }
  function clearError(key){
    var wrap = fieldWrap(key);
    if (wrap) wrap.classList.remove('invalid');
    if (inputs[key]) inputs[key].removeAttribute('aria-invalid');
  }
  function validateField(key){
    var ok = validators[key](inputs[key].value);
    var wrap = fieldWrap(key);
    if (wrap) wrap.classList.toggle('invalid', !ok);
    if (ok) inputs[key].removeAttribute('aria-invalid');
    else inputs[key].setAttribute('aria-invalid', 'true');
    return ok;
  }

  Object.keys(inputs).forEach(function(key){
    inputs[key].addEventListener('input', function(){ clearError(key); });
    inputs[key].addEventListener('change', function(){ clearError(key); });
    inputs[key].addEventListener('blur', function(){
      if (inputs[key].value.trim()) validateField(key);
    });
  });

  function esc(s){
    return s.replace(/[&<>"']/g, function(c){
      return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];
    });
  }

  form.addEventListener('submit', function(e){
    e.preventDefault();
    var firstInvalid = null;
    Object.keys(inputs).forEach(function(key){
      if (!validateField(key) && !firstInvalid) firstInvalid = inputs[key];
    });
    if (firstInvalid) {
      firstInvalid.focus();
      firstInvalid.scrollIntoView({behavior: reduced ? 'auto' : 'smooth', block: 'center'});
      return;
    }

    var name = inputs.name.value.trim();
    var email = inputs.email.value.trim();
    var company = inputs.company.value.trim();
    var service = inputs.service.value.trim();
    var message = inputs.message.value.trim();
    var firstName = name.split(/\s+/)[0];

    var rows = [
      ['Name', name],
      ['Business email', email],
      ['Company', company],
      ['Service needed', service],
      ['About the project', message]
    ].filter(function(r){ return r[1]; });

    successTitle.textContent = 'Thanks, ' + firstName + ' — your enquiry is ready to send.';
    summary.innerHTML = rows.map(function(r){
      return '<div><b>' + esc(r[0]) + ':</b> ' + esc(r[1]) + '</div>';
    }).join('');

    lastEnquiry = 'BR Technology — project enquiry\n' + rows.map(function(r){
      return r[0] + ': ' + r[1];
    }).join('\n');

    var subject = 'Project enquiry — ' + service + (company ? ' (' + company + ')' : '');
    var mailto = 'mailto:info@brtme.com?subject=' + encodeURIComponent(subject) +
                 '&body=' + encodeURIComponent(lastEnquiry);
    mailtoAgain.setAttribute('href', mailto);

    copyStatus.textContent = '';
    form.hidden = true;
    success.hidden = false;
    success.focus();
    mailtoAgain.click();
  });

  document.getElementById('copy-enquiry').addEventListener('click', function(){
    function done(ok){
      copyStatus.textContent = ok
        ? 'Copied — paste it into an email to info@brtme.com to send your enquiry.'
        : 'Copying was blocked by the browser — select the summary above and copy it manually.';
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(lastEnquiry).then(function(){ done(true); }, function(){ done(false); });
    } else {
      var ta = document.createElement('textarea');
      ta.value = lastEnquiry;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
      document.body.removeChild(ta);
      done(ok);
    }
  });

  document.getElementById('send-another').addEventListener('click', function(){
    form.reset();
    Object.keys(inputs).forEach(clearError);
    success.hidden = true;
    form.hidden = false;
    inputs.name.focus();
  });

  document.getElementById('year').textContent = new Date().getFullYear();
})();
