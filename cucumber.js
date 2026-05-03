const common = {
  require: ["tests/features/steps/**/*.ts"],
  requireModule: ["ts-node/register"],
  format: ["progress-bar", "html:cucumber-report.html"],
  paths: ["features/"],
  publishQuiet: true,
};

module.exports = {
  default: { ...common, tags: "not @wip" },
};
