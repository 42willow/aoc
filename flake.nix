{
  inputs.nixpkgs.url = "https://channels.nixos.org/nixpkgs-unstable/nixexprs.tar.zst";

  outputs = {nixpkgs, ...}: let
    forAllSystems = function:
      nixpkgs.lib.genAttrs nixpkgs.lib.systems.flakeExposed (
        system: function nixpkgs.legacyPackages.${system}
      );
  in {
    devShells = forAllSystems (pkgs: let
      zt = pkgs.writeShellScriptBin "zt" ''
        set -euo pipefail
        day="''${1:?usage: zt <01..12>}"
        zig test "src/''${day}/main.zig" 2>&1
      '';
      zr = pkgs.writeShellScriptBin "zr" ''
        set -euo pipefail
        day="''${1:?usage: zr <01..12>}"
        zig run "src/''${day}/main.zig" 2>&1
      '';
    in {
      default = pkgs.mkShell {
        packages = with pkgs; [
          zig
          zt
          zr
        ];
      };
    });
  };
}
