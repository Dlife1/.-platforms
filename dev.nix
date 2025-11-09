{ pkgs }: {
    packages = [
        pkgs.nodejs-20_x,
        pkgs.python-creole,
        pkgs.supabase-cli,
        pkgs.python311Packages.google
    ];
}
