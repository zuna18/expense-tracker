/** Enforces the Clean Architecture dependency rule: inner layers never import outer ones. */
module.exports = {
  forbidden: [
    {
      name: "domain-is-pure",
      comment:
        "Entities depend on nothing outside the domain (no other layer, no npm, no node core).",
      severity: "error",
      from: { path: "^src/domain" },
      to: { pathNot: "^src/domain" },
    },
    {
      name: "application-only-depends-on-domain",
      comment: "Use cases may only depend on the domain and themselves.",
      severity: "error",
      from: { path: "^src/application" },
      to: { pathNot: "^src/(application|domain)" },
    },
    {
      name: "adapters-do-not-depend-on-infrastructure",
      comment: "Interface adapters cannot reach the frameworks/infrastructure layer.",
      severity: "error",
      from: { path: "^src/adapters" },
      to: { path: "^src/infrastructure" },
    },
    {
      name: "no-circular",
      severity: "error",
      from: {},
      to: { circular: true },
    },
  ],
  options: {
    doNotFollow: { path: "node_modules" },
    tsConfig: { fileName: "tsconfig.json" },
    tsPreCompilationDeps: true,
  },
};
