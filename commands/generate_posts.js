import { schedulePosts } from '../schedules.js';
import { waitForAnswer } from '../questions.js';
import { generatePosts } from '../openai.js';
import * as keyboards from '../utils/keyboards.js';

export const description = 'Создание/генерация постов по заданной теме или на основе предоставленных постов на случайную тему.';

export const args = ['количество постов (только целое число)','тема поста (или ничего)','минуты/минут/мин (целое число)','часы/часов/час (целое число)','дни/дней/день (целое число)'];

const timeParts = {
    0: 'дн',
    1: 'час',
    2: 'мин'
};

export async function callback(ctx, count, theme, minutes, hours, days) {
    console.log(count, theme, days, hours, minutes);

    count = parseInt(count);
    days = parseInt(days);
    hours = parseInt(hours);
    minutes = parseInt(minutes);

    if(count <= 0 || (!days && !hours && !minutes) || days < 0 || hours < 0 || minutes < 0) return ctx.sendMessage('Введены неверные данные.\nКоманда не выполнена.');

    const messageId = (await ctx.sendMessage(
        `Проверьте и подтвердите данные:\n\nКоличество: ${count}\nТема: ${theme || 'не указана'}\nВремя, на которое нужно растянуть: ${[days,hours,minutes].map((x, i) => (x > 0) ? `${x} ${timeParts[i]}.` : null).filter(x => x).join(', ')}`,
        {
            reply_markup: {
                inline_keyboard: keyboards.confirm,
                resize_keyboard: true
            }
        }
    )).message_id;

    const result = await waitForAnswer(ctx.from.id);

    // if((typeof result === 'string' && !isConfirmText(result)) || !result) return ctx.sendMessage('Отмена.');
    if(!result) return ctx.deleteMessage(messageId);

    ctx.editMessageText(
        'Генерирую посты...',
        { message_id: messageId }
    );

    const posts = await generatePosts(count, theme);

    console.log(posts);

    if(posts.length < count) return ctx.editMessageText(
        'Произошла ошибка: количество сгенерированных постов оказалось меньше, чем требуется.\nКоманда не выполнена.',
        { message_id: messageId }
    );

    const results = await schedulePosts(
        posts,
        {
            days,
            hours,
            minutes
        }
    );

    ctx.editMessageText(
        `Посты сгенерированы (${results.length}/${posts.length}).`,
        { message_id: messageId }
    );
};