#!/bin/bash
# Syntax-check the Unreal C++ against a tiny mock of the engine API (this is NOT a real Unreal build).
# usage: Tools/uemock/check.sh [path to Source/Overdrive]
set -e; M=$(cd "$(dirname "$0")" && pwd); SRC=${1:-$M/../../UnrealProject/Source/Overdrive}
T=$(mktemp -d); cp -r "$SRC"/* "$T"/
# UHT would declare "Super" inside GENERATED_BODY(); do the same in the temp copy
for h in $(find "$T" -name '*.h'); do perl -0pi -e 's/(class\s+\w+\s+(\w+)\s*:\s*public\s+(\w+)[^{]*\{\s*GENERATED_BODY\(\))/$1 using Super = $3;/g' "$h"; done
for f in $(find "$T" -name '*.cpp'); do
  g++ -std=c++20 -fsyntax-only -Wall -Wno-unused-parameter -I"$M" -I"$M/inc" -I"$T/Public" -include "$M/mockue.h" "$f" || { echo "FAIL $f"; rm -rf "$T"; exit 1; }
done
echo "mock syntax OK: $(find "$T" -name '*.cpp' | wc -l) .cpp files"; rm -rf "$T"
