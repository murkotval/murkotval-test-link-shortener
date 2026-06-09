const linkRepository = require('../links/link.repository');
const analyticsService = require('../analytics/analytics.service');
const adDecisionService = require('../ad/ad.decision.service');
const AppError = require('../../shared/errors/AppError');
const logger = require('../../shared/utils/logger');

class PipelineStep {
  async process(context) {
    throw new Error('Step must implement process()');
  }
}

class ResolveLinkStep extends PipelineStep {
  async process(context) {
    const link = await linkRepository.findByShortCode(context.shortCode);
    if (!link) {
      context.error = AppError.notFound('Short link not found');
      context.shouldStop = true;
      return;
    }
    context.link = link;
  }
}

class CheckStatusStep extends PipelineStep {
  async process(context) {
    if (!context.link.isActive()) {
      context.error = AppError.gone('This link is no longer active');
      context.shouldStop = true;
      return;
    }

    if (context.link.isExpired()) {
      context.error = AppError.gone('This link has expired');
      context.shouldStop = true;
      return;
    }
  }
}

class MonetizationStep extends PipelineStep {
  async process(context) {
    const decision = await adDecisionService.evaluate(context.link);
    context.adDecision = decision;
  }
}

class RecordClickStep extends PipelineStep {
  async process(context) {
    const clickPromise = analyticsService.recordClick(context.link.id, {
      ip: context.ip,
      userAgent: context.userAgent,
      referer: context.referer,
      deviceType: context.deviceType,
      browser: context.browser,
      os: context.os,
    }).catch((err) => {
      logger.error('Failed to record click', {
        linkId: context.link.id,
        error: err.message,
      });
    });

    if (!context.adDecision?.shouldShowAd) {
      await clickPromise;
    } else {
      context.clickPromise = clickPromise;
    }
  }
}

class RedirectStep extends PipelineStep {
  async process(context) {
    context.redirectUrl = context.link.originalUrl;
    context.shouldStop = true;
  }
}

class AdInterstitialStep extends PipelineStep {
  async process(context) {
    if (context.adDecision?.shouldShowAd) {
      context.showInterstitial = true;
      context.interstitialData = {
        linkId: context.link.id,
        shortCode: context.shortCode,
        redirectUrl: context.link.originalUrl,
        bypassPrice: context.adDecision.bypassPrice,
      };

      if (context.clickPromise) {
        setTimeout(() => context.clickPromise, 0);
      }
    }
  }
}

class RedirectPipeline {
  constructor() {
    this.steps = [
      new ResolveLinkStep(),
      new CheckStatusStep(),
      new MonetizationStep(),
      new RecordClickStep(),
      new AdInterstitialStep(),
      new RedirectStep(),
    ];
  }

  addStep(step) {
    this.steps.splice(this.steps.length - 1, 0, step);
    return this;
  }

  removeStep(stepClass) {
    this.steps = this.steps.filter((s) => !(s instanceof stepClass));
    return this;
  }

  setSteps(customSteps) {
    this.steps = customSteps;
    return this;
  }

  async execute(context) {
    for (const step of this.steps) {
      if (context.shouldStop) break;
      await step.process(context);
    }
    return context;
  }
}

module.exports = {
  RedirectPipeline,
  ResolveLinkStep,
  CheckStatusStep,
  MonetizationStep,
  RecordClickStep,
  RedirectStep,
  AdInterstitialStep,
};
