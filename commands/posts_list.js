import { getSchedules } from '../schedules.js';
import { formatDate } from '../utils/utils.js';

export const description = 'Список постов, расписание, лист постов, запланированные посты';

export const args = [];

export function callback(ctx) {
    const posts = getSchedules();

    ctx.sendMessage(`Расписание постов (${posts.length}):\n\n${posts.map((x, i) => `№${i+1}.\nТекст (первая строчка): ${x.payload.text.split('\n')[0].trim()}\nДата: ${formatDate(x.payload.planned)}`).join('\n\n')}`);
};