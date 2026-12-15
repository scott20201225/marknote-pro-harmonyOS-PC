import { resolve, dirname } from 'path'
import type { PluginOption } from 'vite'
import { defineConfig } from 'electron-vite'
import vue from '@vitejs/plugin-vue'
import svgLoader from 'vite-svg-loader'
import postcssPresetEnv from 'postcss-preset-env'
import packageJson from './package.json' with { type: 'json' }
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

const ohosShim = (name: string): string => resolve(__dirname, 'src/ohos/shims', name)

// Bundle all pure-JS dependencies into main/index.js so the HAP resfile/app
// directory requires zero runtime node_modules or native .node addons.
const allDepsToBundle = [
  ...Object.keys(packageJson.dependencies || {}),
  ...Object.keys((packageJson as { optionalDependencies?: Record<string, string> }).optionalDependencies || {})
]

export default defineConfig({
  main: {
    build: {
      externalizeDeps: {
        exclude: allDepsToBundle,
        include: []
      },
      rollupOptions: {
        external: ['electron']
      }
    },
    define: {
      MARKNOTEPRO_VERSION: JSON.stringify(packageJson.version),
      MARKNOTEPRO_VERSION_STRING: JSON.stringify(`v${packageJson.version}`),
      __DEV__: JSON.stringify(false),
      __DARWIN__: JSON.stringify(false),
      __WIN32__: JSON.stringify(false),
      __LINUX__: JSON.stringify(false),
      __RELEASE_CHANNEL__: JSON.stringify('production')
    },
    resolve: {
      alias: {
        '@': resolve(__dirname, 'src/renderer/src'),
        common: resolve(__dirname, 'src/common'),
        muya: resolve(__dirname, '../muyajs'),
        '@shared': resolve(__dirname, 'src/shared'),
        kdbxweb: resolve(__dirname, 'src/kdbxWebApp/kdbxweb/lib/index.ts'),
        keytar: ohosShim('keytar.ts'),
        'native-keymap': ohosShim('native-keymap.ts'),
        ced: ohosShim('ced.ts'),
        'fs-admin': ohosShim('fs-admin.ts'),
        'registry-js': ohosShim('registry-js.ts'),
        '@vscode/ripgrep': ohosShim('ripgrep.ts'),
        dugite: ohosShim('dugite.ts'),
        'electron-updater': ohosShim('electron-updater.ts'),
        'font-list': ohosShim('font-list.ts'),
        fsevents: ohosShim('empty.ts'),
        'cpu-features': ohosShim('empty.ts'),
        'app-path': ohosShim('empty.ts')
      },
      extensions: ['.mjs', '.ts', '.js', '.json']
    }
  },
  preload: {
    build: {
      externalizeDeps: {
        exclude: [...allDepsToBundle, 'pathe'],
        include: []
      },
      rollupOptions: {
        external: ['electron']
      }
    },
    resolve: {
      alias: {
        '@': resolve(__dirname, 'src/renderer/src'),
        common: resolve(__dirname, 'src/common'),
        muya: resolve(__dirname, '../muyajs'),
        '@shared': resolve(__dirname, 'src/shared')
      },
      extensions: ['.mjs', '.ts', '.js', '.json']
    }
  },
  renderer: {
    assetsInclude: ['**/*.md'],
    define: {
      global: 'globalThis',
      __DEV__: JSON.stringify(false),
      __DARWIN__: JSON.stringify(false),
      __WIN32__: JSON.stringify(false),
      __LINUX__: JSON.stringify(false),
      __RELEASE_CHANNEL__: JSON.stringify('production')
    },
    resolve: {
      alias: {
        '@': resolve(__dirname, 'src/renderer/src'),
        common: resolve(__dirname, 'src/common'),
        muya: resolve(__dirname, '../muyajs'),
        '@shared': resolve(__dirname, 'src/shared'),
        path: 'pathe',
        electron: resolve(__dirname, 'src/githubDesktop/shims/electron.ts'),
        keytar: resolve(__dirname, 'src/githubDesktop/shims/keytar.ts'),
        'fs/promises': resolve(__dirname, 'src/githubDesktop/shims/fsPromises.ts'),
        'desktop-notifications/dist/notification-callback': resolve(
          __dirname,
          'src/githubDesktop/upstream/vendor/desktop-notifications/lib/notification-callback.ts'
        ),
        'desktop-notifications': resolve(
          __dirname,
          'src/githubDesktop/upstream/vendor/desktop-notifications/lib/index.ts'
        ),
        'desktop-trampoline': resolve(
          __dirname,
          'src/githubDesktop/upstream/vendor/desktop-trampoline/index.ts'
        ),
        'windows-argv-parser': resolve(
          __dirname,
          'src/githubDesktop/upstream/vendor/windows-argv-parser/index.ts'
        )
      },
      extensions: ['.mjs', '.ts', '.tsx', '.js', '.jsx', '.json', '.vue']
    },
    optimizeDeps: {
      include: ['pako', 'pathe'],
      esbuildOptions: {
        define: {
          global: 'globalThis'
        }
      }
    },
    plugins: [vue(), svgLoader()] as PluginOption[],
    css: {
      postcss: {
        plugins: [
          postcssPresetEnv({
            stage: 0,
            features: {
              'nesting-rules': true,
              'logical-properties-and-values': false
            }
          })
        ]
      }
    }
  }
})
