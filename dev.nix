{ pkgs, ... }: {
  packages = [
    pkgs.python311Packages.creole
    pkgs.supabase-cli
    pkgs.python311Packages.google
  ];
}
