import { deleteSchedule, getSchedules } from '../schedules.js';
import { waitForAnswer } from '../questions.js';
import * as keyboards from '../utils/keyboards.js';

export const description = 'Удалить пост, убрать пост';

export const args = ['айди или место поста в списке/листе (целое число)'];

export async function callback(ctx, postId) {
    postId = parseInt(postId);

    if(!postId || isNaN(postId)) return ctx.sendMessage('Не распознал номер поста для удаления!');

    const posts = getSchedules();

    if(postId < 1 || postId > posts.length) return ctx.sendMessage(`Неверный номер поста: ${postId}.\nУкажите номер в диапазоне 1-${posts.length}`);

    const messageId = (await ctx.sendMessage(`Подтвердите удаление поста №${postId}.`, {
        reply_markup: {
            inline_keyboard: keyboards.confirm,
            resize_keyboard: true
        }
    })).message_id;

    const answer = await waitForAnswer(ctx.from.id);

    if(!answer) return ctx.editMessageText('Отменяю действие.', { message_id: messageId });

    await deleteSchedule(postId - 1);

    ctx.editMessageText('Пост удален.', { message_id: messageId });
};