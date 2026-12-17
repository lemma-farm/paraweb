#!/usr/bin/env python3
"""Relink the completed upstream WASM target into a self-contained JavaScript module."""

import argparse
import json
import os
from pathlib import Path
import shlex
import subprocess
import tempfile


def link_command(build, ninja):
    def query(*args):
        return subprocess.check_output([ninja, '-C', build, '-t', *args], text=True)

    rules = [r for r in query('rules').splitlines()
             if r.startswith('CXX_EXECUTABLE_LINKER__PolyFEM_bin_')]
    if len(rules) != 1:
        raise ValueError(f'Expected the configured upstream PolyFEM_bin link rule, found {rules}')
    commands = json.loads(query('compdb', '-x', rules[0]))
    if len(commands) != 1 or Path(commands[0]['output']).name != 'polyfem.mjs':
        raise ValueError('Expected a single polyfem.mjs executable link command')
    entry = commands[0]
    # Ninja expands any response file; CMake surrounds the real em++ invocation
    # with shell preludes/postludes. Run only the linker, preserving argument order.
    args = shlex.split(entry['command'])
    start = next(i for i, arg in enumerate(args) if Path(arg).name == 'em++')
    end = args.index('&&', start) if '&&' in args[start:] else len(args)
    return Path(entry['directory']), args[start:end]


def main():
    root = Path(__file__).resolve().parents[2]
    tools = Path(os.environ.get('POLYFEM_TOOLS', root / '.tools')).resolve()
    bundled_ninja = tools / 'build-env/bin/ninja'
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--build', type=Path, default=tools / 'polyfem-web/build')
    parser.add_argument('--output', type=Path, default=root / 'paraweb/public/polyfem-engine/polyfem-js.mjs')
    parser.add_argument('--ninja', default=str(bundled_ninja) if bundled_ninja.is_file() else 'ninja')
    options = parser.parse_args()
    build = options.build.resolve()
    output = options.output.resolve()
    # Build exactly the same CLI and its archives before linking a second format.
    subprocess.run([options.ninja, '-C', build, 'polyfem.mjs'], check=True)
    cwd, args = link_command(build, options.ninja)
    output.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=output.parent) as temp:
        staged = Path(temp) / output.name
        args[args.index('-o') + 1] = str(staged)
        args.extend(['-sWASM=0', '-sWASM_BIGINT=0', '-sSINGLE_FILE=1'])
        subprocess.run(args, cwd=cwd, check=True)
        if list(staged.parent.iterdir()) != [staged]:
            raise ValueError('The JavaScript build produced unexpected sidecar files')
        os.replace(staged, output)
    print(f'{output} ({output.stat().st_size:,} bytes)')


if __name__ == '__main__':
    main()
