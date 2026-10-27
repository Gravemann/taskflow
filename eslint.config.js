// For more info, see https://github.com/storybookjs/eslint-plugin-storybook#configuration-flat-config-format
import storybook from 'eslint-plugin-storybook'

import eslintConfigPrettier from 'eslint-config-prettier'
import pluginVue from 'eslint-plugin-vue'
import vueTsEslintConfig from '@vue/eslint-config-typescript'

export default [
    {
        ignores: ['public/mockServiceWorker.js', 'dist/**', 'coverage/**', 'server.js'],
    },
    ...pluginVue.configs['flat/recommended'],
    ...vueTsEslintConfig(),
    eslintConfigPrettier,
    ...storybook.configs['flat/recommended'],
]
