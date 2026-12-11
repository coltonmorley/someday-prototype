let state = load(), view = 'board', filters = {}, sort = 'recent', detailId = null, editor = null, filterOpen = false, pendingNotification = null, toastTimer;
const $ = s => document.querySelector(s), esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
}[c]));
const icons = {
    board: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    ask: '<path d="M21 11a8 8 0 0 1-8 8H8l-5 3 1-6a8 8 0 1 1 17-5Z"/><path d="m12 5 1.5 4 4 1.5-4 1.5-1.5 4-1.5-4-4-1.5 4-1.5Z"/>',
    bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="m9 3 1-1h4l1 3 3 1 3-1 2 4-2 2v3l2 2-2 4-3-1-3 1-1 3h-4l-1-3-3-1-3 1-2-4 2-2v-3L1 9l2-4 3 1 3-1Z"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    search: '<circle cx="10" cy="10" r="6"/><path d="m15 15 6 6"/>',
    filter: '<path d="M3 6h18M3 12h18M3 18h18"/><circle cx="8" cy="6" r="2" fill="currentColor"/><circle cx="16" cy="12" r="2" fill="currentColor"/><circle cx="10" cy="18" r="2" fill="currentColor"/>',
    pin: '<path d="M20 9c0 6-8 12-8 12S4 15 4 9a8 8 0 1 1 16 0Z"/><circle cx="12" cy="9" r="2.5"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    food: '<path d="M5 3v7m4-7v7M3 3v5a4 4 0 0 0 8 0V3M7 12v9M20 3c-5 3-5 9 0 9v9Z"/>',
    out: '<path d="m2 20 7-13 4 7 3-5 6 11Z M7 11l2 3 2-3"/>',
    ticket: '<path d="M3 6h18v4a2 2 0 0 0 0 4v4H3v-4a2 2 0 0 0 0-4Z M15 7v2m0 3v1m0 3v1"/>',
    spark: '<path d="m12 2 2.8 7.2L22 12l-7.2 2.8L12 22l-2.8-7.2L2 12l7.2-2.8Z"/>',
    back: '<path d="m15 5-7 7 7 7"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m9 11 6-4m-6 6 6 4"/>',
    edit: '<path d="m4 16 12-12 4 4L8 20H4Z"/>',
    send: '<path d="m3 3 19 9-19 9 4-9Z M7 12h15"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    bookmark: '<path d="M6 3h12v18l-6-4-6 4Z"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 20c1.7-3.2 4.6-5 8-5s6.3 1.8 8 5"/>',
    compass: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2.1 5.8-5.8 2.1 2.1-5.8Z"/>'
};

function icon(n) {
    return (
        `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[n] || icons.spark}` +
        `</svg>`
    );
}
const btn = (label, action, cls = 'outline', extra = '') => `<button class="${cls}" data-action="${action}" ${extra}>${label}</button>`;

function toast(message) {
    clearTimeout(toastTimer);
    $('#toast').textContent = message;
    $('#toast').classList.add('show');
    toastTimer = setTimeout(() => $('#toast').classList.remove('show'), 3000);
}

function itemBy(id) {
    return state.items.find(a => a.id === id);
}

function photo(a) {
    return a.upload || `assets/images/${a.image || 'generic.svg'}`;
}

function displayTime(t) {
    let [h, m] = t.split(':').map(Number);
    return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
}

function card(a, compact = false) {
    let d = distance(a, state.context);
    return (
        `<button class="activity-card ${compact ? 'compact' : ''}" data-action="detail" data-id="${esc(a.id)}">` +
        `<div class="card-photo">` +
        `<img src="${esc(photo(a))}" alt="" loading="lazy">` +
        `<span class="card-mark">${icon(a.tried ? 'check' : 'bookmark')}` +
        `</span>` +
        `</div>` +
        `<div class="card-body">` +
        `<h3>${esc(a.name)}` +
        `</h3>` +
        `<div class="location">${icon('pin')}${esc(a.area)}${d !== null ? ' · ' + d.toFixed(1) + ' mi' : ''}` +
        `</div>` +
        `<div class="meta">${esc(price(a))}${a.high ? ' / person' : ''} ` +
        `<span>·` +
        `</span> ${a.duration} min` +
        `</div>${compact ? '' : `<div class="card-foot"><span class="category-label">${esc(a.category)}</span>${a.reminder ? icon('bell') : ''}</div>`}` +
        `</div>` +
        `</button>`
    );
}

function header(title, sub = '') {
    return (
        `<header class="page-header">` +
        `<div>` +
        `<div class="eyebrow">SOMEDAY` +
        `</div>` +
        `<h1>${title}` +
        `</h1>${sub ? `<p>${sub}</p>` : ''}` +
        `</div>${btn(icon('plus'), 'add', 'round primary', 'aria-label="Save an experience"')}` +
        `</header>`
    );
}

function options(vals, current) {
    return vals.map(x => {
        let v = Array.isArray(x) ? x[0] : x, l = Array.isArray(x) ? x[1] : x;
        return `<option value="${esc(v)}" ${String(v) === String(current ?? '') ? 'selected' : ''}>${esc(l)}</option>`;
    }).join('');
}

function selectField(label, name, vals, current) {
    return `<label>${label}<select name="${name}">${options(vals, current)}</select></label>`;
}

function field(label, name, value, type = 'text', extra = '') {
    return `<label>${label}<input type="${type}" name="${name}" value="${esc(value)}" ${extra}></label>`;
}

function greeting() {
    const h = Number((state.context.time || '18:00').split(':')[0]);
    return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
}

function nearbyCard(a) {
    return (
        `<div class="nearby-card">` +
        `<button class="nearby-main" data-action="detail" data-id="${esc(a.id)}">` +
        `<img src="${esc(photo(a))}" alt="" loading="lazy">` +
        `<div class="nearby-body">` +
        `<h3>${esc(a.name)}` +
        `</h3>` +
        `<div class="location">${icon('pin')}${esc(a.area)}` +
        `</div>` +
        `<div class="meta">${icon('food')}${esc(price(a))} ` +
        `<span>·` +
        `</span> ${icon('clock')}${a.duration} min` +
        `</div>` +
        `</div>` +
        `</button>${btn('View', 'detail', 'save-pill', `data-id="${esc(a.id)}"`)}` +
        `</div>`
    );
}

function board() {
    let list = filterItems(state.items, filters, state.context);
    if (sort === 'near')
        list.sort((a, b) => (distance(a, state.context) ?? 999) - (distance(b, state.context) ?? 999));
    else if (sort === 'price')
        list.sort((a, b) => a.high - b.high);
    else
        list.sort((a, b) => b.savedAt.localeCompare(a.savedAt));
    let featured = list.slice(0, Math.min(list.length, 3));
    let nearby = filterItems(state.items, {
        distance: 5,
        open: filters.open || false,
        status: filters.status
    }, state.context).sort((a, b) => (distance(a, state.context) ?? 999) - (distance(b, state.context) ?? 999));
    return (
        `<div class="hero reference-hero">` +
        `<div class="hero-top">` +
        `<div class="brand-wrap reference-brand">` +
        `<div class="brand-mark" aria-hidden="true">` +
        `</div>` +
        `<div class="brand">Someday` +
        `</div>` +
        `</div>` +
        `<div class="hero-actions">${btn(icon('bell'), 'nav', 'round minimal', 'data-view="reminders" aria-label="Reminders"')}${btn(icon('user'), 'nav', 'round minimal', 'data-view="settings" aria-label="Settings"')}` +
        `</div>` +
        `</div>` +
        `<div class="hero-copy">` +
        `<h1>${greeting()}.` +
        `</h1>` +
        `<p>What’s something you want to do someday?` +
        `</p>` +
        `</div>` +
        `<div class="searchbox askbox">${icon('ask')}` +
        `<input id="home-ask" aria-label="Ask Someday" placeholder="Ask Someday for ideas...">${btn(icon('plus'), 'add', 'iconbtn plain', 'aria-label="Save an experience"')}` +
        `</div>` +
        `<div class="prompt-row">${btn(icon('food') + ' Dinner under $30', 'quick', 'prompt-chip', 'data-value="dinner"')}${btn(icon('out') + ' Something outdoors', 'quick', 'prompt-chip', 'data-value="outdoors"')}${btn(icon('spark') + ' Near me now', 'quick', 'prompt-chip', 'data-value="near"')}` +
        `</div>` +
        `</div>` +
        `<section class="board-content home-layout">${filterOpen ? filterPanel() : ''}` +
        `<div class="section-heading home-heading">` +
        `<h2>Your Saved Experiences` +
        `</h2>` +
        `<div class="heading-actions">${btn('View All →', 'show-all', 'link')}${btn('Filters', 'filter', 'link')}` +
        `</div>` +
        `</div>${filterLabels(filters).length ? `<div class="chips home-chips">${filterLabels(filters).map(x => `<span class="chip">${esc(x)}</span>`).join('')}${btn('Clear ×', 'clear', 'chip')}</div>` : ''}` +
        `<div class="board-tools home-tools">` +
        `<div class="status-tabs">${['untried', 'tried', 'all'].map((x, i) => btn(['Want to try', 'Tried', 'All'][i], 'status', (filters.status || 'untried') === x ? 'selected' : '', 'data-value="' + x + '"')).join('')}` +
        `</div>` +
        `<select id="sort" aria-label="Sort experiences">${options([['recent', 'Recently saved'], ['near', 'Nearest'], ['price', 'Lowest cost']], sort)}` +
        `</select>` +
        `</div>` +
        `<div class="cards home-cards">${featured.length ? featured.map(a => card(a)).join('') : (
            `<div class="empty">${icon('search')}` +
            `<h3>No saved experiences yet` +
            `</h3>` +
            `<p>Try saving something from the sample post or with the + button.` +
            `</p>${btn('Add an experience', 'add', 'outline')}` +
            `</div>`
        )}` +
        `</div>${nearby.length ? (
            `<div class="nearby-shell">` +
            `<div class="section-heading nearby-header">` +
            `<div>` +
            `<h2>Near You` +
            `</h2>` +
            `<p>${esc(state.context.location)} · within 5 miles` +
            `</p>` +
            `</div>${btn('View More →', 'nearby', 'link')}` +
            `</div>` +
            `<div class="nearby-list">${nearby.slice(0, 2).map(a => nearbyCard(a)).join('')}` +
            `</div>` +
            `</div>`
        ) : ''}` +
        `<div class="section-heading lower-heading">` +
        `<h2>Browse all saved experiences` +
        `</h2>${btn('Save new', 'add', 'link')}` +
        `</div>` +
        `<div class="cards all-cards">${list.length ? list.map(a => card(a)).join('') : (
            `<div class="empty">${icon('search')}` +
            `<h3>No matching experiences` +
            `</h3>` +
            `<p>Try changing your filters or save something new.` +
            `</p>${btn('Clear filters', 'clear', 'outline')}` +
            `</div>`
        )}` +
        `</div>` +
        `</section>`
    );
}

function filterPanel() {
    return (
        `<form id="filters" class="panel filters">` +
        `<div class="section-heading">` +
        `<h3>Refine your board` +
        `</h3>${btn('Clear', 'clear', 'link', 'type="button"')}` +
        `</div>` +
        `<div class="form-grid">${field('Search saved experiences', 'search', filters.search || '')}${selectField('Category', 'category', [['', 'All categories'], ...CATEGORIES], filters.category)}${field('Max price / person ($)', 'budget', filters.budget, 'number', 'min="0" placeholder="Any"')}${field('Max distance (mi)', 'distance', filters.distance, 'number', 'min="0" step="0.1" placeholder="Any"')}${field('Available minutes', 'duration', filters.duration, 'number', 'min="0" placeholder="Any"')}${selectField('Who’s going?', 'company', [['', 'Anyone'], 'Solo', 'Friends', 'Date night', 'Family'], filters.company)}` +
        `</div>` +
        `<label class="checkline">` +
        `<input name="open" type="checkbox" ${filters.open ? 'checked' : ''}> Open now` +
        `</label>` +
        `<button class="primary full" type="submit">Apply filters` +
        `</button>` +
        `</form>`
    );
}

function detail(a) {
    const d = distance(a, state.context), open = fitsHours(a, state.context);
    return (
        `<div class="detail-hero">` +
        `<img src="${esc(photo(a))}" alt="">` +
        `<button class="round glass back" data-action="back" aria-label="Back">${icon('back')}` +
        `</button>` +
        `</div>` +
        `<section class="page detail">` +
        `<div class="eyebrow">${esc(a.category)}${a.cuisine ? ' · ' + esc(a.cuisine) : ''}` +
        `</div>` +
        `<h1>${esc(a.name)}` +
        `</h1>` +
        `<p class="location">${icon('pin')}${esc(a.address || a.area)}${d !== null ? ' · ' + d.toFixed(1) + ' mi' : ''}` +
        `</p>` +
        `<div class="stats">` +
        `<div>` +
        `<small>Estimated price` +
        `</small>` +
        `<b>${esc(price(a))}` +
        `</b>` +
        `<small>per person` +
        `</small>` +
        `</div>` +
        `<div>` +
        `<small>Duration` +
        `</small>` +
        `<b>${a.duration} min` +
        `</b>` +
        `</div>` +
        `<div>` +
        `<small>Availability` +
        `</small>` +
        `<b class="${open ? 'green' : ''}">${open ? 'Open now' : 'Closed now'}` +
        `</b>` +
        `<small>${displayTime(a.open)}–${displayTime(a.close)}` +
        `</small>` +
        `</div>` +
        `</div>` +
        `<div class="panel">` +
        `<h3>Original recommendation` +
        `</h3>` +
        `<div class="source">` +
        `<span class="avatar">${esc(a.source.slice(0, 2).toUpperCase())}` +
        `</span>` +
        `<div>` +
        `<b>${esc(a.source)}` +
        `</b>` +
        `<small>Saved ${esc(a.savedAt)}` +
        `</small>` +
        `</div>` +
        `</div>` +
        `<p>${esc(a.notes || 'No notes yet.')}` +
        `</p>${a.link ? `<div class="source-link">${esc(a.link)}</div>` : ''}` +
        `</div>` +
        `<div class="panel">` +
        `<h3>Good to know` +
        `</h3>` +
        `<p>Good for: ${esc(a.company.join(', ') || 'Anyone')}` +
        `</p>` +
        `<p>Available: ${a.days.length === 7 ? 'Every day' : esc(a.days.join(', '))}` +
        `</p>` +
        `</div>` +
        `<div class="panel">` +
        `<div class="setting-row">` +
        `<div>` +
        `<h3>Remind me` +
        `</h3>` +
        `<p>Get an opportunity when circumstances fit.` +
        `</p>` +
        `</div>` +
        `<label class="switch">` +
        `<input type="checkbox" id="item-reminder" ${(a.reminder || (!a.muted && state.settings.categoryReminders[a.category])) ? 'checked' : ''} aria-label="Enable reminder">` +
        `<span>` +
        `</span>` +
        `</label>` +
        `</div>${(a.reminder || (!a.muted && state.settings.categoryReminders[a.category])) ? (
            `<label>Reminder trigger` +
            `<select id="item-trigger">${options([['nearby', 'When nearby'], ['time', 'When I have free time'], ['event', 'On an available event day']], a.trigger)}` +
            `</select>` +
            `</label>`
        ) : ''}${state.settings.categoryReminders[a.category] ? '<small>Category reminders are also enabled.</small>' : ''}` +
        `</div>` +
        `<div class="action-grid">${btn(icon('edit') + ' Edit', 'edit')}${btn(icon('share') + ' Share', 'share')}${btn(icon('check') + (a.tried ? ' Mark untried' : ' Mark as tried'), 'tried', 'primary')}${btn('Remove', 'remove', 'outline danger')}` +
        `</div>` +
        `</section>`
    );
}

function capture() {
    let a = editor?.item;
    if (!a)
        return (
            `<section class="page">${header('Save an experience', 'Keep that thought for another day.')}` +
            `<div class="panel capture-method">` +
            `<h3>Paste a link` +
            `</h3>` +
            `<p>Save a social post or website.` +
            `</p>` +
            `<form id="import-link">` +
            `<input name="link" type="url" placeholder="https://…" required aria-label="Link">` +
            `<button class="primary full">Review details` +
            `</button>` +
            `</form>` +
            `</div>` +
            `<div class="panel capture-method">` +
            `<h3>Upload a screenshot` +
            `</h3>` +
            `<p>Upload an image. The included sample screenshot fills suggested details; other images can be entered manually.` +
            `</p>` +
            `<input type="file" id="upload" accept="image/*" aria-label="Upload screenshot">` +
            `</div>` +
            `<div class="panel capture-method">` +
            `<h3>Enter manually` +
            `</h3>` +
            `<p>Save anything you have in mind.` +
            `</p>${btn('Enter details', 'manual', 'outline full')}` +
            `</div>${btn('Cancel', 'cancel', 'link full')}` +
            `</section>`
        );
    return (
        `<section class="page">${header(editor.edit ? 'Edit experience' : 'Review saved details', 'Check the information before saving.')}` +
        `<form id="editor">` +
        `<div class="preview">` +
        `<img src="${esc(photo(a))}" alt="Experience preview">` +
        `<span>${esc(a.source)}` +
        `</span>` +
        `</div>${editor.imported ? '<div class="note">Suggested details are ready. Review and correct anything before saving.</div>' : ''}${field('Name', 'name', a.name, 'text', 'required')}${selectField('Category', 'category', CATEGORIES, a.category)}${selectField('Activity type', 'kind', [['', 'Other'], ['Restaurant', 'Restaurant'], ['Cafe', 'Cafe']], a.kind)}${field('Area / neighborhood', 'area', a.area, 'text', 'required')}${field('Address / location', 'address', a.address)}` +
        `<div class="form-grid">${field('Min price / person ($)', 'low', a.low, 'number', 'min="0" required')}${field('Max price / person ($)', 'high', a.high, 'number', 'min="0" required')}${field('Duration (minutes)', 'duration', a.duration, 'number', 'min="1" required')}${selectField('Approximate location', 'coordArea', [['', 'Unknown'], ...Object.keys(PLACES)], editor.coordArea || '')}` +
        `</div>` +
        `<div class="form-grid">${field('Opens', 'open', a.open, 'time', 'required')}${field('Closes', 'close', a.close, 'time', 'required')}` +
        `</div>` +
        `<label>Available days` +
        `</label>` +
        `<div class="check-grid">${ALL_DAYS.map(d => `<label class="checkline"><input type="checkbox" name="days" value="${d}" ${a.days.includes(d) ? 'checked' : ''}>${d.slice(0, 3)}</label>`).join('')}` +
        `</div>` +
        `<label>Good for` +
        `</label>` +
        `<div class="check-grid">${['Solo', 'Friends', 'Date night', 'Family'].map(c => `<label class="checkline"><input type="checkbox" name="company" value="${c}" ${a.company.includes(c) ? 'checked' : ''}>${c}</label>`).join('')}` +
        `</div>${field('Original link', 'link', a.link, 'url')}` +
        `<label>Original recommendation / notes` +
        `<textarea name="notes" rows="3">${esc(a.notes)}` +
        `</textarea>` +
        `</label>` +
        `<label class="checkline">` +
        `<input name="reminder" type="checkbox" ${a.reminder ? 'checked' : ''}> Enable nearby reminders` +
        `</label>` +
        `<button type="submit" class="primary full">${editor.edit ? 'Save changes' : 'Save experience'}` +
        `</button>${btn('Cancel', 'cancel', 'link full', 'type="button"')}` +
        `</form>` +
        `</section>`
    );
}

function askView() {
    return (
        `<section class="page chat-page">${header('Ask Someday', 'Find something you’ve already saved.')}` +
        `<div class="chat-intro">` +
        `<div class="assistant-avatar">${icon('spark')}` +
        `</div>` +
        `<div>` +
        `<h3>What are you in the mood for?` +
        `</h3>` +
        `<p>Tell me your budget, location, available time, or who you’re going with.` +
        `</p>` +
        `</div>` +
        `</div>${!state.chat.length ? (
            `<div class="suggestions">${['Dinner with a friend under $30', 'Something free outdoors', 'I have an hour to kill', 'What’s nearby?'].map(q => btn(esc(q), 'prompt', 'chip', 'data-value="' + esc(q) + '"')).join('')}` +
            `</div>`
        ) : ''}` +
        `<div class="messages" id="messages">${state.chat.map(m => m.role === 'user' ? `<div class="message user">${esc(m.text)}</div>` : (
            `<div class="message assistant">` +
            `<p>${esc(m.text)}` +
            `</p>${m.filters?.length ? `<div class="chips">${m.filters.map(f => `<span class="chip">${esc(f)}</span>`).join('')}</div>` : ''}${m.ids?.map(id => {
        let a = itemBy(id);
        return a ? card(a, true) : '';
    }).join('') || ''}${m.capture ? btn('Review and save', 'sample', 'primary full') : ''}` +
            `</div>`
        )).join('')}` +
        `</div>` +
        `<form id="chat-form" class="chat-form">` +
        `<input name="message" placeholder="Ask about your saved experiences…" aria-label="Message" autocomplete="off" required>` +
        `<button class="round primary" aria-label="Send message">${icon('send')}` +
        `</button>` +
        `</form>${btn('Clear conversation', 'clear-chat', 'link full')}` +
        `</section>`
    );
}

function alertCard(alert) {
    let a = itemBy(alert.itemId);
    if (!a)
        return '';
    return (
        `<div class="panel alert-card">` +
        `<div class="eyebrow">${alert.status === 'active' ? 'OPPORTUNITY NOW' : esc(alert.status.toUpperCase())}` +
        `</div>${card(a, true)}` +
        `<p>${esc(alert.reason)}` +
        `</p>` +
        `<small>${esc(alert.date)} · ${displayTime(alert.time)}` +
        `</small>${alert.status === 'active' ? (
            `<div class="action-grid">${btn('View experience', 'alert-open', 'primary', 'data-id="' + alert.id + '"')}${btn('Snooze', 'snooze', 'outline', 'data-id="' + alert.id + '"')}${btn('Dismiss', 'dismiss', 'outline', 'data-id="' + alert.id + '"')}${btn('Not interested', 'not-interested', 'outline', 'data-id="' + alert.id + '"')}` +
            `</div>`
        ) : ''}` +
        `</div>`
    );
}

function reminderView() {
    const active = state.alerts.filter(a => a.status === 'active'), history = state.alerts.filter(a => a.status !== 'active');
    return (
        `<section class="page">${header('Reminders', 'A little nudge at the right moment.')}` +
        `<div class="section-heading">` +
        `<h2>Current opportunities` +
        `</h2>${btn('Preferences', 'nav', 'link', 'data-view="settings"')}` +
        `</div>${active.length ? active.map(alertCard).join('') : '<div class="empty">' + icon('bell') + '<h3>No active reminders</h3><p>Enable a reminder on a saved experience and Someday will look for a suitable opportunity.</p></div>'}` +
        `<h2>Reminder-enabled experiences` +
        `</h2>${state.items.filter(a => !a.tried && (a.reminder || (!a.muted && state.settings.categoryReminders[a.category]))).map(a => card(a, true)).join('')
        || '<p class="muted">No experiences enabled yet.</p>'}${history.length ? '<h2>History</h2>' + history.map(alertCard).join('') : ''}` +
        `</section>`
    );
}

function settingsView() {
    let s = state.settings;
    return (
        `<section class="page">${header('Settings', 'Make Someday work for you.')}` +
        `<form id="settings-form">` +
        `<div class="panel">` +
        `<h3>Nearby reminders` +
        `</h3>${field('Reminder radius (miles)', 'radius', s.radius, 'number', 'min="0.1" max="20" step="0.1" required')}${selectField('Default snooze', 'defaultSnooze', [[15, '15 minutes'], [30, '30 minutes'], [60, '1 hour'], [120, '2 hours']], s.defaultSnooze)}` +
        `</div>` +
        `<div class="panel">` +
        `<h3>Quiet hours` +
        `</h3>` +
        `<label class="checkline">` +
        `<input type="checkbox" name="quiet" ${s.quiet ? 'checked' : ''}> Suppress reminders during quiet hours` +
        `</label>` +
        `<div class="form-grid">${field('Start', 'quietStart', s.quietStart, 'time', 'required')}${field('End', 'quietEnd', s.quietEnd, 'time', 'required')}` +
        `</div>` +
        `</div>` +
        `<div class="panel">` +
        `<h3>Category reminders` +
        `</h3>` +
        `<p>Enable reminders for an entire category. Individual reminders are off initially.` +
        `</p>${CATEGORIES.map(c => `<label class="checkline"><input type="checkbox" name="categories" value="${esc(c)}" ${s.categoryReminders[c] ? 'checked' : ''}>${esc(c)}</label>`).join('')}` +
        `</div>` +
        `<button class="primary full">Save preferences` +
        `</button>` +
        `</form>` +
        `<div class="panel">` +
        `<h3>About Someday` +
        `</h3>` +
        `<p>Save it now. Do it someday.` +
        `</p>` +
        `<p>Prototype for CS 6750. Experiences and context use local sample data.` +
        `</p>` +
        `</div>` +
        `</section>`
    );
}

function renderSim() {
    let c = state.context;
    $('#sim').innerHTML = (
        `<form id="sim-form">${selectField('Location', 'location', Object.keys(PLACES), c.location)}` +
        `<div class="form-grid">${field('Time', 'time', c.time, 'time', 'required')}${selectField('Free time', 'free', [[0, 'None'], [30, '30 minutes'], [60, '1 hour'], [90, '1.5 hours'], [120, '2 hours'], [180, '3 hours']], c.free)}` +
        `</div>` +
        `<div class="sim-actions">` +
        `<button type="submit" class="primary">Apply context` +
        `</button>` +
        `<button type="button" class="outline" data-action="advance">Advance three weeks` +
        `</button>` +
        `</div>` +
        `</form>`
    );
}

function renderNotification() {
    let alert = state.alerts.find(x => x.id === pendingNotification && x.status === 'active');
    let a = alert && itemBy(alert.itemId);
    $('#notification').innerHTML = a ? (
        `<div class="notification-banner">` +
        `<div class="notification-top">` +
        `<b>${icon('bell')} SOMEDAY` +
        `</b>${btn(icon('close'), 'hide-notification', 'iconbtn', 'aria-label="Close notification"')}` +
        `</div>` +
        `<h3>Still want to try ${esc(a.name)}?` +
        `</h3>` +
        `<p>${esc(alert.reason)}` +
        `</p>` +
        `<div class="meta">${esc(price(a))} / person · ${a.duration} min · ${esc(a.area)}` +
        `</div>` +
        `<div class="action-grid">${btn('View', 'alert-open', 'primary', 'data-id="' + alert.id + '"')}${btn('Snooze', 'snooze', 'outline', 'data-id="' + alert.id + '"')}` +
        `</div>` +
        `</div>`
    ) : '';
}

function render({ keepScroll = false } = {}) {
    const app = $('#app'), old = app.scrollTop;
    app.innerHTML = view === 'board' ? board() : view === 'detail' && itemBy(detailId) ? detail(itemBy(detailId)) : view === 'capture' ? capture() : view === 'ask' ? askView() : view === 'reminders' ? reminderView() : settingsView();
    $('#nav').innerHTML = [['board', 'board', 'Home'], ['ask', 'ask', 'Assistant'], ['reminders', 'bell', 'Reminders'], ['settings', 'settings', 'Settings']].map(([v, i, l]) => (
        `<button data-action="nav" data-view="${v}" class="${view === v ? 'active' : ''}" ${view === v ? 'aria-current="page"' : ''}>${icon(i)}` +
        `<span>${l}` +
        `</span>${v === 'reminders' && state.alerts.some(a => a.status === 'active') ? '<i class="nav-dot"></i>' : ''}` +
        `</button>`
    )).join('');
    renderNotification();
    if (keepScroll)
        app.scrollTop = old;
    else
        app.scrollTop = view === 'ask' ? app.scrollHeight : 0;
    persist();
}

function refresh(keep = false) {
    evaluateReminders();
    render({ keepScroll: keep });
    renderSim();
}
let previousView = 'board';

function go(v) {
    view = v;
    editor = null;
    render();
}

function openDetail(id) {
    if (!itemBy(id))
        return;
    previousView = view === 'detail' ? previousView : view;
    detailId = id;
    view = 'detail';
    render();
}

function blank() {
    return makeItem('custom-' + Date.now(), '', 'Food & Drink', '', null, 0, 0, 60, '09:00', '22:00', ['Friends'], 'Manual entry', '', 'generic.svg');
}

function openEditor(a, edit = false, imported = false) {
    editor = {
        item: copy(a),
        edit,
        imported,
        coordArea: ''
    };
    view = 'capture';
    render();
}

function sample() {
    let a = itemBy('esther');
    if (a) {
        openDetail(a.id);
        toast('Already saved to your board.');
        return;
    }
    openEditor({
        ...ESTHER,
        savedAt: state.context.date
    }, false, true);
}

function sendChat(text) {
    text = text.trim();
    if (!text)
        return;
    state.chat.push({
        role: 'user',
        text
    });
    let q = text.toLowerCase().replace(/[’]/g, "'");
    if (/\b(save|add|bookmark)\b/.test(q)) {
        if (/esther|someday-esthers-demo/.test(q)) {
            state.chat.push({
                role: 'assistant',
                text: 'I can prepare Esther’s Kitchen for you. Review the details before saving.',
                capture: true
            });
        }
        else {
            state.chat.push({
                role: 'assistant',
                text: 'I can help you save that. Review the details in the capture screen.'
            });
            let a = blank();
            a.name = text.replace(/^\s*(?:please\s+)?(?:save|add|bookmark)\s*/i, '').replace(/\s+(?:for later|to my board)$/i, '');
            a.source = 'Chat';
            openEditor(a);
            return;
        }
    }
    else if (/why (?:did|this|that)|why.*suggest/.test(q)) {
        let f = filterLabels(state.chatFilters);
        state.chat.push({
            role: 'assistant',
            text: f.length ? 'I matched your saved activities against these preferences. Prices use the upper end of the estimate.' : 'I rank matching saved activities by distance.',
            filters: f
        });
    }
    else if (/remind me/.test(q)) {
        let a = state.items.find(a => q.includes(a.name.toLowerCase().replace(/[’]/g, "'")))
            || itemBy([...state.chat].reverse().find(m => m.ids?.length === 1)?.ids[0]);
        if (!a && /esther/.test(q))
            a = itemBy('esther');
        if (a) {
            a.reminder = true;
            a.muted = false;
            state.chat.push({
                role: 'assistant',
                text: `Nearby reminders are now enabled for ${a.name}. You can adjust them on its detail page.`,
                ids: [a.id]
            });
        }
        else
            state.chat.push({
                role: 'assistant',
                text: 'Which saved experience should I remind you about? You can also enable reminders from any activity card.'
            });
    }
    else {
        let p = parseRequest(text, state.chatFilters);
        if (!p.recognized) {
            state.chat.push({
                role: 'assistant',
                text: 'I can search your saved experiences by category, price, distance, time and company. Try “Dinner with a friend under $30” or “Show all saved”.'
            });
        }
        else {
            state.chatFilters = p.filters;
            let results = filterItems(state.items, p.filters, state.context).sort((a, b) => (distance(a, state.context) ?? 999) - (distance(b, state.context) ?? 999));
            state.chat.push({
                role: 'assistant',
                text: results.length ? `I found ${results.length} matching saved ${results.length === 1 ? 'experience' : 'experiences'}. ${results.length > 5 ? 'Here are the five nearest.' : 'Sorted by distance.'}` : 'None of your saved experiences match all these preferences. Try relaxing a constraint.',
                filters: filterLabels(p.filters),
                ids: results.slice(0, 5).map(a => a.id)
            });
        }
    }
    refresh();
}

async function copyText(text) {
    try {
        await navigator.clipboard.writeText(text);
        return true;
    }
    catch (e) {
        const t = document.createElement('textarea');
        t.value = text;
        document.body.append(t);
        t.select();
        let ok = document.execCommand('copy');
        t.remove();
        return ok;
    }
}
document.addEventListener('click', async (e) => {
    let b = e.target.closest('[data-action]');
    if (!b)
        return;
    let a = b.dataset.action, id = b.dataset.id, v = b.dataset.value;
    if (['clear', 'cancel', 'filter'].includes(a) && b.closest('form'))
        e.preventDefault();
    switch (a) {
        case 'nav':
            go(b.dataset.view);
            break;
        case 'add':
            editor = null;
            view = 'capture';
            render();
            break;
        case 'detail':
            openDetail(id);
            break;
        case 'back':
            go(previousView || 'board');
            break;
        case 'filter':
            filterOpen = !filterOpen;
            render({ keepScroll: true });
            break;
        case 'category':
            filters.category = filters.category === v ? '' : v;
            render({ keepScroll: true });
            break;
        case 'clear-category':
            delete filters.category;
            render();
            break;
        case 'status':
            filters.status = v;
            render({ keepScroll: true });
            break;
        case 'clear':
            filters = {};
            render();
            break;
        case 'nearby':
            filters = {
                ...filters,
                distance: 5
            };
            sort = 'near';
            render();
            break;
        case 'show-all':
            filters = {
                ...filters,
                status: 'all'
            };
            render({ keepScroll: true });
            document.querySelector('.lower-heading')?.scrollIntoView({ behavior: 'smooth' });
            break;
        case 'quick':
            view = 'ask';
            sendChat(v === 'dinner' ? 'Dinner under $30' : v === 'outdoors' ? 'Something outdoors' : 'What is near me now?');
            break;
        case 'manual':
            openEditor(blank());
            break;
        case 'sample':
            sample();
            break;
        case 'copy-sample':
            toast(await copyText(SAMPLE_LINK) ? 'Sample link copied.' : 'Sample link: ' + SAMPLE_LINK);
            break;
        case 'cancel':
            go(editor?.edit ? 'detail' : 'board');
            break;
        case 'edit':
            openEditor(itemBy(detailId), true);
            break;
        case 'share':
            {
                let x = itemBy(detailId);
                let text = `${x.name} — ${x.area}, Las Vegas · ${price(x)}/person · ${x.duration} min. ${x.notes} ${x.link || ''}`;
                toast(await copyText(text) ? 'Recommendation copied. Share it with a friend!' : 'Unable to copy.');
                break;
            }
        case 'tried':
            {
                let x = itemBy(detailId);
                x.tried = !x.tried;
                refresh();
                toast(x.tried ? 'Marked as tried.' : 'Moved back to your board.');
                break;
            }
        case 'remove':
            if (confirm('Remove this experience from your board?')) {
                state.items = state.items.filter(x => x.id !== detailId);
                state.alerts = state.alerts.filter(x => x.itemId !== detailId);
                view = 'board';
                refresh();
                toast('Experience removed.');
            }
            break;
        case 'prompt':
            sendChat(v);
            break;
        case 'clear-chat':
            state.chat = [];
            state.chatFilters = {};
            render();
            break;
        case 'hide-notification':
            pendingNotification = null;
            renderNotification();
            break;
        case 'alert-open':
            {
                let al = state.alerts.find(x => x.id === id);
                if (al) {
                    pendingNotification = null;
                    openDetail(al.itemId);
                }
                break;
            }
        case 'snooze':
        case 'dismiss':
        case 'not-interested':
            {
                let al = state.alerts.find(x => x.id === id);
                if (!al)
                    break;
                al.status = a === 'snooze' ? 'snoozed' : 'dismissed';
                if (a === 'snooze')
                    state.snoozed[al.itemId] = simulatedTime(state.context) + state.settings.defaultSnooze * 60000;
                else
                    state.suppressed[al.itemId] = state.context.date;
                if (a === 'not-interested') {
                    let x = itemBy(al.itemId);
                    if (x) {
                        x.reminder = false;
                        x.muted = true;
                    }
                }
                pendingNotification = null;
                refresh();
                toast(a === 'snooze' ? `Snoozed for ${state.settings.defaultSnooze} minutes.` : a === 'not-interested' ? 'Individual reminder disabled.' : 'Reminder dismissed.');
                break;
            }
        case 'advance':
            {
                let d = new Date(state.context.date + 'T12:00:00');
                d.setDate(d.getDate() + 21);
                state.context.date = d.toISOString().slice(0, 10);
                refresh();
                toast('Three weeks have passed.');
                break;
            }
        case 'reset':
            if (confirm('Reset all saved data and preferences to the initial sample state?')) {
                state = fresh();
                view = 'board';
                filters = {};
                sort = 'recent';
                detailId = null;
                editor = null;
                pendingNotification = null;
                filterOpen = false;
                refresh();
                toast('Prototype reset.');
            }
            break;
    }
});
document.addEventListener('keydown', e => {
    if (e.target.id === 'home-ask' && e.key === 'Enter' && e.target.value.trim()) {
        e.preventDefault();
        view = 'ask';
        sendChat(e.target.value);
    }
});
document.addEventListener('input', e => {
    if (e.target.id === 'search') {
        let input = e.target, pos = input.selectionStart;
        filters.search = input.value;
        render({ keepScroll: true });
        let n = $('#search');
        n.focus();
        n.setSelectionRange(pos, pos);
    }
});
document.addEventListener('change', e => {
    if (e.target.id === 'sort') {
        sort = e.target.value;
        render({ keepScroll: true });
    }
    if (e.target.id === 'item-reminder') {
        itemBy(detailId).reminder = e.target.checked;
        itemBy(detailId).muted = !e.target.checked;
        refresh(true);
        toast(e.target.checked ? 'Reminder enabled.' : 'Reminder disabled.');
    }
    if (e.target.id === 'item-trigger') {
        itemBy(detailId).trigger = e.target.value;
        refresh(true);
    }
    if (e.target.id === 'upload' && e.target.files[0]) {
        let file = e.target.files[0];
        if (file.size > 8e6) {
            toast('Choose an image smaller than 8 MB.');
            return;
        }
        let reader = new FileReader();
        reader.onload = () => {
            let img = new Image();
            img.onload = () => {
                let c = document.createElement('canvas'), scale = Math.min(1, 900 / img.width);
                c.width = img.width * scale;
                c.height = img.height * scale;
                c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
                let known = /^esthers-demo\.(png|jpe?g)$/i.test(file.name);
                if (known && itemBy('esther')) {
                    openDetail('esther');
                    toast('Already saved to your board.');
                    return;
                }
                let a = known ? copy(ESTHER) : blank();
                a.source = 'Screenshot';
                a.upload = c.toDataURL('image/jpeg', .8);
                openEditor(a, false, known);
            };
            img.src = reader.result;
        };
        reader.readAsDataURL(file);
    }
});
document.addEventListener('submit', e => {
    let form = e.target;
    if (!form.id)
        return;
    e.preventDefault();
    let d = new FormData(form), get = k => d.get(k);
    if (form.id === 'filters') {
        for (let k of ['search', 'category']) {
            if (get(k))
                filters[k] = get(k);
            else
                delete filters[k];
        }
        for (let k of ['budget', 'distance', 'duration']) {
            if (get(k) !== '')
                filters[k] = Number(get(k));
            else
                delete filters[k];
        }
        if (get('company'))
            filters.company = get('company');
        else
            delete filters.company;
        filters.open = d.has('open');
        filterOpen = false;
        render();
    }
    else if (form.id === 'import-link') {
        let link = get('link');
        if (link === SAMPLE_LINK || /someday-esthers-demo/i.test(link))
            sample();
        else {
            let a = blank();
            a.link = link;
            a.source = 'Link';
            openEditor(a);
            toast('Link saved for review. Enter the activity details.');
        }
    }
    else if (form.id === 'editor') {
        if (Number(get('low')) > Number(get('high'))) {
            toast('Minimum price cannot exceed maximum price.');
            return;
        }
        if (!d.getAll('days').length) {
            toast('Select at least one available day.');
            return;
        }
        let a = { ...editor.item };
        for (let k of ['name', 'category', 'kind', 'area', 'address', 'open', 'close', 'link', 'notes'])
            a[k] = get(k);
        for (let k of ['low', 'high', 'duration'])
            a[k] = Number(get(k));
        a.company = d.getAll('company');
        a.days = d.getAll('days');
        a.reminder = d.has('reminder');
        if (a.reminder)
            a.muted = false;
        if (get('coordArea'))
            a.coords = PLACES[get('coordArea')];
        if (!a.coords) {
            let found = Object.keys(PLACES).find(p => a.area.toLowerCase().includes(p.toLowerCase()));
            if (found)
                a.coords = PLACES[found];
        }
        if (editor.edit) {
            state.items = state.items.map(x => x.id === a.id ? a : x);
        }
        else {
            a.savedAt = state.context.date;
            state.items.unshift(a);
        }
        detailId = a.id;
        previousView = 'board';
        view = 'detail';
        editor = null;
        refresh();
        toast('Saved to your Someday Board.');
    }
    else if (form.id === 'chat-form') {
        sendChat(get('message'));
    }
    else if (form.id === 'sim-form') {
        state.context = {
            location: get('location'),
            date: state.context.date,
            time: get('time'),
            free: Number(get('free'))
        };
        refresh(true);
        toast('Simulated context updated.');
    }
    else if (form.id === 'settings-form') {
        state.settings = {
            radius: Number(get('radius')),
            defaultSnooze: Number(get('defaultSnooze')),
            quiet: d.has('quiet'),
            quietStart: get('quietStart'),
            quietEnd: get('quietEnd'),
            categoryReminders: Object.fromEntries(d.getAll('categories').map(c => [c, true]))
        };
        refresh();
        toast('Preferences saved.');
    }
});
refresh();
