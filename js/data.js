const CATEGORIES = ['Food & Drink', 'Outdoors', 'Entertainment', 'Experiences'];
const PLACES = {
    'Downtown Las Vegas': [36.1699, -115.1398],
    'Arts District': [36.1537, -115.1530],
    'Chinatown': [36.1265, -115.1940],
    'Las Vegas Strip': [36.113, -115.174],
    'Summerlin': [36.151, -115.333],
    'Red Rock area': [36.135, -115.426],
    'Henderson': [36.025, -115.049],
    'UnCommons': [36.070, -115.284]
};
const SAMPLE_LINK = 'https://instagram.com/p/someday-esthers-demo/';
const ALL_DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const DEFAULT_CONTEXT = {
    location: 'Downtown Las Vegas',
    date: '2026-11-14',
    time: '18:00',
    free: 60
};
const DEFAULT_SETTINGS = {
    radius: 1,
    quiet: true,
    quietStart: '22:00',
    quietEnd: '08:00',
    categoryReminders: {},
    defaultSnooze: 60
};

function makeItem(id, name, category, area, coords, low, high, duration, open, close, company, source, notes, image, extra = {}) {
    return {
        id,
        name,
        category,
        area,
        coords,
        low,
        high,
        duration,
        open,
        close,
        company,
        source,
        notes,
        image,
        days: [...ALL_DAYS],
        savedAt: '2026-11-01',
        tried: false,
        reminder: false,
        trigger: 'nearby',
        link: '',
        address: area + ', Las Vegas, NV',
        ...extra
    };
}
const SEED = [
    makeItem('italy', 'Little Italy Kitchen', 'Food & Drink', 'Arts District', [36.1504, -115.155], 20, 28, 60, '11:00', '21:00', ['Friends', 'Date night', 'Family'], 'Instagram', 'Homemade pasta and a cozy dining room.', 'italy.jpg', {
        kind: 'Restaurant',
        cuisine: 'Italian'
    }),
    makeItem('coffee', 'Oak & Bean Coffee', 'Food & Drink', 'Downtown', [36.165, -115.146], 5, 12, 30, '07:00', '16:00', ['Solo', 'Friends', 'Date night'], 'TikTok', 'A coffee shop with a great outdoor patio.', 'coffee.jpg', {
        kind: 'Cafe',
        cuisine: 'Coffee'
    }),
    makeItem('tacos', 'Casa Verde Tacos', 'Food & Drink', 'Chinatown', [36.124, -115.197], 12, 20, 45, '11:00', '22:00', ['Solo', 'Friends', 'Family'], 'Friend', 'Apparently their birria tacos are excellent.', 'tacos.svg', {
        kind: 'Restaurant',
        cuisine: 'Mexican'
    }),
    makeItem('rare', 'Rare Society', 'Food & Drink', 'UnCommons', [36.0687, -115.285], 65, 95, 90, '16:00', '22:00', ['Friends', 'Date night'], 'Instagram', 'Somewhere to try for a special occasion.', 'rare.jpg', {
        kind: 'Restaurant',
        cuisine: 'Steakhouse'
    }),
    makeItem('trail', 'Sunset Ridge Trail', 'Outdoors', 'Red Rock area', [36.138, -115.431], 0, 0, 90, '06:00', '20:00', ['Solo', 'Friends', 'Date night'], 'Screenshot', 'An easy hike with a great sunset view.', 'trail.svg'),
    makeItem('garden', 'Willow Botanical Gardens', 'Outdoors', 'Spring Valley', [36.112, -115.247], 10, 15, 60, '09:00', '17:00', ['Solo', 'Friends', 'Family', 'Date night'], 'Instagram', 'Looks particularly nice in the spring.', 'garden.svg'),
    makeItem('overlook', 'Eagle Point Overlook', 'Outdoors', 'Henderson foothills', [36.008, -115.028], 0, 0, 30, '06:00', '21:00', ['Solo', 'Friends', 'Date night', 'Family'], 'TikTok', 'A good spot to watch the sunset.', 'overlook.svg'),
    makeItem('comedy', 'Downtown Comedy Club', 'Entertainment', 'Fremont East', [36.169, -115.132], 25, 35, 120, '19:00', '23:00', ['Friends', 'Date night'], 'Instagram', 'Try one of their Friday night shows.', 'comedy.svg', { days: ['Friday', 'Saturday'] }),
    makeItem('museum', 'Modern Art Museum', 'Entertainment', 'Arts District', [36.149, -115.154], 15, 20, 60, '10:00', '18:00', ['Solo', 'Friends', 'Date night', 'Family'], 'Website', 'A rotating contemporary art exhibition.', 'museum.svg'),
    makeItem('area15', 'AREA15', 'Entertainment', 'Near the Strip', [36.132, -115.182], 25, 45, 120, '12:00', '23:00', ['Friends', 'Date night', 'Family'], 'TikTok', 'Immersive art and interactive experiences.', 'area15.jpg'),
    makeItem('clay', 'Clay & Co. Studio', 'Experiences', 'Arts District', [36.146, -115.156], 35, 45, 90, '10:00', '19:00', ['Solo', 'Friends', 'Date night'], 'Instagram', 'Beginner-friendly pottery workshops.', 'clay.svg'),
    makeItem('market', 'Sunday Street Market', 'Experiences', 'Downtown Summerlin', [36.149, -115.335], 0, 20, 60, '08:00', '13:00', ['Solo', 'Friends', 'Date night', 'Family'], 'Screenshot', 'Local food vendors and handmade goods.', 'market.svg', { days: ['Sunday'] })
];
const ESTHER = makeItem('esther', "Esther’s Kitchen", 'Food & Drink', 'Arts District', [36.155, -115.148], 22, 30, 60, '11:00', '22:00', ['Solo', 'Friends', 'Date night'], 'Instagram', 'Homemade pasta, cozy atmosphere, and a great spot for dinner with friends.', 'esther.jpg', {
    kind: 'Restaurant',
    cuisine: 'Italian',
    link: SAMPLE_LINK,
    address: 'Arts District, Las Vegas, NV'
});
const copy = x => JSON.parse(JSON.stringify(x));

function distance(item, ctx) {
    const a = PLACES[ctx.location] || PLACES['Downtown Las Vegas'], b = item.coords;
    if (!b)
        return null;
    const rad = x => x * Math.PI / 180;
    const h = Math.sin(rad(b[0] - a[0]) / 2) ** 2 + Math.cos(rad(a[0])) * Math.cos(rad(b[0])) * Math.sin(rad(b[1] - a[1]) / 2) ** 2;
    return Math.round(3958.8 * 2 * Math.asin(Math.min(1, Math.sqrt(h))) * 10) / 10;
}

function mins(s) {
    const [h, m] = s.split(':').map(Number);
    return h * 60 + m;
}

function weekday(date) {
    return new Date(date + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'long' });
}

function fitsHours(a, ctx, time = ctx.time, need = 0, day = weekday(ctx.date)) {
    let t = mins(time), o = mins(a.open), c = mins(a.close);
    if (c <= o) {
        if (t < o) {
            t += 1440;
            const prev = ALL_DAYS[(ALL_DAYS.indexOf(day) + 6) % 7];
            return a.days.includes(prev) && t + need <= c + 1440;
        }
        c += 1440;
    }
    return a.days.includes(day) && t >= o && t < c && t + need <= c;
}

function price(a) {
    return a.high === 0 ? 'Free' : a.low === a.high ? '$' + a.high : '$' + a.low + '–' + a.high;
}

function filterItems(items, f, ctx) {
    return items.filter(a => {
        let d = distance(a, ctx);
        return (f.status === 'tried' ? a.tried : f.status === 'all' ? true : !a.tried) && (!f.category || f.category === a.category)
            && (!f.search || [a.name, a.area, a.notes, a.cuisine, a.category].join(' ').toLowerCase().includes(f.search.toLowerCase()))
            && (!f.kind || a.kind === f.kind)
            && (f.budget == null || a.high <= f.budget)
            && (f.distance == null || (d !== null && d <= f.distance))
            && (f.duration == null || a.duration <= f.duration)
            && (!f.company || a.company.includes(f.company))
            && (!f.open || fitsHours(a, ctx, f.time || ctx.time, 0, f.day || weekday(ctx.date)))
            && (!f.day || a.days.includes(f.day))
            && (!f.area || a.area.toLowerCase().includes(f.area.toLowerCase()));
    });
}
