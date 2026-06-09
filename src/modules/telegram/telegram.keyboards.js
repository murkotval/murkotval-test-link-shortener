const { Markup } = require('telegraf');
const { t } = require('./i18n');

function languageKeyboard() {
  return Markup.inlineKeyboard([
    [Markup.button.callback('🇬🇧 English', 'lang:en')],
    [Markup.button.callback('🇷🇺 Русский', 'lang:ru')],
  ]);
}

function mainMenu(lang) {
  return Markup.inlineKeyboard([
    [Markup.button.callback(t('menu_new_link', lang), 'new_link')],
    [Markup.button.callback(t('menu_my_links', lang), 'list:0')],
    [Markup.button.callback(t('menu_overview', lang), 'overview')],
    [Markup.button.callback(t('menu_help', lang), 'help')],
  ]);
}

function linkListKeyboard(links, page, totalPages, lang) {
  const buttons = links.map((link) => {
    const maxLabelLen = 40;
    const url = link.originalUrl.length > maxLabelLen
      ? link.originalUrl.slice(0, maxLabelLen) + '…'
      : link.originalUrl;
    const label = `${url} | ${link.shortCode}`;
    return [Markup.button.callback(label, `view:${link.id}`)];
  });

  const navButtons = [];
  if (page > 0) {
    navButtons.push(Markup.button.callback(t('prev_page', lang), `list:${page - 1}`));
  }
  navButtons.push(Markup.button.callback(`${page + 1}/${totalPages}`, 'noop'));
  if (page < totalPages - 1) {
    navButtons.push(Markup.button.callback(t('next_page', lang), `list:${page + 1}`));
  }

  return Markup.inlineKeyboard([
    ...buttons,
    navButtons,
    [Markup.button.callback(t('menu_main', lang), 'menu')],
  ]);
}

function linkDetailKeyboard(link, lang) {
  const toggleLabel = link.status === 'active'
    ? `🔴 ${t('link_detail_inactive', lang).replace(/^[^\s]*\s/, '')}`
    : `🟢 ${t('link_detail_active', lang).replace(/^[^\s]*\s/, '')}`;

  return Markup.inlineKeyboard([
    [Markup.button.callback(toggleLabel, `toggle:${link.id}`)],
    [
      Markup.button.callback(t('stats_btn', lang), `stats:${link.id}`),
      Markup.button.callback(t('delete_btn', lang), `delete:${link.id}`),
    ],
    [Markup.button.callback(t('back_list', lang), `list:0`)],
    [Markup.button.callback(t('menu_main', lang), 'menu')],
  ]);
}

function statsKeyboard(linkId, lang) {
  return Markup.inlineKeyboard([
    [Markup.button.callback(t('back_btn', lang), `view:${linkId}`)],
    [Markup.button.callback(t('menu_main', lang), 'menu')],
  ]);
}

function overviewKeyboard(lang) {
  return Markup.inlineKeyboard([
    [Markup.button.callback(t('menu_my_links', lang), 'list:0')],
    [Markup.button.callback(t('menu_main', lang), 'menu')],
  ]);
}

async function confirmDeleteKeyboard(linkId, lang) {
  return Markup.inlineKeyboard([
    [
      Markup.button.callback(t('delete_confirm_yes', lang), `confirm_delete:${linkId}`),
      Markup.button.callback(t('delete_confirm_no', lang), `view:${linkId}`),
    ],
    [Markup.button.callback(t('menu_main', lang), 'menu')],
  ]);
}

function cancelKeyboard(lang) {
  return Markup.inlineKeyboard([
    [Markup.button.callback(t('menu_main', lang), 'menu')],
  ]);
}

function slugChoiceKeyboard(lang) {
  return Markup.inlineKeyboard([
    [Markup.button.callback(t('slug_choice_yes', lang), 'slug:yes')],
    [Markup.button.callback(t('slug_choice_no', lang), 'slug:no')],
    [Markup.button.callback(t('cancel', lang), 'menu')],
  ]);
}

function bottomKeyboard(lang) {
  return Markup.keyboard([
    [Markup.button.text(t('btn_main', lang)), Markup.button.text(t('btn_help', lang))],
  ]).resize().persistent();
}

module.exports = {
  languageKeyboard,
  mainMenu,
  linkListKeyboard,
  linkDetailKeyboard,
  statsKeyboard,
  overviewKeyboard,
  confirmDeleteKeyboard,
  cancelKeyboard,
  slugChoiceKeyboard,
  bottomKeyboard,
};
