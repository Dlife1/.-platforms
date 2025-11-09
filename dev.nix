
{ pkgs ? import <nixpkgs> {} }:

pkgs.mkShell {
  buildInputs = [
    pkgs.python311Packages.python-creole
    pkgs.supabase-cli
  ];
}
