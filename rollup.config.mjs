import { babel } from '@rollup/plugin-babel';
import typescript from '@rollup/plugin-typescript';
import fs from 'fs';
import path from 'path';
import svelte from 'rollup-plugin-svelte';
import resolve from '@rollup/plugin-node-resolve';
import scss from 'rollup-plugin-scss';
import terser from '@rollup/plugin-terser';
import sveltePreprocess from 'svelte-preprocess';

/**
 * rollup-plugin-scss concatenates stylesheets in the order they happen to arrive, and Svelte
 * components are compiled in parallel, so that order differs from build to build. This collects
 * the stylesheets first and hands them over in a fixed order: the global styles as imported,
 * then the component styles sorted by path. That keeps dist/index.css identical across builds.
 */
const orderedScss = (pluginOptions) => {
  const plugin = scss(pluginOptions);
  const addStylesheet =
    /** @type {(this: unknown, code: string, id: string) => Promise<unknown>} */ (
      /** @type {unknown} */ (plugin.transform)
    );
  const isStylesheet = (id) => /\.(css|scss|sass)$/.test(id);
  // Svelte emits each component's styles as a virtual .css module that has no file on disk.
  const isComponentStyle = (id) => !fs.existsSync(id);
  const pending = new Map();

  return {
    ...plugin,
    transform(code, id) {
      if (!isStylesheet(id)) {
        return null;
      }

      pending.set(id, code);
      return '';
    },
    async buildEnd() {
      const ids = [...pending.keys()];
      const ordered = [
        ...ids.filter((id) => !isComponentStyle(id)),
        ...ids.filter(isComponentStyle).sort(),
      ];

      for (const id of ordered) {
        await addStylesheet.call(this, pending.get(id) ?? '', id);
      }
    },
  };
};

const options = {
  input: 'src/js/index.ts',
  output: [
    {
      file: 'dist/index.js',
      format: 'cjs',
      compact: true,
    },
    {
      file: 'dist/index.es.js',
      format: 'es',
      compact: true,
    },
  ],
  plugins: [
    {
      name: 'Erase Dist',
      buildStart() {
        fs.rmSync(path.resolve('dist'), {
          recursive: true,
          force: true,
        });
      },
    },
    babel({
      babelHelpers: 'bundled',
      exclude: 'node_modules/**',
    }),
    resolve({
      browser: true,
      exportConditions: ['svelte'],
      extensions: ['.svelte'],
    }),
    orderedScss({
      fileName: 'index.css',
      outputStyle: 'compressed',
    }),
    svelte({
      preprocess: sveltePreprocess(),
      include: 'src/**/*.svelte',
    }),
    terser(),
    typescript({
      module: 'esnext',
      declaration: true,
      declarationDir: 'dist/types',
    }),
  ],
};

export default options;
