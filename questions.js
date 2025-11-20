import { isConfirmText, isCancelText } from './utils/utils.js';
import * as keyboards from './utils/keyboards.js';

const questions = new Map();

export async function questionsMiddleware(ctx) {
    if(ctx.updateType === 'message' || ctx.updateType === 'callback_query') {
        if(questions.has(ctx.from.id)) {
            const resolve = questions.get(ctx.from.id);

            if(ctx.updateType === 'message') {     
                if(!isConfirmText(ctx.message.text)) {
                    questions.delete(ctx.from.id);
    
                    resolve(null);
    
                    return ctx.sendMessage(
                        'Отмена...',
                        // {
                        //     reply_markup: {
                        //         keyboard: keyboards.menu,
                        //         resize_keyboard: true
                        //     }
                        // }
                    );
                };
    
                resolve(ctx.message);
            } else resolve(ctx.update.callback_query.data === 'confirmAction');

            questions.delete(ctx.from.id);

            return true;
        };
    };

    return false;
};

export function waitForAnswer(id) {
    return new Promise(resolve => {
        questions.set(+id, resolve);

        setTimeout(() => resolve(null), 30 * 60 * 1_000);
    });
};