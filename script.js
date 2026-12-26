const root = document.documentElement;

const themeButton = document.getElementById('theme-toggle');
const syncThemeLabel = () => {
    themeButton.textContent = root.dataset.theme === 'dark' ? 'Light mode' : 'Dark mode';
};
themeButton.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try {
        localStorage.setItem('portfolio_theme', root.dataset.theme);
    } catch {
        // Storage can be blocked; the theme still applies to this visit.
    }
    syncThemeLabel();
});
syncThemeLabel();

const roles = Array.from(document.querySelectorAll('.role'));
const rolesButton = document.getElementById('toggle-roles');
const syncRolesLabel = () => {
    rolesButton.textContent = roles.every((role) => role.open) ? 'Close all details' : 'Open all details';
};
rolesButton.addEventListener('click', () => {
    const open = !roles.every((role) => role.open);
    roles.forEach((role) => { role.open = open; });
});
roles.forEach((role) => role.addEventListener('toggle', syncRolesLabel));
syncRolesLabel();

const copyButton = document.getElementById('copy-email');
const copyStatus = document.getElementById('copy-status');
copyButton.addEventListener('click', async () => {
    const { email } = copyButton.dataset;
    try {
        await navigator.clipboard.writeText(email);
        copyStatus.textContent = 'Address copied.';
    } catch {
        copyStatus.textContent = 'Copying is blocked in this browser. Select the address above instead.';
    }
});
