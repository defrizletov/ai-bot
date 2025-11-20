export function isConfirmText(text) {
    return /^подтвердить$/i.test(text);
};

export function isCancelText(text) {
    return /^отмен(ить|а)$/i.test(text);
};

const adminsList = process.env.ADMINS.split(',').map(Number);

export function isAdmin(id) {
    return true;
    //return adminsList.includes(+id);
};

export function formatDate(iso) {
    const date = new Date(iso),
    
    minutes = String(date.getMinutes()).padStart(2, '0'),
    hours = String(date.getHours()).padStart(2, '0'),
    days = String(date.getDate()).padStart(2, '0'),
    month = String(date.getMonth() + 1).padStart(2, '0'),
    year = date.getFullYear();

    return `${days}.${month}.${year}, ${hours}:${minutes}`;
};