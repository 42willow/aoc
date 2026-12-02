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
        zig build "test-''${day}" 2>&1 | grep -v '^failed command:'
      '';
      zr = pkgs.writeShellScriptBin "zr" ''
        set -euo pipefail
        day="''${1:?usage: zr <01..12>}"
        zig build "run-''${day}" 2>&1
      '';
      zb = pkgs.writeShellScriptBin "zb" ''
        set -euo pipefail
        day="''${1:?usage: zb <01..12>}"
        zig build "bench-''${day}" 2>&1
      '';
    in {
      default = pkgs.mkShell {
        packages = with pkgs; [
          zig
          zt
          zr
          zb
        ];
      };
    });
  };
}
