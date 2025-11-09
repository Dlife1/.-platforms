
# To learn more about how to use Nix to configure your environment, see
# https://docs.fleek.xyz/docs/nix-packages

{ pkgs, ... }: {
  packages = [
    pkgs.nodejs_20
    pkgs.nodePackages.pnpm
    pkgs.python311Packages.creole
    pkgs.supabase-cli
    pkgs.python311Packages.google
    pkgs.google-cloud-sdk
  ];
  # `cached-nix-shell` is a tool that speeds up environment setup.
  # If you need to customize it, see https://docs.fleek.xyz/docs/cached-nix-shell
  cached-nix-shell = {
    # If the value is `true`, the shell will be pure.
    # See https://docs.fleek.xyz/docs/cached-nix-shell#pure-shell
    pure = false;
    # If the value is `true`, the shell will be interactive.
    # See https://docs.fleek.xyz/docs/cached-nix-shell#interactive-shell
    interactive = false;
    # The command to run in the shell.
    # See https://docs.fleek.xyz/docs/cached-nix-shell#command-to-run
    command = "pnpm install";
  };
}
