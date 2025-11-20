import { Markup } from 'telegraf';

export const menu = [
    [Markup.button.text('/channels')],
    [Markup.button.text('/repost')]
];

export const clear = Markup.removeKeyboard();

export const cancel = [
    [Markup.button.text('Отменить')]
];

export const confirm = [
    [Markup.button.callback('Подтвердить', 'confirmAction')],
    [Markup.button.callback('Отменить', 'cancelAction')]
];

export const channels = [
    [Markup.button.callback('Добавить', 'addChannels'), Markup.button.callback('Удалить', 'removeChannels')]
];