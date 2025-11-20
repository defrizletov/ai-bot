import OpenAI from 'openai';
import commandsPrompt from './prompts/commands.txt';
import generatePostPrompt from './prompts/generate_post.txt';
import postsList from './prompts/posts.txt';

const openAIModel = process.env.OPENAI_MODEL;

export const openAI = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
    fetchOptions: {
        proxy: process.env.HTTP_PROXY
    }
});

export async function detectCommand(text, commands) {
    const completion = await openAI.chat.completions.create({
        model: openAIModel,
        messages: [
            { role: 'developer', content: commandsPrompt },
            ...commands.map((x, i) => ({ role: 'developer', content: `${i}. ${x[0]}; Аргументы команды (${x[1].length}): ${x[1].join()}` })),
            { role: 'user', content: text }
        ]
    });

    return completion.choices[0].message.content;
};

export async function generatePosts(count = 1, theme = '') {
    const completion = await openAI.chat.completions.create({
        model: openAIModel,
        messages: [
            { role: 'developer', content: generatePostPrompt },
            { role: 'developer', content: postsList },
            { role: 'developer', content: `Напиши столько постов: ${count} на тему (если она не указана, на рандомную тему на основе представленных постов выше): ${theme}. Не нумеруй их. Просто раздели все посты таким образом: ---` }
        ]
    });

    return completion.choices[0].message.content.replace(/—/g, '–').replace(/[\u3040-\u30FF\u4E00-\u9FFF\uAC00-\uD7AF]/g, '').replace(/(“|”)/g, '"').split('---').map(x => x.trim()).filter(x => x.length);
};