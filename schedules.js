const schedulesFile = Bun.file('./schedules.json'),
schedulesList = await schedulesFile.json();

let scheduleCallback;

export function setScheduleCallback(callback) {
    scheduleCallback = callback;
};

export function getSchedules() {
    return [...schedulesList];
};

export function validTimeInput(input) {
    if(input.length !== 5 || !input.includes(':')) return false;

    const time = input.split(':').map(Number);
    if(time.some(isNaN)) return false;

    const [h, m] = time;
    if (h < 0 || h > 23 || m < 0 || m > 59) return false;

    return time;
};

export async function deleteSchedule(index) {
    if(index < 0 || index >= schedulesList.length) return false;

    schedulesList.splice(index, 1);

    await saveSchedules();

    return true;
};

export async function schedulePosts(posts, duration = {}, startDate = new Date()) {
    if(!Array.isArray(posts) || posts.length === 0) return [];

    const totalMs =
        (duration.days ?? 0) * 24 * 60 * 60 * 1000 +
        (duration.hours ?? 0) * 60 * 60 * 1000 +
        (duration.minutes ?? 0) * 60 * 1000;
    if(totalMs <= 0) return [];

    const step = totalMs / (posts.length - 1 || 1),
    results = [];

    for (let i = 0; i < posts.length; i++) {
        const date = new Date(startDate.getTime() + i * step),
        id = await addScheduleAt(date, {
            text: posts[i],
            planned: date.toISOString(),
        });

        results.push({ id, planned: date.toISOString() });
    };

    return results;
};

export async function addDailySchedule(hours, minutes, payload = null) {
    const next = nextExecutionTime(hours, minutes),
    id = genId();

    schedulesList.push({
        id,
        type: 'daily',
        hours,
        minutes,
        lastTime: +next,
        payload,
        repeat: true
    });

    await saveSchedules();

    return id;
};

export async function addScheduleAt(date, payload = null) {
    const d = date instanceof Date ? date : new Date(date),
    id = genId();

    schedulesList.push({
        id,
        type: 'one-off',
        lastTime: +d,
        payload,
        repeat: false
    });

    await saveSchedules();

    return id;
};

export async function deleteScheduleById(id) {
    const idx = schedulesList.findIndex(s => s.id === id);
    if(idx === -1) return false;

    schedulesList.splice(idx, 1);
    await saveSchedules();

    return true;
};

function genId() {
    return Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
};

function nextExecutionTime(hours, minutes) {
    const now = new Date(),
    t = new Date(now);

    t.setHours(hours, minutes, 0, 0);
    if(t <= now) t.setDate(t.getDate() + 1);
    
    return t;
};

async function checkSchedules() {
    if(!schedulesList.length) return;
    
    const now = Date.now();
    let changed = false;
    
    for (let i = schedulesList.length - 1; i >= 0; i--) {
        const s = schedulesList[i];
        
        if(now >= s.lastTime) {
            try {
                if(scheduleCallback) await scheduleCallback(s.payload, s);
            } catch (err) {
                console.error('Schedule callback error:', err);
            };
            
            if(s.repeat) {
                if(s.type === 'daily') {
                    const next = nextExecutionTime(s.hours, s.minutes);
                    s.lastTime = +next;
                    changed = true;
                } else {
                    s.lastTime = s.lastTime + 24 * 3600_000;
                    changed = true;
                };
            } else {
                schedulesList.splice(i, 1);
                changed = true;
            };
        };
    };
    
    if(changed) await saveSchedules();
};

async function saveSchedules() {
    await schedulesFile.write(JSON.stringify(schedulesList, null, '\t'));
};

const SAVE_INTERVAL = Number(process.env.SCHEDULES_SAVE_INTERVAL) || 60_000,
CHECK_INTERVAL = Number(process.env.SCHEDULES_CHECK_INTERVAL) || 30_000;

setInterval(saveSchedules, SAVE_INTERVAL);
setInterval(checkSchedules, CHECK_INTERVAL);