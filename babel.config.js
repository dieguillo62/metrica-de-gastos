module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    plugins: [
      // 1. module-resolver — PRIMERO siempre
      [
        'module-resolver',
        {
          root: ['./'],
          alias: {
            '@': './src',
          },
        },
      ],
      // 3. reanimated — SIEMPRE AL FINAL (regla inamovible)
      'react-native-reanimated/plugin',
    ],
  };
};
