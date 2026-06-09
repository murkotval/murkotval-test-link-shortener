const { RedirectPipeline } = require('./redirect.pipeline');

class RedirectService {
  constructor() {
    this.pipeline = new RedirectPipeline();
  }

  async resolve(shortCode, requestData = {}) {
    const context = {
      shortCode,
      ip: requestData.ip,
      userAgent: requestData.userAgent,
      referer: requestData.referer,
      deviceType: requestData.deviceType,
      browser: requestData.browser,
      os: requestData.os,
      link: null,
      error: null,
      shouldStop: false,
      adDecision: null,
      showInterstitial: false,
      interstitialData: null,
      redirectUrl: null,
      clickPromise: null,
    };

    return this.pipeline.execute(context);
  }

  setPipeline(customPipeline) {
    this.pipeline = customPipeline;
  }

  getPipeline() {
    return this.pipeline;
  }
}

module.exports = new RedirectService();
