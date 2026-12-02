{
  inputs.nixpkgs.url = "https://channels.nixos.org/nixpkgs-unstable/nixexprs.tar.zst";

  outputs = {nixpkgs, ...}: let
    forAllSystems = function:
      nixpkgs.lib.genAttrs nixpkgs.lib.systems.flakeExposed (
        system: function nixpkgs.legacyPackages.${system}
      );
  in {
    devShells = forAllSystems (pkgs: let
      aoc = pkgs.writeShellScriptBin "aoc" ''
        set -euo pipefail

        root="''${AOC_ROOT:-$PWD}"
        cmd="''${1:-}"
        shift || true

        case "$cmd" in
          test)
            exec bun run "$root/scripts/test.ts" "$@"
            ;;
          solve)
            exec bun run "$root/scripts/solve.ts" "$@"
            ;;
          scaffold)
            exec bun run "$root/scripts/scaffold.ts" "$@"
            ;;
          ""|-h|--help)
            echo "usage: aoc <test|solve|scaffold> [args...]"
            exit 0
            ;;
          *)
            echo "unknown command: $cmd" >&2
            exit 1
            ;;
        esac
      '';
    in {
      default = pkgs.mkShell {
        packages = with pkgs; [
          zig
          bun
          aoc
        ];
      };
    });
  };
}
