function parseRequest(message, previous = {}) {
    const q = message.toLowerCase().replace(/[’]/g, "'");
    const follow = /^(what about|how about|actually|instead|and\b|only\b|make it|within\b|closer\b|cheaper\b|something (cheaper|closer)|anything (cheaper|closer)|show me something (cheaper|closer))/.test(q);
    let f = follow ? { ...previous } : {};
    let recognized = false;
    const add = (k, v) => {
        f[k] = v;
        recognized = true;
    };
    if (/\b(all saved|show all|everything|start over)\b/.test(q))
        return {
            filters: {},
            recognized: true
        };
    if (/\b(dinner|lunch|restaurant|eat|pasta|steak|tacos|food)\b/.test(q)) {
        add('category', 'Food & Drink');
        if (/\b(dinner|lunch|restaurant|eat)\b/.test(q))
            add('kind', 'Restaurant');
    }
    if (/\b(coffee|cafe|café)\b/.test(q)) {
        add('category', 'Food & Drink');
        add('kind', 'Cafe');
    }
    if (/\b(outdoors?|outside|hike|hiking|trail|nature)\b/.test(q)) {
        add('category', 'Outdoors');
        delete f.kind;
    }
    if (/\b(entertainment|museum|arcade|comedy|show|area15)\b/.test(q)) {
        add('category', 'Entertainment');
        delete f.kind;
    }
    if (/\b(experiences|pottery|workshop|class|market)\b/.test(q)) {
        add('category', 'Experiences');
        delete f.kind;
    }
    let m = q.match(/(?:under|below|less than|up to|no more than|budget(?: of)?)\s*\$\s*(\d+(?:\.\d+)?)/)
        || q.match(/\$\s*(\d+(?:\.\d+)?)/)
        || q.match(/(?:under|below|up to|less than|budget(?: of)?)\s*(\d+(?:\.\d+)?)\s*(?:dollars?|bucks?)\b/);
    if (m)
        add('budget', Number(m[1]));
    if (/\bfree\b/.test(q) && !/free time|free (?:hour|minutes?)|i(?:'m| am) free|when.*free/.test(q))
        add('budget', 0);
    m = q.match(/(?:within|under|less than|up to)\s*(\d+(?:\.\d+)?)\s*(?:miles?|mi\b)/);
    if (m)
        add('distance', Number(m[1]));
    else if (/nearby|near me|close by/.test(q))
        add('distance', 3);
    m = q.match(/(\d+(?:\.\d+)?)\s*hours?/);
    if (m)
        add('duration', Number(m[1]) * 60);
    else if ((m = q.match(/(\d+)\s*(?:minutes?|mins?)\b/)))
        add('duration', Number(m[1]));
    else if (/half an hour/.test(q))
        add('duration', 30);
    else if (/\ban hour\b|\bone hour\b/.test(q))
        add('duration', 60);
    if (/\bfriends?\b/.test(q))
        add('company', 'Friends');
    if (/date night|\bdate\b/.test(q))
        add('company', 'Date night');
    if (/family|kids/.test(q))
        add('company', 'Family');
    if (/solo|by myself|alone/.test(q))
        add('company', 'Solo');
    if (/tonight|dinner/.test(q)) {
        add('open', true);
        f.time = '18:00';
    }
    else if (/lunch/.test(q)) {
        add('open', true);
        f.time = '12:00';
    }
    else if (/open (?:right )?now/.test(q))
        add('open', true);
    for (const day of ALL_DAYS)
        if (q.includes(day.toLowerCase()))
            add('day', day);
    for (const area of ['Arts District', 'Chinatown', 'Summerlin', 'Henderson', 'UnCommons', 'Downtown', 'Strip', 'Red Rock'])
        if (q.includes(area.toLowerCase()))
            add('area', area);
    if (/haven't tried|not yet tried|untried/.test(q))
        add('status', 'untried');
    else if (/already tried|completed activities/.test(q))
        add('status', 'tried');
    if (/cheaper/.test(q))
        add('budget', Math.max(0, (previous.budget ?? 40) - 10));
    if (/closer/.test(q))
        add('distance', Math.max(.5, (previous.distance ?? 5) - 1));
    return {
        filters: f,
        recognized
    };
}

function filterLabels(f) {
    return [
        f.category,
        f.kind,
        f.budget != null ? `Up to $${f.budget}/person` : null,
        f.distance != null ? `Within ${f.distance} mi` : null,
        f.duration != null ? `Up to ${f.duration} min` : null,
        f.company ? `With ${f.company.toLowerCase()}` : null,
        f.open ? `Open ${f.time || 'now'}` : null,
        f.day,
        f.area,
        f.status === 'tried' ? 'Already tried' : null
    ].filter(Boolean);
}
