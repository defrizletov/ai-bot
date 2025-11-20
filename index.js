import { Glob } from 'bun';
import { Telegraf } from 'telegraf';
import { detectCommand } from './openai.js';
import { questionsMiddleware } from './questions.js';
import { setScheduleCallback } from './schedules.js';
import { isAdmin } from './utils/utils.js';
import startMessage from './start_message.txt';

const bot = new Telegraf(process.env.BOT_TOKEN);

bot.use(async (ctx, next) => {
    if(ctx.updateType === 'callback_query') ctx.answerCbQuery().catch(() => {});

    if(ctx.chat.type !== 'private' || !isAdmin(ctx.from.id)) return;

    if(await questionsMiddleware(ctx)) return;

    next();
});

let isPreparing = false;

const commands = await Promise
.all([...new Glob('*.js').scanSync('./commands/')]
.map(x => import(`./commands/${x}`)));

bot.start(async ctx => ctx.sendMessage(startMessage));

bot.on('message', async ctx => {
    console.log(ctx.text);

    if(isPreparing) return ctx.sendMessage('Бот уже обрабатывает команду...\nПожалуйста, подождите.');

    isPreparing = true;

    const messageId = (await ctx.sendMessage('Читаю сообщение...')).message_id;

    await (async function () {
        const detectedInfo = (await detectCommand(ctx.text, commands.map(x => [x.description, x.args]))).split(';');

        console.log('COMMAND', detectedInfo);

        const commandIndex = +detectedInfo.shift(),
        command = commands[commandIndex];

        if(!command) return ctx.editMessageText('Не распознал команду!\nПовторите еще раз.', { message_id: messageId });

        try {
            await command.callback(ctx, ...detectedInfo);

            ctx.deleteMessage(messageId);
        } catch (err) {
            console.error(err);

            ctx.editMessageText('Произошла ошибка при выполнении команды.', { message_id: messageId });
        };
    })();

    isPreparing = false;
});

bot.launch(() => console.log('Bot is started!'));

setScheduleCallback(async payload => {
    console.log('SCHEDULE CALLBACK', payload);

    bot.telegram.sendMessage(process.env.BOT_CHANNEL, payload.text, { parse_mode: 'Markdown', link_preview_options: { is_disabled: true } });
});