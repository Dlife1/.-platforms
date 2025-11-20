
{ pkgs, ... }:

{
  packages = [
    pkgs.nodejs_20
    pkgs.google-cloud-sdk
    pkgs.python311Packages.creole
    pkgs.python311Packages.google
    pkgs.cloud_run
    pkgs.supabase-cli
    pkgs.sl
  ];

  devcontainer.features = {
    "ghcr.io/devcontainers/features/docker-in-docker:2": {};
  };

  pre-commit.hooks = {
    actionlint.enable = true;
    deadnix.enable = true;
    editorconfig-checker.enable = true;
    prettier.enable = true;
    shellcheck.enable = true;
    shfmt.enable = true;
    yamllint.enable = true;
  };
}
