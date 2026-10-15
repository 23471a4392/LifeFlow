import os
import zipfile
import sys
import time

REPO_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
PARENT_DIR = os.path.dirname(REPO_DIR)

TARGET_ZIPS = [
    os.path.join(PARENT_DIR, 'fervent-tesla.zip'),
    os.path.join(PARENT_DIR, 'LifeFlow-Smart-Emergency-Hub.zip'),
    os.path.join(REPO_DIR, 'fervent-tesla.zip')
]

EXCLUDED_DIRS = {
    'node_modules',
    '.next',
    'dist',
    'build',
    '.turbo',
    '.cache'
}

EXCLUDED_FILES = {
    '.env',
    '.env.local',
    '.env.development',
    '.env.production'
}

def should_exclude(rel_path):
    parts = rel_path.replace('\\', '/').split('/')
    for part in parts:
        if part in EXCLUDED_DIRS:
            return True
    if parts[-1] in EXCLUDED_FILES:
        return True
    if parts[-1].endswith('.zip'):
        return True
    return False

def package_repo(dest_zip):
    print(f"Creating archive: {dest_zip}...")
    start_time = time.time()
    file_count = 0
    total_uncompressed_bytes = 0

    with zipfile.ZipFile(dest_zip, 'w', compression=zipfile.ZIP_DEFLATED, compresslevel=6) as zipf:
        for root, dirs, files in os.walk(REPO_DIR):
            rel_dir = os.path.relpath(root, REPO_DIR)
            if rel_dir == '.':
                rel_dir = ''

            # Filter dirs in-place to prevent walking into excluded directories
            dirs[:] = [d for d in dirs if not should_exclude(os.path.join(rel_dir, d))]

            for f in files:
                rel_file = os.path.join(rel_dir, f) if rel_dir else f
                if should_exclude(rel_file):
                    continue

                abs_file = os.path.join(root, f)
                try:
                    zipf.write(abs_file, rel_file)
                    file_count += 1
                    total_uncompressed_bytes += os.path.getsize(abs_file)
                except Exception as e:
                    print(f"Warning: skipped {rel_file}: {e}")

    zip_size_mb = os.path.getsize(dest_zip) / (1024 * 1024)
    duration = time.time() - start_time
    print(f"Successfully packaged {file_count} files ({total_uncompressed_bytes / (1024*1024):.1f} MB uncompressed) into {dest_zip}")
    print(f"Archive Size: {zip_size_mb:.2f} MB in {duration:.1f}s")
    
    # Verify .git is inside
    with zipfile.ZipFile(dest_zip, 'r') as zipf:
        namelist = zipf.namelist()
        git_entries = [name for name in namelist if name.startswith('.git/')]
        print(f"Verification: Found {len(git_entries)} items inside .git/ directory in archive.")
        assert len(git_entries) > 0, "ERROR: .git directory was NOT included in archive!"

def main():
    for target in TARGET_ZIPS:
        package_repo(target)
    print("\nAll target zip archives successfully generated!")

if __name__ == '__main__':
    main()
