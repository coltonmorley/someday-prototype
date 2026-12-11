function simulatedTime(ctx) {
    return new Date(ctx.date + 'T' + ctx.time + ':00').getTime();
}

function inQuiet(ctx, settings) {
    if (!settings.quiet)
        return false;
    const t = mins(ctx.time), a = mins(settings.quietStart), b = mins(settings.quietEnd);
    return a === b ? true : a < b ? t >= a && t < b : t >= a || t < b;
}

function eligible(a, s) {
    const ctx = s.context, d = distance(a, ctx), now = simulatedTime(ctx);
    if (a.tried || !(a.reminder || (!a.muted && s.settings.categoryReminders[a.category])) || inQuiet(ctx, s.settings)
        || s.snoozed[a.id] > now
        || s.suppressed[a.id] === ctx.date)
        return false;
    if (!fitsHours(a, ctx, ctx.time, a.duration) || ctx.free < a.duration)
        return false;
    if (a.trigger === 'time')
        return true;
    if (a.trigger === 'event')
        return a.days.length < 7;
    return d !== null && d <= s.settings.radius;
}

function whyReminder(a, s) {
    const d = distance(a, s.context);
    return a.trigger === 'time' ? `You have ${s.context.free} minutes free and this fits your schedule.` : a.trigger === 'event' ? `This saved activity is available today, and you have time to go.` : `You’re ${d?.toFixed(1)} miles away, it’s open, and you have enough free time.`;
}

function evaluateReminders() {
    const active = new Set(state.alerts.filter(x => x.status === 'active').map(x => x.itemId));
    for (const a of state.items) {
        if (eligible(a, state) && !active.has(a.id)) {
            const alert = {
                id: 'alert-' + a.id + '-' + simulatedTime(state.context) + '-' + state.alerts.length,
                itemId: a.id,
                reason: whyReminder(a, state),
                date: state.context.date,
                time: state.context.time,
                status: 'active'
            };
            state.alerts.unshift(alert);
            if (!pendingNotification)
                pendingNotification = alert.id;
        }
    }
    for (const alert of state.alerts)
        if (alert.status === 'active' && !eligible(state.items.find(a => a.id === alert.itemId) || { tried: true }, state))
            alert.status = 'expired';
}
