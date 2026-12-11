const STORAGE_KEY = 'someday-prototype-v1';

function fresh() {
    return {
        items: copy(SEED),
        settings: copy(DEFAULT_SETTINGS),
        context: copy(DEFAULT_CONTEXT),
        alerts: [],
        suppressed: {},
        snoozed: {},
        chat: [],
        chatFilters: {},
        chatPending: null
    };
}

function load() {
    try {
        const x = JSON.parse(localStorage.getItem(STORAGE_KEY));
        if (x && Array.isArray(x.items) && x.context && x.settings)
            return {
                ...fresh(),
                ...x,
                settings: {
                    ...DEFAULT_SETTINGS,
                    ...x.settings
                }
            };
    }
    catch (e) { }
    return fresh();
}

function persist() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    }
    catch (e) {
        console.warn('Storage unavailable', e);
    }
}
