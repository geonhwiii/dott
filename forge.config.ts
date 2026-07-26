import path from 'node:path';
import type { ForgeConfig } from '@electron-forge/shared-types';
import { MakerSquirrel } from '@electron-forge/maker-squirrel';
import { MakerZIP } from '@electron-forge/maker-zip';
import { MakerDMG } from '@electron-forge/maker-dmg';
import { MakerDeb } from '@electron-forge/maker-deb';
import { MakerRpm } from '@electron-forge/maker-rpm';
import { PublisherGithub } from '@electron-forge/publisher-github';
import { VitePlugin } from '@electron-forge/plugin-vite';
import { FusesPlugin } from '@electron-forge/plugin-fuses';
import { FuseV1Options, FuseVersion } from '@electron/fuses';

const iconsDir = path.resolve(__dirname, 'assets/icons');

// 서명과 공증은 애플 개발자 계정이 있어야 하므로 자격 증명이 있을 때만 켠다.
// 기여자는 아무 설정 없이 `bun run make`로 서명 없는 빌드를 만들 수 있다.
const appleId = process.env.APPLE_ID;
const applePassword = process.env.APPLE_APP_SPECIFIC_PASSWORD;
const appleTeamId = process.env.APPLE_TEAM_ID;
const canNotarize = Boolean(appleId && applePassword && appleTeamId);
const canSign = Boolean(process.env.APPLE_SIGNING_IDENTITY) || canNotarize;

const config: ForgeConfig = {
  packagerConfig: {
    asar: true,
    icon: path.join(iconsDir, 'icon'),
    appBundleId: 'com.dott.app',
    appCategoryType: 'public.app-category.productivity',
    extendInfo: {
      NSMicrophoneUsageDescription: 'Dott needs microphone access to record your meetings.',
    },
    ...(canSign
      ? { osxSign: { identity: process.env.APPLE_SIGNING_IDENTITY } }
      : {}),
    ...(canNotarize
      ? {
          osxNotarize: {
            appleId: appleId as string,
            appleIdPassword: applePassword as string,
            teamId: appleTeamId as string,
          },
        }
      : {}),
  },
  rebuildConfig: {},
  makers: [
    new MakerSquirrel({ setupIcon: path.join(iconsDir, 'icon.ico') }),
    new MakerDMG({ icon: path.join(iconsDir, 'icon.icns') }, ['darwin']),
    new MakerZIP({}, ['darwin']),
    new MakerDeb({ options: { icon: path.join(iconsDir, 'icon.png') } }, ['linux']),
    new MakerRpm({ options: { icon: path.join(iconsDir, 'icon.png') } }, ['linux']),
  ],
  publishers: [
    new PublisherGithub({
      repository: { owner: 'geonhwiii', name: 'dott' },
      // 플랫폼별 빌드가 각각 올라오므로 초안으로 만들고 다 모인 뒤 직접 공개한다.
      draft: true,
    }),
  ],
  plugins: [
    new VitePlugin({
      // `build` can specify multiple entry builds, which can be Main process, Preload scripts, Worker process, etc.
      // If you are familiar with Vite configuration, it will look really familiar.
      build: [
        {
          // `entry` is just an alias for `build.lib.entry` in the corresponding file of `config`.
          entry: 'src/main/index.ts',
          config: 'vite.main.config.ts',
          target: 'main',
        },
        {
          entry: 'src/preload/index.ts',
          config: 'vite.preload.config.ts',
          target: 'preload',
        },
      ],
      renderer: [
        {
          name: 'main_window',
          config: 'vite.renderer.config.mts',
        },
      ],
    }),
    // Fuses are used to enable/disable various Electron functionality
    // at package time, before code signing the application
    new FusesPlugin({
      version: FuseVersion.V1,
      [FuseV1Options.RunAsNode]: false,
      [FuseV1Options.EnableCookieEncryption]: true,
      [FuseV1Options.EnableNodeOptionsEnvironmentVariable]: false,
      [FuseV1Options.EnableNodeCliInspectArguments]: false,
      [FuseV1Options.EnableEmbeddedAsarIntegrityValidation]: true,
      [FuseV1Options.OnlyLoadAppFromAsar]: true,
    }),
  ],
};

export default config;
