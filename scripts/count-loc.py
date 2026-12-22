import os

total_lines = 0
code_lines = 0
files_count = 0

for root, dirs, files in os.walk('src'):
    if any(x in root for x in ['node_modules', '.git', 'dist', 'coverage', '.next']):
        continue
    for f in files:
        if f.endswith(('.ts', '.tsx', '.js', '.mjs')):
            files_count += 1
            path = os.path.join(root, f)
            with open(path, 'r', encoding='utf-8', errors='ignore') as fp:
                for line in fp:
                    total_lines += 1
                    s = line.strip()
                    if s and not s.startswith('//') and not s.startswith('/*') and not s.startswith('*'):
                        code_lines += 1

print(f"Total Source Files: {files_count}")
print(f"Total Lines: {total_lines:,}")
print(f"Non-blank/Non-comment Code Lines: {code_lines:,}")
