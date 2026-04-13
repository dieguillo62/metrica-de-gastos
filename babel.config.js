module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    plugins: [
      [
        'module-resolver',
        {
          root: ['./'],
          alias: {
            '@': './src',
          },
        },
      ],
      // NO añadidas aquí la línea de worklets, Reanimated la busca solo
      'react-native-reanimated/plugin',
    ],
  };
};