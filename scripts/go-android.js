const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const repoRoot = path.resolve(__dirname, '..');
const mobileDir = path.join(repoRoot, 'golang', 'mobile');
const outputFile = path.join(mobileDir, 'kagome.aar');
const outputDir = path.join(repoRoot, 'android', 'libs');
const localGomobileDir = path.join(repoRoot, '.gomobile');
const localGoPath = path.join(repoRoot, '.gopath');
const localGoCache = path.join(repoRoot, '.gocache');
const localBinDir = path.join(localGoPath, 'bin');
const gomobileExecutable = path.join(localBinDir, process.platform === 'win32' ? 'gomobile.exe' : 'gomobile');

function compareVersions(a, b) {
  const aParts = a.split('.').map((part) => Number.parseInt(part, 10) || 0);
  const bParts = b.split('.').map((part) => Number.parseInt(part, 10) || 0);
  const length = Math.max(aParts.length, bParts.length);

  for (let i = 0; i < length; i += 1) {
    const diff = (aParts[i] || 0) - (bParts[i] || 0);
    if (diff !== 0) {
      return diff;
    }
  }

  return 0;
}

function resolveNdkHome(sdkRoot) {
  const explicitNdk = process.env.ANDROID_NDK_HOME || process.env.ANDROID_NDK_ROOT;
  if (explicitNdk) {
    return explicitNdk;
  }

  if (!sdkRoot) {
    return null;
  }

  const versionedNdkDir = path.join(sdkRoot, 'ndk');
  if (fs.existsSync(versionedNdkDir)) {
    const candidates = fs.readdirSync(versionedNdkDir, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name)
      .sort(compareVersions);

    if (candidates.length > 0) {
      return path.join(versionedNdkDir, candidates[candidates.length - 1]);
    }
  }

  const legacyNdkDir = path.join(sdkRoot, 'ndk-bundle');
  if (fs.existsSync(legacyNdkDir)) {
    return legacyNdkDir;
  }

  return null;
}

function run(command, args, env) {
  const result = spawnSync(command, args, {
    cwd: mobileDir,
    env,
    stdio: 'inherit',
    shell: false,
  });

  if (result.status !== 0) {
    process.exit(result.status || 1);
  }
}

const androidHome = process.env.ANDROID_HOME || process.env.ANDROID_SDK_ROOT;
const ndkHome = resolveNdkHome(androidHome);

if (!androidHome) {
  console.error('ANDROID_HOME or ANDROID_SDK_ROOT must be set.');
  process.exit(1);
}

if (!ndkHome) {
  console.error(`Android NDK was not found under ${androidHome}. Set ANDROID_NDK_HOME explicitly.`);
  process.exit(1);
}

const env = {
  ...process.env,
  ANDROID_HOME: androidHome,
  ANDROID_SDK_ROOT: androidHome,
  ANDROID_NDK_HOME: ndkHome,
  ANDROID_NDK_ROOT: ndkHome,
  GOMOBILE: localGomobileDir,
  GOPATH: localGoPath,
  GOCACHE: localGoCache,
  PATH: `${localBinDir}${path.delimiter}${process.env.PATH || ''}`,
};

fs.mkdirSync(localGomobileDir, { recursive: true });
fs.mkdirSync(localGoPath, { recursive: true });
fs.mkdirSync(localGoCache, { recursive: true });
fs.mkdirSync(outputDir, { recursive: true });

run(gomobileExecutable, ['init'], env);
run(gomobileExecutable, ['bind', '-target=android', '-androidapi', '21', '-o', path.basename(outputFile)], env);

const finalOutput = path.join(outputDir, 'kagome.aar');
fs.copyFileSync(outputFile, finalOutput);
fs.unlinkSync(outputFile);
