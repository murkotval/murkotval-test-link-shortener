const redirectService = require('./redirect.service');

const DEVICE_PATTERN = /Mobile|Android|iPhone|iPad|iPod|Windows Phone/i;
const BROWSER_PATTERNS = [
  { name: 'Chrome', pattern: /Chrome\/([\d.]+)/ },
  { name: 'Firefox', pattern: /Firefox\/([\d.]+)/ },
  { name: 'Safari', pattern: /Version\/([\d.]+).*Safari/ },
  { name: 'Edge', pattern: /Edg\/([\d.]+)/ },
  { name: 'Opera', pattern: /OPR\/([\d.]+)/ },
  { name: 'IE', pattern: /Trident\/.*rv:([\d.]+)/ },
];
const OS_PATTERNS = [
  { name: 'Windows', pattern: /Windows NT ([\d.]+)/ },
  { name: 'macOS', pattern: /Mac OS X ([\d_]+)/ },
  { name: 'iOS', pattern: /like Mac OS X.*Mobile/ },
  { name: 'Android', pattern: /Android ([\d.]+)/ },
  { name: 'Linux', pattern: /Linux/ },
];

function parseUserAgent(ua) {
  if (!ua) return { deviceType: null, browser: null, os: null };

  const deviceType = DEVICE_PATTERN.test(ua) ? 'mobile' : 'desktop';
  const browser = BROWSER_PATTERNS.find((b) => b.pattern.test(ua));
  const os = OS_PATTERNS.find((o) => o.pattern.test(ua));

  return {
    deviceType,
    browser: browser?.name || null,
    os: os?.name || null,
  };
}

async function handleRedirect(req, res, next) {
  try {
    const { shortCode } = req.params;
    const ua = req.headers['user-agent'];
    const parsed = parseUserAgent(ua);

    const context = await redirectService.resolve(shortCode, {
      ip: req.ip,
      userAgent: ua,
      referer: req.headers.referer || req.headers.referrer,
      ...parsed,
    });

    if (context.error) {
      return next(context.error);
    }

    return res.render('interstitial', {
      linkId: context.link?.id || context.interstitialData?.linkId,
      redirectUrl: context.interstitialData?.redirectUrl || context.redirectUrl,
      shortCode,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { handleRedirect };
