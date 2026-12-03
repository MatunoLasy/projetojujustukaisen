#!/usr/bin/env python3
"""Gera jujutsu-clash.html: o jogo inteiro (HTML + CSS + JS) em um único arquivo.
Uso: python3 tools/build-standalone.py"""
import os, re
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
read = lambda p: open(os.path.join(root, p), encoding='utf-8').read()
html = read('index.html')
html = re.sub(r'<link rel="stylesheet" href="([^"]+)">',
              lambda m: '<style>\n' + read(m.group(1)) + '\n</style>', html)
html = re.sub(r'<script src="([^"]+)"></script>',
              lambda m: '<script>\n' + read(m.group(1)).replace('</script', '<\\/script') + '\n</script>', html)
out = os.path.join(root, 'jujutsu-clash.html')
open(out, 'w', encoding='utf-8').write(html)
print('gerado:', out, len(html) // 1024, 'KB')
