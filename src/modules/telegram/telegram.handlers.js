const service = require('./telegram.service');
const kb = require('./telegram.keyboards');
const config = require('../../config');
const { validateUrl } = require('../../shared/utils/urlValidator');
const slugValidator = require('../slug/slug.validator');
const linkRepository = require('../links/link.repository');
const langStore = require('./langStore');
const { t } = require('./i18n');

const MAX_LINKS_PER_PAGE = 5;

const noPreview = { link_preview_options: { is_disabled: true } };

async function setBottomKeyboard(ctx, lang) {
  try {
    const msg = await ctx.replyWithMarkdown('_', kb.bottomKeyboard(lang));
    await ctx.deleteMessage(msg.message_id);
  } catch (e) {
    /* reply keyboard set successfully even if deletion fails */
  }
}

function showMainMenu(ctx, text) {
  const lang = ctx.session.lang;
  ctx.session.state = 'idle';
  ctx.session.pendingUrl = null;
  return ctx.replyWithMarkdown(text || t('main_menu', lang), {
    ...noPreview,
    ...kb.mainMenu(lang),
  });
}

function registerHandlers(bot) {
  bot.use((ctx, next) => {
    ctx.session ??= {};
    if (!ctx.session.lang) {
      const stored = langStore.getLanguage(ctx.chat?.id);
      ctx.session.lang = stored || 'en';
    }
    return next();
  });

  bot.start(async (ctx) => {
    if (langStore.hasLanguage(ctx.chat.id)) {
      ctx.session.state = 'idle';
      const result = await showMainMenu(ctx);
      await setBottomKeyboard(ctx, ctx.session.lang);
      return result;
    }
    ctx.session.state = 'idle';
    return ctx.replyWithMarkdown(t('select_language', ctx.session.lang), {
      ...kb.languageKeyboard(),
    });
  });

  bot.action(/^lang:(.+)$/, async (ctx) => {
    const lang = ctx.match[1];
    ctx.session.lang = lang;
    langStore.setLanguage(ctx.chat.id, lang);
    ctx.session.state = 'idle';
    await ctx.editMessageText(t('language_selected', lang), {
      parse_mode: 'Markdown',
    });
    await showMainMenu(ctx);
    await setBottomKeyboard(ctx, lang);
    return ctx.answerCbQuery();
  });

  bot.action('menu', (ctx) => {
    ctx.session.state = 'idle';
    ctx.session.pendingUrl = null;
    return ctx.editMessageText(t('main_menu', ctx.session.lang), {
      parse_mode: 'Markdown',
      ...noPreview,
      ...kb.mainMenu(ctx.session.lang),
    });
  });

  bot.help(async (ctx) => {
    const lang = ctx.session.lang;
    ctx.session.state = 'idle';
    const result = await ctx.replyWithMarkdown(t('help', lang), {
      ...noPreview,
      ...kb.mainMenu(lang),
    });
    await setBottomKeyboard(ctx, lang);
    return result;
  });

  bot.hears('/cancel', async (ctx) => {
    ctx.session.state = 'idle';
    ctx.session.pendingUrl = null;
    const result = await ctx.replyWithMarkdown(
      t('slug_canceled', ctx.session.lang),
      { ...noPreview, ...kb.mainMenu(ctx.session.lang) }
    );
    await setBottomKeyboard(ctx, ctx.session.lang);
    return result;
  });

  bot.on('text', async (ctx) => {
    ctx.session ??= {};
    const text = ctx.message.text.trim();
    const lang = ctx.session.lang || 'en';

    const btnMain = t('btn_main', lang);
    const btnHelp = t('btn_help', lang);

    if (text === btnMain) {
      const result = await showMainMenu(ctx);
      await setBottomKeyboard(ctx, lang);
      return result;
    }

    if (text === btnHelp) {
      ctx.session.state = 'idle';
      const result = await ctx.replyWithMarkdown(t('help', lang), {
        ...noPreview,
        ...kb.mainMenu(lang),
      });
      await setBottomKeyboard(ctx, lang);
      return result;
    }

    if (text === '/cancel' || text === '/start') return;

    if (ctx.session.state === 'awaiting_custom_slug') {
      const validation = slugValidator.validate(text);
      if (!validation.valid) {
        return ctx.replyWithMarkdown(
          validation.error === 'This slug is reserved and cannot be used'
            ? `${t('slug_invalid', lang)}\n\n(${validation.error})`
            : t('slug_invalid', lang),
          kb.cancelKeyboard(lang)
        );
      }

      const isUnique = await linkRepository.isShortCodeUnique(validation.slug);
      if (!isUnique) {
        return ctx.replyWithMarkdown(t('slug_taken', lang), {
          ...kb.cancelKeyboard(lang),
        });
      }

      try {
        const link = await service.shortenUrl(
          ctx.session.pendingUrl,
          null,
          validation.slug
        );
        ctx.session.state = 'idle';
        ctx.session.pendingUrl = null;
        return ctx.replyWithMarkdown(
          t('link_created_custom', lang, {
            shortUrl: link.short_url,
            originalUrl: link.original_url,
          }),
          { ...noPreview, ...kb.mainMenu(lang) }
        );
      } catch (err) {
        ctx.session.state = 'idle';
        ctx.session.pendingUrl = null;
        return ctx.replyWithMarkdown(t('create_error', lang, { message: err.message }), {
          ...noPreview,
          ...kb.mainMenu(lang),
        });
      }
    }

    if (ctx.session.state === 'awaiting_url') {
      const validation = validateUrl(text);
      if (!validation.valid) {
        return ctx.replyWithMarkdown(
          `❌ ${validation.error}\n\nTry again or /cancel:`,
          kb.cancelKeyboard(lang)
        );
      }

      ctx.session.pendingUrl = validation.url;
      ctx.session.state = 'awaiting_slug_choice';
      return ctx.replyWithMarkdown(t('slug_choice_prompt', lang), {
        ...kb.slugChoiceKeyboard(lang),
      });
    }

    const validation = validateUrl(text);
    if (!validation.valid) {
      ctx.session.state = 'idle';
      return ctx.replyWithMarkdown(
        'Send a URL to shorten, or use the menu:',
        { ...kb.mainMenu(lang) }
      );
    }

    ctx.session.pendingUrl = validation.url;
    ctx.session.state = 'awaiting_slug_choice';
    return ctx.replyWithMarkdown(t('slug_choice_prompt', lang), {
      ...kb.slugChoiceKeyboard(lang),
    });
  });

  bot.action('new_link', (ctx) => {
    ctx.session.state = 'awaiting_url';
    return ctx.editMessageText(t('new_link_prompt', ctx.session.lang), {
      parse_mode: 'Markdown',
      ...kb.cancelKeyboard(ctx.session.lang),
    });
  });

  bot.action('slug:yes', (ctx) => {
    ctx.session.state = 'awaiting_custom_slug';
    return ctx.editMessageText(t('slug_prompt', ctx.session.lang), {
      parse_mode: 'Markdown',
      ...kb.cancelKeyboard(ctx.session.lang),
    });
  });

  bot.action('slug:no', async (ctx) => {
    ctx.session.state = 'idle';
    const url = ctx.session.pendingUrl;
    ctx.session.pendingUrl = null;
    const lang = ctx.session.lang;

    try {
      const link = await service.shortenUrl(url);
      return ctx.editMessageText(
        t('link_created', lang, {
          shortUrl: link.short_url,
          originalUrl: link.original_url,
        }),
        { parse_mode: 'Markdown', ...noPreview, ...kb.mainMenu(lang) }
      );
    } catch (err) {
      return ctx.editMessageText(t('create_error', lang, { message: err.message }), {
        parse_mode: 'Markdown',
        ...kb.mainMenu(lang),
      });
    }
  });

  bot.action(/^list:(\d+)$/, async (ctx) => {
    const page = parseInt(ctx.match[1], 10);
    const lang = ctx.session.lang;
    try {
      const { links, total } = await service.getLinks(page, MAX_LINKS_PER_PAGE);
      const totalPages = Math.max(1, Math.ceil(total / MAX_LINKS_PER_PAGE));

      if (links.length === 0) {
        return ctx.editMessageText(t('my_links_empty', lang), {
          parse_mode: 'Markdown',
          ...noPreview,
          ...kb.mainMenu(lang),
        });
      }

      const maxUrlLen = 50;
      const lines = links.map((l) => {
        const url = l.originalUrl.length > maxUrlLen
          ? l.originalUrl.slice(0, maxUrlLen) + '…'
          : l.originalUrl;
        return `${url} | ${l.shortCode}`;
      });

      return ctx.editMessageText(
        t('my_links_title', lang, {
          page: page + 1,
          totalPages,
          lines: lines.join('\n'),
        }),
        { parse_mode: 'Markdown', ...noPreview, ...kb.linkListKeyboard(links, page, totalPages, lang) }
      );
    } catch (err) {
      return ctx.replyWithMarkdown(t('create_error', lang, { message: err.message }), {
        ...kb.mainMenu(lang),
      });
    }
  });

  bot.action(/^view:(.+)$/, async (ctx) => {
    const id = ctx.match[1];
    const lang = ctx.session.lang;
    try {
      const link = await service.getLinkById(id);
      const resp = link.toResponse(config.baseUrl);
      const statusText = resp.status === 'active'
        ? t('link_detail_active', lang)
        : t('link_detail_inactive', lang);

      return ctx.editMessageText(
        t('link_detail', lang, {
          shortUrl: resp.short_url,
          originalUrl: resp.original_url,
          status: statusText,
          clickCount: resp.click_count,
          createdAt: new Date(resp.created_at).toLocaleString(),
          titleLine: resp.title ? t('title_line', lang, { title: resp.title }) : '',
        }),
        { parse_mode: 'Markdown', ...noPreview, ...kb.linkDetailKeyboard(link, lang) }
      );
    } catch (err) {
      return ctx.editMessageText(t('create_error', lang, { message: err.message }), {
        parse_mode: 'Markdown',
        ...kb.mainMenu(lang),
      });
    }
  });

  bot.action(/^toggle:(.+)$/, async (ctx) => {
    const id = ctx.match[1];
    const lang = ctx.session.lang;
    try {
      const link = await service.toggleLinkStatus(id);
      const status = link.status === 'active'
        ? t('toggle_activated', lang)
        : t('toggle_deactivated', lang);
      await ctx.answerCbQuery(status);

      const resp = link.toResponse(config.baseUrl);
      const statusText = resp.status === 'active'
        ? t('link_detail_active', lang)
        : t('link_detail_inactive', lang);

      return ctx.editMessageText(
        t('link_detail_toggle', lang, {
          shortUrl: resp.short_url,
          status: statusText,
          clickCount: resp.click_count,
        }),
        { parse_mode: 'Markdown', ...noPreview, ...kb.linkDetailKeyboard(link, lang) }
      );
    } catch (err) {
      return ctx.editMessageText(t('create_error', lang, { message: err.message }), {
        parse_mode: 'Markdown',
        ...kb.mainMenu(lang),
      });
    }
  });

  bot.action(/^stats:(.+)$/, async (ctx) => {
    const id = ctx.match[1];
    const lang = ctx.session.lang;
    try {
      const link = await service.getLinkById(id);
      const stats = await service.getLinkStats(id);

      return ctx.editMessageText(
        t('stats_title', lang, {
          shortCode: link.shortCode,
          clickCount: stats.clickCount,
          lastClickedAt: stats.lastClickedAt
            ? new Date(stats.lastClickedAt).toLocaleString()
            : t('stats_last_never', lang),
          createdAt: new Date(stats.createdAt).toLocaleString(),
          status: stats.status,
        }),
        { parse_mode: 'Markdown', ...noPreview, ...kb.statsKeyboard(link.id, lang) }
      );
    } catch (err) {
      return ctx.editMessageText(t('create_error', lang, { message: err.message }), {
        parse_mode: 'Markdown',
        ...kb.mainMenu(lang),
      });
    }
  });

  bot.action(/^delete:(.+)$/, async (ctx) => {
    const id = ctx.match[1];
    const lang = ctx.session.lang;
    return ctx.editMessageText(t('delete_confirm', lang), {
      parse_mode: 'Markdown',
      ...noPreview,
      ...(await kb.confirmDeleteKeyboard(id, lang)),
    });
  });

  bot.action(/^confirm_delete:(.+)$/, async (ctx) => {
    const id = ctx.match[1];
    const lang = ctx.session.lang;
    try {
      await service.deleteLink(id);
      await ctx.answerCbQuery(t('deleted', lang).replace(/\*.*?\*\s*/, ''));
      return ctx.editMessageText(t('deleted', lang), {
        parse_mode: 'Markdown',
        ...noPreview,
        ...kb.mainMenu(lang),
      });
    } catch (err) {
      return ctx.editMessageText(t('create_error', lang, { message: err.message }), {
        parse_mode: 'Markdown',
        ...kb.mainMenu(lang),
      });
    }
  });

  bot.action('overview', async (ctx) => {
    const lang = ctx.session.lang;
    try {
      const overview = await service.getOverview();
      return ctx.editMessageText(
        t('overview_title', lang, {
          total: overview.total,
          active: overview.active,
          inactive: overview.inactive,
          totalClicks: overview.totalClicks,
        }),
        { parse_mode: 'Markdown', ...noPreview, ...kb.overviewKeyboard(lang) }
      );
    } catch (err) {
      return ctx.editMessageText(t('create_error', lang, { message: err.message }), {
        parse_mode: 'Markdown',
        ...kb.mainMenu(lang),
      });
    }
  });

  bot.action('help', (ctx) => {
    const lang = ctx.session.lang;
    return ctx.editMessageText(t('help', lang), {
      parse_mode: 'Markdown',
      ...noPreview,
      ...kb.mainMenu(lang),
    });
  });

  bot.action('noop', (ctx) => ctx.answerCbQuery());
}

module.exports = { registerHandlers };
