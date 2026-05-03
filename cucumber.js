const common = {
  require: ["tests/features/steps/**/*.ts"],
  requireModule: ["ts-node/register"],
  format: ["progress"],
  paths: ["features/"],
};

module.exports = {
  default: { ...common, tags: "not @wip" },
};
